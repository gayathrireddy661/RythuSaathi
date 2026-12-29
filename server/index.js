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
app.use(express.json({ limit: '1mb' }));

function sanitizeFarmer(row) {
  if (!row) return null;
  const { password_hash, ...safe } = row;
  return safe;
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
        farming_type, farmer_category, owns_land, has_bank_account, preferred_language, is_demo
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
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
      ]
    );

    const farmer = queryOne('SELECT * FROM farmers WHERE id = ?', [result.lastInsertRowid]);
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
