const fs=require("node:fs");
const path=require("node:path");
const Database=require("better-sqlite3");
const dataDir=path.join(process.cwd(),"data");
fs.mkdirSync(dataDir,{recursive:true});
const db=new Database(path.join(dataDir,"astra.sqlite"));
db.pragma("journal_mode = WAL");
db.exec("CREATE TABLE IF NOT EXISTS users (user_id TEXT PRIMARY KEY, reputation INTEGER NOT NULL DEFAULT 0, social_rep INTEGER NOT NULL DEFAULT 0, activity_rep INTEGER NOT NULL DEFAULT 0, last_activity_at INTEGER NOT NULL DEFAULT 0, activity_day TEXT NOT NULL DEFAULT '', activity_today INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);"+
"CREATE TABLE IF NOT EXISTS rep_awards (id INTEGER PRIMARY KEY AUTOINCREMENT, giver_id TEXT NOT NULL, receiver_id TEXT NOT NULL, reason TEXT NOT NULL, created_at INTEGER NOT NULL);"+
"CREATE INDEX IF NOT EXISTS idx_awards_giver_time ON rep_awards(giver_id, created_at);"+
"CREATE INDEX IF NOT EXISTS idx_awards_pair_time ON rep_awards(giver_id, receiver_id, created_at);"+
"CREATE TABLE IF NOT EXISTS user_profile_settings (user_id TEXT PRIMARY KEY, background_id TEXT NOT NULL DEFAULT 'prede_1');"+
"CREATE TABLE IF NOT EXISTS user_titles (user_id TEXT NOT NULL, title_id TEXT NOT NULL, obtained_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id,title_id));");
const ensureUser=db.prepare("INSERT OR IGNORE INTO users (user_id,created_at) VALUES (?,?)");
function getUser(userId){ensureUser.run(userId,Date.now());return db.prepare("SELECT * FROM users WHERE user_id=?").get(userId);}
function getProfileSettings(userId){db.prepare("INSERT OR IGNORE INTO user_profile_settings (user_id) VALUES (?)").run(userId);return db.prepare("SELECT * FROM user_profile_settings WHERE user_id=?").get(userId);}
function setProfileBackground(userId,backgroundId){db.prepare("INSERT INTO user_profile_settings (user_id,background_id) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET background_id=excluded.background_id").run(userId,backgroundId);return getProfileSettings(userId);}
function getUserTitleCount(userId){return db.prepare("SELECT COUNT(*) AS total FROM user_titles WHERE user_id=?").get(userId).total;}
module.exports={db,getUser,getProfileSettings,setProfileBackground,getUserTitleCount};
