import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase, queryAll, queryOne, runSql } from './db.js';
import { seedDatabase, hashPassword } from './seed.js';
import { evaluateEligibility } from './eligibility.js';
import { askRythuSaathi } from './assistant.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3001);

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

function sanitizeFarmer(row) {
  if (!row) return null;
  const { password_hash, ...safe } = row;
  return {
    ...safe,
    common_docs: safeJsonParse(row.common_docs_json, {}),
  };
}

function hydrateScheme(row) {
  if (!row) return null;
  const criteria = queryAll(
    'SELECT * FROM eligibility_criteria WHERE scheme_id = ? ORDER BY id ASC',
    [row.id]
  );
  const documents = queryAll(
    'SELECT * FROM required_documents WHERE scheme_id = ? ORDER BY id ASC',
    [row.id]
  ).map((d) => ({
    ...d,
    localized: safeJsonParse(d.localized_json, {}),
  }));
  const steps = queryAll(
    'SELECT * FROM application_steps WHERE scheme_id = ? ORDER BY step_number ASC',
    [row.id]
  ).map((st) => ({
    ...st,
    localized: safeJsonParse(st.localized_json, {}),
  }));

  return {
    ...row,
    is_verified: Boolean(row.is_verified),
    is_recently_added: Boolean(row.is_recently_added),
    localized: safeJsonParse(row.localized_json, {}),
    eligibility_criteria: criteria,
    required_documents: documents,
    application_steps: steps,
  };
}

function safeJsonParse(str, fallback) {
  try {
    return JSON.parse(str || '');
  } catch {
    return fallback;
  }
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'RythuSaathi API',
    aiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim() || process.env.OPENAI_API_KEY?.trim()),
    timestamp: new Date().toISOString(),
  });
});

