import initSqlJs from 'sql.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '..', 'data');
const DB_PATH = path.join(DATA_DIR, 'rythusaathi.sqlite');

let dbInstance = null;

export async function initDatabase() {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    dbInstance = new SQL.Database(fileBuffer);
  } else {
    dbInstance = new SQL.Database();
  }

  dbInstance.run(`
    CREATE TABLE IF NOT EXISTS farmers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      mobile TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      village TEXT NOT NULL DEFAULT '',
      land_size_acres REAL NOT NULL DEFAULT 0,
      farming_type TEXT NOT NULL DEFAULT 'Food Crops',
      farmer_category TEXT NOT NULL DEFAULT 'individual',
      owns_land TEXT NOT NULL DEFAULT 'yes',
      has_bank_account TEXT NOT NULL DEFAULT 'yes',
      preferred_language TEXT NOT NULL DEFAULT 'en',
      common_docs_json TEXT NOT NULL DEFAULT '{}',
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS schemes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      short_name TEXT NOT NULL,
      category TEXT NOT NULL,
      ministry TEXT NOT NULL,
      level TEXT NOT NULL DEFAULT 'central',
      states_applicable TEXT NOT NULL DEFAULT 'ALL',
      description TEXT NOT NULL,
      simple_summary TEXT NOT NULL,
      benefits TEXT NOT NULL,
      official_url TEXT NOT NULL,
      source_name TEXT NOT NULL,
      last_verified_date TEXT NOT NULL,
      is_verified INTEGER NOT NULL DEFAULT 1,
      is_recently_added INTEGER NOT NULL DEFAULT 0,
      demo_note TEXT DEFAULT '',
      icon TEXT NOT NULL DEFAULT 'Sprout',
      accent_color TEXT NOT NULL DEFAULT 'emerald',
      localized_json TEXT NOT NULL DEFAULT '{}'
    );

    CREATE TABLE IF NOT EXISTS eligibility_criteria (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scheme_id INTEGER NOT NULL,
      field TEXT NOT NULL,
      operator TEXT NOT NULL,
      value TEXT NOT NULL,
      description TEXT NOT NULL,
      is_mandatory INTEGER NOT NULL DEFAULT 1,
      verification_note TEXT DEFAULT '',
      FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS required_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scheme_id INTEGER NOT NULL,
      doc_key TEXT NOT NULL,
      doc_name TEXT NOT NULL,
      description TEXT NOT NULL,
      is_mandatory INTEGER NOT NULL DEFAULT 1,
      localized_json TEXT NOT NULL DEFAULT '{}',
      FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS application_steps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      scheme_id INTEGER NOT NULL,
      step_number INTEGER NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      localized_json TEXT NOT NULL DEFAULT '{}',
      FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS saved_schemes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_id INTEGER NOT NULL,
      scheme_id INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'saved',
      checklist_json TEXT NOT NULL DEFAULT '{}',
      notes TEXT DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(farmer_id, scheme_id),
      FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE,
      FOREIGN KEY (scheme_id) REFERENCES schemes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'announcement',
      scheme_id INTEGER,
      state TEXT NOT NULL DEFAULT 'ALL',
      is_demo INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      localized_json TEXT NOT NULL DEFAULT '{}'
    );

    CREATE TABLE IF NOT EXISTS chat_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_id INTEGER,
      session_id TEXT NOT NULL DEFAULT 'default',
      role TEXT NOT NULL,
      message TEXT NOT NULL,
      language TEXT NOT NULL DEFAULT 'en',
      sources_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_id INTEGER,
      session_id TEXT NOT NULL DEFAULT 'default',
      plan_key TEXT NOT NULL,
      amount_inr INTEGER NOT NULL,
      payment_method TEXT NOT NULL DEFAULT 'UPI',
      transaction_id TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'paid',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS password_reset_otps (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mobile TEXT NOT NULL,
      otp TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      used INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS farmer_documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      farmer_id INTEGER NOT NULL,
      doc_key TEXT NOT NULL,
      file_name TEXT NOT NULL DEFAULT '',
      mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
      image_data TEXT NOT NULL,
      uploaded_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(farmer_id, doc_key),
      FOREIGN KEY (farmer_id) REFERENCES farmers(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS managed_farmers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      agent_farmer_id INTEGER,
      session_id TEXT NOT NULL DEFAULT 'default',
      name TEXT NOT NULL,
      mobile TEXT NOT NULL DEFAULT '',
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      village TEXT NOT NULL DEFAULT '',
      owns_land TEXT NOT NULL DEFAULT 'yes',
      land_size_acres REAL NOT NULL DEFAULT 0,
      farming_type TEXT NOT NULL DEFAULT 'Food Crops',
      farmer_category TEXT NOT NULL DEFAULT 'individual',
      has_bank_account TEXT NOT NULL DEFAULT 'yes',
      eligible_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Ensure new columns exist for older SQLite databases
  try {
    dbInstance.run(`ALTER TABLE farmers ADD COLUMN common_docs_json TEXT NOT NULL DEFAULT '{}'`);
  } catch {
    // column already exists
  }
  try {
    dbInstance.run(`ALTER TABLE subscriptions ADD COLUMN transaction_id TEXT NOT NULL DEFAULT ''`);
  } catch {
    // column already exists
  }

  saveDb();
  return dbInstance;
}

export function getDb() {
  if (!dbInstance) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return dbInstance;
}

export function saveDb() {
  if (!dbInstance) return;
  const data = dbInstance.export();
  const buffer = Buffer.from(data);
  fs.writeFileSync(DB_PATH, buffer);
}

export function queryAll(sql, params = []) {
  const db = getDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function runSql(sql, params = [], persist = true) {
  const db = getDb();
  db.run(sql, params);
  const lastIdRow = queryOne('SELECT last_insert_rowid() as id');
  if (persist) {
    saveDb();
  }
  return { lastInsertRowid: lastIdRow ? lastIdRow.id : null };
}
