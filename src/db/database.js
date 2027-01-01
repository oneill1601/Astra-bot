const fs = require("node:fs");
const path = require("node:path");
const Database = require("better-sqlite3");

const dataDir = path.join(process.cwd(), "data");
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, "astra.sqlite"));
db.pragma("journal_mode = WAL");
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    user_id TEXT PRIMARY KEY,
    reputation INTEGER NOT NULL DEFAULT 0,
    social_rep INTEGER NOT NULL DEFAULT 0,
    activity_rep INTEGER NOT NULL DEFAULT 0,
    last_activity_at INTEGER NOT NULL DEFAULT 0,
    activity_day TEXT NOT NULL DEFAULT '',
    activity_today INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS rep_awards (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    giver_id TEXT NOT NULL,
    receiver_id TEXT NOT NULL,
    reason TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_awards_giver_time ON rep_awards(giver_id, created_at);
  CREATE INDEX IF NOT EXISTS idx_awards_pair_time ON rep_awards(giver_id, receiver_id, created_at);
`);
const ensureUser = db.prepare("INSERT OR IGNORE INTO users (user_id, created_at) VALUES (?, ?)");
function getUser(userId) {
  ensureUser.run(userId, Date.now());
  return db.prepare("SELECT * FROM users WHERE user_id = ?").get(userId);
}
module.exports = { db, getUser };