// ---- AUTH & FARMERS ----
app.post('/api/auth/register', (req, res) => {
  try {
    const {
      name,
      mobile,
      password,
      state,
      district,
      village = '',
      land_size_acres = 0,
      farming_type = 'Food Crops',
      farmer_category = 'individual',
      owns_land = 'yes',
      has_bank_account = 'yes',
      preferred_language = 'en',
      common_docs = {},
      uploaded_docs = [],
    } = req.body || {};

    if (!name || !mobile || !state || !district) {
      return res.status(400).json({ error: 'Name, mobile number, state, and district are required.' });
    }

    const cleanMobile = String(mobile).replace(/\D/g, '');
    if (cleanMobile.length < 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit mobile number.' });
    }

    const existing = queryOne('SELECT id FROM farmers WHERE mobile = ?', [cleanMobile]);
    if (existing) {
      return res.status(409).json({ error: 'A farmer with this mobile number is already registered. Please log in.' });
    }

    const pwHash = hashPassword(password && String(password).length >= 4 ? String(password) : 'farmer123');
    const result = runSql(
      `INSERT INTO farmers (
        name, mobile, password_hash, state, district, village, land_size_acres,
        farming_type, farmer_category, owns_land, has_bank_account, preferred_language, common_docs_json, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
      [
        String(name).trim(),
        cleanMobile,
        pwHash,
        String(state).trim(),
        String(district).trim(),
        String(village).trim(),
        Number(land_size_acres) || 0,
        String(farming_type).trim(),
        String(farmer_category).trim(),
        String(owns_land).trim(),
        String(has_bank_account).trim(),
        String(preferred_language).trim(),
        JSON.stringify(common_docs || {}),
      ]
    );

    const newFarmerId = result.lastInsertRowid;

    // Save any document photos uploaded during registration
    if (Array.isArray(uploaded_docs) && newFarmerId) {
      for (const doc of uploaded_docs) {
        if (doc && doc.doc_key && doc.image_data && String(doc.image_data).startsWith('data:image/')) {
          runSql(
            `INSERT INTO farmer_documents (farmer_id, doc_key, file_name, mime_type, image_data)
             VALUES (?, ?, ?, ?, ?)
             ON CONFLICT(farmer_id, doc_key) DO UPDATE SET
               file_name = excluded.file_name,
               mime_type = excluded.mime_type,
               image_data = excluded.image_data,
               uploaded_at = datetime('now')`,
            [
              newFarmerId,
              String(doc.doc_key),
              String(doc.file_name || 'document.jpg'),
              String(doc.mime_type || 'image/jpeg'),
              String(doc.image_data),
            ],
            false
          );
        }
      }
    }

    const farmer = queryOne('SELECT * FROM farmers WHERE id = ?', [newFarmerId]);
    res.status(201).json({ farmer: sanitizeFarmer(farmer) });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Could not register farmer.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const { mobile, password } = req.body || {};
    const cleanMobile = String(mobile || '').replace(/\D/g, '');
    if (!cleanMobile) {
      return res.status(400).json({ error: 'Mobile number is required.' });
    }
    const farmer = queryOne('SELECT * FROM farmers WHERE mobile = ?', [cleanMobile]);
    if (!farmer) {
      return res.status(404).json({ error: 'No account found with this mobile number.' });
    }
    if (password && farmer.password_hash !== hashPassword(String(password))) {
      return res.status(401).json({ error: 'Incorrect password.' });
    }
    res.json({ farmer: sanitizeFarmer(farmer) });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Could not log in.' });
  }
});

app.post('/api/auth/send-otp', (req, res) => {
  try {
    const cleanMobile = String(req.body?.mobile || '').replace(/\D/g, '');
    if (cleanMobile.length < 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit registered mobile number.' });
    }
    const existing = queryOne('SELECT id FROM farmers WHERE mobile = ?', [cleanMobile]);
    if (!existing) {
      return res.status(404).json({ error: 'No account found with this mobile number.' });
    }

    // Generate 6-digit OTP valid for 10 minutes
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();

    runSql('UPDATE password_reset_otps SET used = 1 WHERE mobile = ? AND used = 0', [cleanMobile], false);
    runSql(
      'INSERT INTO password_reset_otps (mobile, otp, expires_at, used) VALUES (?, ?, ?, 0)',
      [cleanMobile, otp, expiresAt]
    );

    // Note: Without an external SMS gateway (Twilio/MSG91), return demo_otp so testing works
    res.json({
      ok: true,
      message: `OTP generated for ${cleanMobile}. Valid for 10 minutes.`,
      demo_otp: otp,
    });
  } catch (err) {
    console.error('Send OTP error:', err);
    res.status(500).json({ error: 'Could not send OTP.' });
  }
});

app.post('/api/auth/reset-password', (req, res) => {
  try {
    const { mobile, otp, new_password } = req.body || {};
    const cleanMobile = String(mobile || '').replace(/\D/g, '');
    const cleanOtp = String(otp || '').trim();

    if (cleanMobile.length < 10) {
      return res.status(400).json({ error: 'Please enter a valid 10-digit registered mobile number.' });
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      return res.status(400).json({ error: 'Please enter the 6-digit OTP sent to your number.' });
    }
    if (!new_password || String(new_password).length < 4) {
      return res.status(400).json({ error: 'New password must be at least 4 characters.' });
    }
    const existing = queryOne('SELECT id FROM farmers WHERE mobile = ?', [cleanMobile]);
    if (!existing) {
      return res.status(404).json({ error: 'No account found with this mobile number.' });
    }

    const otpRow = queryOne(
      'SELECT * FROM password_reset_otps WHERE mobile = ? AND otp = ? AND used = 0 ORDER BY id DESC LIMIT 1',
      [cleanMobile, cleanOtp]
    );
    if (!otpRow) {
      return res.status(400).json({ error: 'Invalid OTP. Please check the OTP and try again.' });
    }
    if (new Date(otpRow.expires_at).getTime() < Date.now()) {
      return res.status(400).json({ error: 'OTP has expired. Please request a new OTP.' });
    }

    runSql('UPDATE password_reset_otps SET used = 1 WHERE id = ?', [otpRow.id], false);
    runSql(
      `UPDATE farmers SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`,
      [hashPassword(String(new_password)), existing.id]
    );
    res.json({ ok: true, message: 'OTP verified and password updated! You can now sign in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Could not reset password.' });
  }
});

app.post('/api/auth/demo', (req, res) => {
  try {
    const farmer = queryOne('SELECT * FROM farmers WHERE mobile = ?', ['9876543210']) || queryOne('SELECT * FROM farmers LIMIT 1');
    if (!farmer) {
      return res.status(404).json({ error: 'Demo farmer account not available.' });
    }
    res.json({ farmer: sanitizeFarmer(farmer) });
  } catch (err) {
    console.error('Demo login error:', err);
    res.status(500).json({ error: 'Could not start demo session.' });
  }
});

app.get('/api/farmers/:id', (req, res) => {
  const farmer = queryOne('SELECT * FROM farmers WHERE id = ?', [Number(req.params.id)]);
  if (!farmer) return res.status(404).json({ error: 'Farmer not found.' });
  res.json({ farmer: sanitizeFarmer(farmer) });
});

app.put('/api/farmers/:id', (req, res) => {
  try {
    const id = Number(req.params.id);
    const existing = queryOne('SELECT * FROM farmers WHERE id = ?', [id]);
    if (!existing) return res.status(404).json({ error: 'Farmer not found.' });

    const {
      name = existing.name,
      state = existing.state,
      district = existing.district,
      village = existing.village,
      land_size_acres = existing.land_size_acres,
      farming_type = existing.farming_type,
      farmer_category = existing.farmer_category,
      owns_land = existing.owns_land,
      has_bank_account = existing.has_bank_account,
      preferred_language = existing.preferred_language,
    } = req.body || {};

    runSql(
      `UPDATE farmers
       SET name = ?, state = ?, district = ?, village = ?, land_size_acres = ?,
           farming_type = ?, farmer_category = ?, owns_land = ?, has_bank_account = ?,
           preferred_language = ?, updated_at = datetime('now')
       WHERE id = ?`,
      [
        String(name).trim(),
        String(state).trim(),
        String(district).trim(),
        String(village).trim(),
        Number(land_size_acres) || 0,
        String(farming_type).trim(),
        String(farmer_category).trim(),
        String(owns_land).trim(),
        String(has_bank_account).trim(),
        String(preferred_language).trim(),
        id,
      ]
    );

    const updated = queryOne('SELECT * FROM farmers WHERE id = ?', [id]);
    res.json({ farmer: sanitizeFarmer(updated) });
  } catch (err) {
    console.error('Update farmer error:', err);
    res.status(500).json({ error: 'Could not update profile.' });
  }
});

// ---- SCHEMES ----
app.get('/api/schemes', (req, res) => {
  try {
    const { search = '', category = '', level = '', recent = '' } = req.query;
    let rows = queryAll('SELECT * FROM schemes ORDER BY is_recently_added DESC, id ASC');
    let schemes = rows.map(hydrateScheme);

    if (category && category !== 'All') {
      schemes = schemes.filter((s) => s.category.toLowerCase() === String(category).toLowerCase());
    }
    if (level && level !== 'All') {
      schemes = schemes.filter((s) => s.level.toLowerCase() === String(level).toLowerCase());
    }
    if (recent === 'true') {
      schemes = schemes.filter((s) => s.is_recently_added);
    }
    if (search) {
      const q = String(search).toLowerCase();
      schemes = schemes.filter(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.short_name.toLowerCase().includes(q) ||
          s.category.toLowerCase().includes(q) ||
          s.simple_summary.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
      );
    }

    res.json({ schemes });
  } catch (err) {
    console.error('List schemes error:', err);
    res.status(500).json({ error: 'Could not load schemes.' });
  }
});

app.get('/api/schemes/:slug', (req, res) => {
  const row = queryOne('SELECT * FROM schemes WHERE slug = ?', [req.params.slug]);
  if (!row) return res.status(404).json({ error: 'Scheme not found.' });
  res.json({ scheme: hydrateScheme(row) });
});

// ---- ELIGIBILITY CHECKER ----
app.post('/api/eligibility/check', (req, res) => {
  try {
    const rows = queryAll('SELECT * FROM schemes ORDER BY id ASC');
    const schemes = rows.map(hydrateScheme);
    const evaluation = evaluateEligibility(req.body || {}, schemes);
    res.json(evaluation);
  } catch (err) {
    console.error('Eligibility check error:', err);
    res.status(500).json({ error: 'Could not evaluate eligibility.' });
  }
});

// ---- SAVED SCHEMES & DOCUMENT CHECKLIST ----
app.get('/api/farmers/:id/saved-schemes', (req, res) => {
  try {
    const farmerId = Number(req.params.id);
    const rows = queryAll(
      `SELECT ss.*, s.slug, s.name, s.short_name, s.category, s.official_url, s.simple_summary, s.accent_color, s.icon
       FROM saved_schemes ss
       JOIN schemes s ON s.id = ss.scheme_id
       WHERE ss.farmer_id = ?
       ORDER BY ss.updated_at DESC`,
      [farmerId]
    );
    res.json({
      saved: rows.map((r) => ({
        ...r,
        checklist: safeJsonParse(r.checklist_json, {}),
      })),
    });
  } catch (err) {
    console.error('Saved schemes error:', err);
    res.status(500).json({ error: 'Could not load saved schemes.' });
  }
});

app.post('/api/farmers/:id/saved-schemes', (req, res) => {
  try {
    const farmerId = Number(req.params.id);
    const { scheme_id, status = 'saved', checklist = {}, notes = '' } = req.body || {};
    if (!scheme_id) return res.status(400).json({ error: 'scheme_id is required.' });

    const existing = queryOne(
      'SELECT * FROM saved_schemes WHERE farmer_id = ? AND scheme_id = ?',
      [farmerId, Number(scheme_id)]
    );

    if (existing) {
      runSql(
        `UPDATE saved_schemes
         SET status = ?, checklist_json = ?, notes = ?, updated_at = datetime('now')
         WHERE id = ?`,
        [status, JSON.stringify(checklist), String(notes), existing.id]
      );
    } else {
      runSql(
        `INSERT INTO saved_schemes (farmer_id, scheme_id, status, checklist_json, notes)
         VALUES (?, ?, ?, ?, ?)`,
        [farmerId, Number(scheme_id), status, JSON.stringify(checklist), String(notes)]
      );
    }

    const row = queryOne(
      'SELECT * FROM saved_schemes WHERE farmer_id = ? AND scheme_id = ?',
      [farmerId, Number(scheme_id)]
    );
    res.json({
      saved: {
        ...row,
        checklist: safeJsonParse(row.checklist_json, {}),
      },
    });
  } catch (err) {
    console.error('Save scheme error:', err);
    res.status(500).json({ error: 'Could not save scheme.' });
  }
});

app.delete('/api/farmers/:id/saved-schemes/:schemeId', (req, res) => {
  runSql(
    'DELETE FROM saved_schemes WHERE farmer_id = ? AND scheme_id = ?',
    [Number(req.params.id), Number(req.params.schemeId)]
  );
  res.json({ ok: true });
});

// ---- NOTIFICATIONS ----
app.get('/api/notifications', (req, res) => {
  const { type = '' } = req.query;
  let rows = queryAll('SELECT * FROM notifications ORDER BY id DESC');
  if (type && type !== 'all') {
    rows = rows.filter((n) => n.type === type);
  }
  res.json({
    notifications: rows.map((n) => ({
      ...n,
      is_demo: Boolean(n.is_demo),
      localized: safeJsonParse(n.localized_json, {}),
    })),
  });
});

// ---- ASK RYTHUSAATHI CHATBOT ----
app.get('/api/chat/history', (req, res) => {
  const farmerId = req.query.farmer_id ? Number(req.query.farmer_id) : null;
  const sessionId = String(req.query.session_id || 'default');
  const rows = farmerId
    ? queryAll('SELECT * FROM chat_history WHERE farmer_id = ? ORDER BY id ASC LIMIT 50', [farmerId])
    : queryAll('SELECT * FROM chat_history WHERE session_id = ? AND farmer_id IS NULL ORDER BY id ASC LIMIT 50', [sessionId]);

  res.json({
    messages: rows.map((m) => ({
      ...m,
      sources: safeJsonParse(m.sources_json, []),
    })),
  });
});

app.post('/api/chat', async (req, res) => {
  try {
    const { message, language = 'en', farmer_id = null, session_id = 'default' } = req.body || {};
    if (!message || !String(message).trim()) {
      return res.status(400).json({ error: 'Message cannot be empty.' });
    }

    const farmer = farmer_id ? queryOne('SELECT * FROM farmers WHERE id = ?', [Number(farmer_id)]) : null;
    const schemes = queryAll('SELECT * FROM schemes ORDER BY id ASC').map(hydrateScheme);

    runSql(
      'INSERT INTO chat_history (farmer_id, session_id, role, message, language, sources_json) VALUES (?, ?, ?, ?, ?, ?)',
      [farmer ? farmer.id : null, String(session_id), 'user', String(message).trim(), language, '[]']
    );

    const aiResponse = await askRythuSaathi({
      message: String(message).trim(),
      language,
      schemes,
      farmer,
    });

    runSql(
      'INSERT INTO chat_history (farmer_id, session_id, role, message, language, sources_json) VALUES (?, ?, ?, ?, ?, ?)',
      [
        farmer ? farmer.id : null,
        String(session_id),
        'assistant',
        aiResponse.reply,
        language,
        JSON.stringify(aiResponse.sources || []),
      ]
    );

    res.json(aiResponse);
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: 'Could not process your question right now.' });
  }
});

app.delete('/api/chat/history', (req, res) => {
  const farmerId = req.query.farmer_id ? Number(req.query.farmer_id) : null;
  const sessionId = String(req.query.session_id || 'default');
  if (farmerId) {
    runSql('DELETE FROM chat_history WHERE farmer_id = ?', [farmerId]);
  } else {
    runSql('DELETE FROM chat_history WHERE session_id = ? AND farmer_id IS NULL', [sessionId]);
  }
  res.json({ ok: true });
});

// ---- PAYMENTS & SUBSCRIPTIONS (DEMO CHECKOUT) ----
const PLAN_PRICES = {
  eligibility_49: 49,
  voice_50: 50,
  agent_799: 799,
};

function getPlanStatus(farmerId, sessionId) {
  const rows = farmerId
    ? queryAll('SELECT * FROM subscriptions WHERE farmer_id = ? ORDER BY id DESC', [Number(farmerId)])
    : queryAll('SELECT * FROM subscriptions WHERE session_id = ? AND farmer_id IS NULL ORDER BY id DESC', [String(sessionId)]);

  const keys = new Set(rows.filter((r) => r.status === 'paid').map((r) => r.plan_key));
  const agentUnlocked = keys.has('agent_799');
  return {
    eligibilityUnlocked: agentUnlocked || keys.has('eligibility_49'),
    voiceUnlocked: agentUnlocked || keys.has('voice_50'),
    agentUnlocked,
    records: rows,
  };
}

app.get('/api/payments/status', (req, res) => {
  const farmerId = req.query.farmer_id ? Number(req.query.farmer_id) : null;
  const sessionId = String(req.query.session_id || 'default');
  res.json(getPlanStatus(farmerId, sessionId));
});

app.post('/api/payments/checkout', (req, res) => {
  try {
    const {
      plan_key,
      farmer_id = null,
      session_id = 'default',
      payment_method = 'UPI',
      transaction_id = '',
    } = req.body || {};
    const amount = PLAN_PRICES[plan_key];
    if (!amount) {
      return res.status(400).json({ error: 'Invalid plan selected.' });
    }

    const cleanTxn = String(transaction_id || '').trim();
    if (!cleanTxn || !/^[A-Za-z0-9]{10,24}$/.test(cleanTxn)) {
      return res.status(400).json({
        error: 'Please enter a valid UPI Transaction / UTR ID (10–24 letters or digits, no spaces).',
      });
    }

    const dup = queryOne('SELECT id FROM subscriptions WHERE LOWER(transaction_id) = LOWER(?)', [cleanTxn]);
    if (dup) {
      return res.status(409).json({ error: 'This Transaction ID has already been used.' });
    }

    runSql(
      `INSERT INTO subscriptions (farmer_id, session_id, plan_key, amount_inr, payment_method, transaction_id, status)
       VALUES (?, ?, ?, ?, ?, ?, 'paid')`,
      [farmer_id ? Number(farmer_id) : null, String(session_id), plan_key, amount, String(payment_method), cleanTxn]
    );

    res.status(201).json({
      ok: true,
      plan_key,
      amount_inr: amount,
      transaction_id: cleanTxn,
      ...getPlanStatus(farmer_id ? Number(farmer_id) : null, String(session_id)),
    });
  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).json({ error: 'Could not verify transaction right now.' });
  }
});

// ---- OPTIONAL AI VISION DOCUMENT VALIDATION ----
app.post('/api/documents/validate', async (req, res) => {
  try {
    const { doc_key = 'document', image_data = '' } = req.body || {};
    const geminiKey = process.env.GEMINI_API_KEY?.trim();
    if (!geminiKey || !String(image_data).startsWith('data:image/')) {
      return res.json({ checked: false, valid: true, reason: 'AI Vision key not configured; local checks used.' });
    }

    const match = String(image_data).match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (!match) {
      return res.json({ checked: false, valid: true });
    }

    const docNames = {
      aadhaar: 'Indian Aadhaar Card',
      bank_passbook: 'Bank Passbook page',
      land_records: 'Agricultural Land Record document',
      photo: 'clear passport-size portrait photo of a person',
      sowing_cert: 'Crop Sowing Certificate document',
      caste_cert: 'Caste or Income Certificate document',
    };
    const expected = docNames[doc_key] || 'official document';

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(geminiKey)}`;
    const aiRes = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: `Look carefully at this image. Is it clearly a photo of an ${expected}? Reply ONLY valid JSON with no markdown: {"valid": true or false, "reason": "short 1-sentence explanation"}.`,
              },
              {
                inlineData: { mimeType: match[1], data: match[2] },
              },
            ],
          },
        ],
        generationConfig: { temperature: 0.1, maxOutputTokens: 120 },
      }),
    });

    if (!aiRes.ok) {
      return res.json({ checked: false, valid: true });
    }
    const aiJson = await aiRes.json();
    const rawText = aiJson?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = safeJsonParse(rawText.replace(/```json|```/g, '').trim(), null);
    if (!parsed || typeof parsed.valid !== 'boolean') {
      return res.json({ checked: false, valid: true });
    }

    res.json({
      checked: true,
      valid: parsed.valid,
      reason: parsed.valid ? parsed.reason : `Rejected: ${parsed.reason || `Not a valid ${expected}.`}`,
    });
  } catch (err) {
    console.warn('Vision validation error:', err.message);
    res.json({ checked: false, valid: true });
  }
});

