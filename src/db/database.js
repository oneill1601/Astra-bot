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
const profileColumns=db.prepare("PRAGMA table_info(user_profile_settings)").all().map(column=>column.name);
if(!profileColumns.includes("title_id")) db.exec("ALTER TABLE user_profile_settings ADD COLUMN title_id TEXT");

const ensureUser=db.prepare("INSERT OR IGNORE INTO users (user_id,created_at) VALUES (?,?)");
function getUser(userId){ensureUser.run(userId,Date.now());return db.prepare("SELECT * FROM users WHERE user_id=?").get(userId);}
function getProfileSettings(userId){db.prepare("INSERT OR IGNORE INTO user_profile_settings (user_id) VALUES (?)").run(userId);return db.prepare("SELECT * FROM user_profile_settings WHERE user_id=?").get(userId);}
function setProfileBackground(userId,backgroundId){db.prepare("INSERT INTO user_profile_settings (user_id,background_id) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET background_id=excluded.background_id").run(userId,backgroundId);return getProfileSettings(userId);}
function getUserTitleCount(userId){return 1+db.prepare("SELECT COUNT(*) AS total FROM user_titles WHERE user_id=?").get(userId).total;}
function giveTitle(userId,titleId){getUser(userId);const result=db.prepare("INSERT OR IGNORE INTO user_titles (user_id,title_id,obtained_at) VALUES (?,?,?)").run(userId,titleId,Date.now());return {added:result.changes>0};}
function getEquippedTitle(userId){
  const row=db.prepare("SELECT title_id FROM user_profile_settings WHERE user_id=?").get(userId);
  if(!row||!row.title_id)return null;
  return row.title_id;
}
function getUserTitles(userId){
  return db.prepare("SELECT title_id,obtained_at FROM user_titles WHERE user_id=? ORDER BY obtained_at ASC").all(userId);
}
function equipTitle(userId,titleId){
  const owned=db.prepare("SELECT 1 FROM user_titles WHERE user_id=? AND title_id=?").get(userId,titleId);
  if(!owned)return false;
  db.prepare("INSERT OR IGNORE INTO user_profile_settings (user_id) VALUES (?)").run(userId);
  db.prepare("UPDATE user_profile_settings SET title_id=? WHERE user_id=?").run(titleId,userId);
  return true;
}
function unequipTitle(userId){
  db.prepare("INSERT OR IGNORE INTO user_profile_settings (user_id) VALUES (?)").run(userId);
  db.prepare("UPDATE user_profile_settings SET title_id=NULL WHERE user_id=?").run(userId);
}
module.exports={db,getUser,getProfileSettings,setProfileBackground,getUserTitleCount,giveTitle,getEquippedTitle,getUserTitles,equipTitle,unequipTitle};
