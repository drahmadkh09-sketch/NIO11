import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(process.cwd(), 'nio_relay.db');
const db = new Database(dbPath);

// Initialize tables
db.exec(`
  CREATE TABLE IF NOT EXISTS accounts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    handle TEXT NOT NULL,
    platform TEXT NOT NULL,
    pod_owner TEXT,
    backup_owner TEXT,
    priority_level TEXT DEFAULT 'medium',
    status_tag TEXT DEFAULT 'active',
    profile_url TEXT,
    platform_account_id TEXT,
    last_post_ts TEXT,
    last_ingest_ts TEXT
  );

  CREATE TABLE IF NOT EXISTS account_metrics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    date TEXT NOT NULL,
    reach INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    comments INTEGER DEFAULT 0,
    saves INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    follower_delta INTEGER DEFAULT 0,
    total_followers INTEGER DEFAULT 0,
    reach_7d INTEGER DEFAULT 0,
    engagement_7d INTEGER DEFAULT 0,
    likes_7d INTEGER DEFAULT 0,
    dislikes_7d INTEGER DEFAULT 0,
    FOREIGN KEY (account_id) REFERENCES accounts (id)
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    reviewer TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    thumbnail_ok BOOLEAN DEFAULT 1,
    captions_ok BOOLEAN DEFAULT 1,
    cta_ok BOOLEAN DEFAULT 1,
    cadence_ok BOOLEAN DEFAULT 1,
    notes TEXT,
    reviewed BOOLEAN DEFAULT 0,
    FOREIGN KEY (account_id) REFERENCES accounts (id)
  );

  CREATE TABLE IF NOT EXISTS insights (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    tags TEXT, -- JSON string of account IDs
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    message TEXT NOT NULL,
    severity TEXT DEFAULT 'medium',
    timestamp TEXT NOT NULL,
    resolved BOOLEAN DEFAULT 0,
    FOREIGN KEY (account_id) REFERENCES accounts (id)
  );

  CREATE TABLE IF NOT EXISTS scheduled_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    account_id INTEGER NOT NULL,
    scheduled_time TEXT NOT NULL,
    content_type TEXT,
    caption TEXT,
    asset_id INTEGER,
    status TEXT DEFAULT 'scheduled',
    FOREIGN KEY (account_id) REFERENCES accounts (id),
    FOREIGN KEY (asset_id) REFERENCES ready_assets (id)
  );

  CREATE TABLE IF NOT EXISTS ready_assets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    type TEXT NOT NULL,
    url TEXT NOT NULL,
    thumbnail_url TEXT
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

// Seed default settings if not exists
const seedSettings = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
seedSettings.run('api_keys', JSON.stringify({ 
  gemini: process.env.GEMINI_API_KEY || '', 
  youtube: 'AIzaSyBbUYbLchB-Z-WnGOTvqZlPpGPMuE9LNwU', 
  meta: 'EAAKZBgsx5Ei0BQ8ie7ySjF8ReRmNiZAj3ZBuQzxb9qkcRggZA3YsiTJkeZBHsAJ5sGXXFFgSXzkejTvxySk9M186e3H92wPHfqzBO7P5P2Hwuwigs2tStSZAxeGFwRVeDRDVfMXNZCUKLiATxRfZAFqIOHnBlLjs9R7OVsz5Ch7e9d2cHD6tzFwgjtuzqkhasRac1ZCxbQBDVRDXL9QRbkHJV4yJz4j0soZC6OZByPZAZAbREeqVjuuE0eFPaJRE25zyMREzJXfOEnDBYiukI7tWDgix5Rnu6' 
}));
seedSettings.run('alert_destinations', JSON.stringify({ email: '', slack: '', whatsapp: '' }));

// Always update Gemini key from environment if available
if (process.env.GEMINI_API_KEY) {
  const currentKeys = JSON.parse((db.prepare('SELECT value FROM settings WHERE key = ?').get('api_keys') as any).value);
  if (currentKeys.gemini !== process.env.GEMINI_API_KEY) {
    currentKeys.gemini = process.env.GEMINI_API_KEY;
    db.prepare('UPDATE settings SET value = ? WHERE key = ?').run(JSON.stringify(currentKeys), 'api_keys');
    console.log('Updated Gemini API key from environment');
  }
}

// Seed sample accounts if empty
const accountCount = db.prepare('SELECT COUNT(*) as count FROM accounts').get() as { count: number };
if (accountCount.count === 0) {
  const insertAccount = db.prepare(`
    INSERT INTO accounts (handle, platform, pod_owner, backup_owner, priority_level, status_tag, profile_url, platform_account_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  insertAccount.run('nio_official', 'Instagram', 'Ahmad Khan', 'Sarah Chen', 'high', 'active', 'https://instagram.com/nio_official', '12345');
  insertAccount.run('nio_tech', 'YouTube', 'Ahmad Khan', 'Mike Ross', 'medium', 'active', 'https://youtube.com/@nio_tech', 'UC12345');
  insertAccount.run('nio_relay', 'X', 'Sarah Chen', 'Ahmad Khan', 'low', 'active', 'https://x.com/nio_relay', '67890');
}

export default db;