// ---- FARMER UPLOADED DOCUMENT PHOTOS ----
app.get('/api/farmers/:id/documents', (req, res) => {
  try {
    const rows = queryAll(
      'SELECT id, farmer_id, doc_key, file_name, mime_type, image_data, uploaded_at FROM farmer_documents WHERE farmer_id = ? ORDER BY uploaded_at DESC',
      [Number(req.params.id)]
    );
    res.json({ documents: rows });
  } catch (err) {
    console.error('Get documents error:', err);
    res.status(500).json({ error: 'Could not load uploaded documents.' });
  }
});

app.post('/api/farmers/:id/documents', (req, res) => {
  try {
    const farmerId = Number(req.params.id);
    const { doc_key, file_name = 'document.jpg', mime_type = 'image/jpeg', image_data = '' } = req.body || {};
    if (!doc_key || !image_data) {
      return res.status(400).json({ error: 'Document type and image photo are required.' });
    }
    if (!String(image_data).startsWith('data:image/')) {
      return res.status(400).json({ error: 'Please upload a valid image photo (JPG, PNG, or WEBP).' });
    }
    if (String(image_data).length > 7 * 1024 * 1024) {
      return res.status(400).json({ error: 'Photo is too large. Please upload an image under 5 MB.' });
    }

    runSql(
      `INSERT INTO farmer_documents (farmer_id, doc_key, file_name, mime_type, image_data)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(farmer_id, doc_key) DO UPDATE SET
         file_name = excluded.file_name,
         mime_type = excluded.mime_type,
         image_data = excluded.image_data,
         uploaded_at = datetime('now')`,
      [farmerId, String(doc_key), String(file_name), String(mime_type), String(image_data)]
    );

    const doc = queryOne(
      'SELECT id, farmer_id, doc_key, file_name, mime_type, image_data, uploaded_at FROM farmer_documents WHERE farmer_id = ? AND doc_key = ?',
      [farmerId, String(doc_key)]
    );
    res.status(201).json({ document: doc });
  } catch (err) {
    console.error('Upload document error:', err);
    res.status(500).json({ error: 'Could not upload document photo.' });
  }
});

app.delete('/api/farmers/:id/documents/:docKey', (req, res) => {
  runSql(
    'DELETE FROM farmer_documents WHERE farmer_id = ? AND doc_key = ?',
    [Number(req.params.id), String(req.params.docKey)]
  );
  res.json({ ok: true });
});

// ---- MULTI-FARMER AGENT PLAN (₹799/MONTH) ----
app.get('/api/agent/farmers', (req, res) => {
  const agentId = req.query.agent_id ? Number(req.query.agent_id) : null;
  const sessionId = String(req.query.session_id || 'default');
  const rows = agentId
    ? queryAll('SELECT * FROM managed_farmers WHERE agent_farmer_id = ? ORDER BY id DESC', [agentId])
    : queryAll('SELECT * FROM managed_farmers WHERE session_id = ? AND agent_farmer_id IS NULL ORDER BY id DESC', [sessionId]);
  res.json({ farmers: rows });
});

app.post('/api/agent/farmers', (req, res) => {
  try {
    const {
      agent_farmer_id = null,
      session_id = 'default',
      name,
      mobile = '',
      state,
      district,
      village = '',
      owns_land = 'yes',
      land_size_acres = 0,
      farming_type = 'Food Crops',
      farmer_category = 'individual',
      has_bank_account = 'yes',
    } = req.body || {};

    if (!name || !state || !district) {
      return res.status(400).json({ error: 'Farmer name, state, and district are required.' });
    }

    const schemes = queryAll('SELECT * FROM schemes ORDER BY id ASC').map(hydrateScheme);
    const evalRes = evaluateEligibility(
      { state, district, owns_land, land_size_acres, farming_type, farmer_category, has_bank_account },
      schemes
    );

    const inserted = runSql(
      `INSERT INTO managed_farmers (
        agent_farmer_id, session_id, name, mobile, state, district, village,
        owns_land, land_size_acres, farming_type, farmer_category, has_bank_account, eligible_count
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        agent_farmer_id ? Number(agent_farmer_id) : null,
        String(session_id),
        String(name).trim(),
        String(mobile).trim(),
        String(state).trim(),
        String(district).trim(),
        String(village).trim(),
        String(owns_land),
        Number(land_size_acres) || 0,
        String(farming_type),
        String(farmer_category),
        String(has_bank_account),
        evalRes.counts.potentially_eligible,
      ]
    );

    const row = queryOne('SELECT * FROM managed_farmers WHERE id = ?', [inserted.lastInsertRowid]);
    res.status(201).json({ farmer: row, evaluation: evalRes });
  } catch (err) {
    console.error('Add managed farmer error:', err);
    res.status(500).json({ error: 'Could not add farmer.' });
  }
});

app.post('/api/agent/farmers/:id/check', (req, res) => {
  const row = queryOne('SELECT * FROM managed_farmers WHERE id = ?', [Number(req.params.id)]);
  if (!row) return res.status(404).json({ error: 'Managed farmer not found.' });
  const schemes = queryAll('SELECT * FROM schemes ORDER BY id ASC').map(hydrateScheme);
  const evaluation = evaluateEligibility(row, schemes);
  res.json({ farmer: row, evaluation });
});

app.delete('/api/agent/farmers/:id', (req, res) => {
  runSql('DELETE FROM managed_farmers WHERE id = ?', [Number(req.params.id)]);
  res.json({ ok: true });
});

// ---- SERVE FRONTEND IN PRODUCTION ----
const distDir = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

async function start() {
  await initDatabase();
  seedDatabase();
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RythuSaathi server listening on http://localhost:${PORT}`);
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
