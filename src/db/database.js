const fs=require("node:fs");
const path=require("node:path");
const Database=require("better-sqlite3");
const dataDir=path.join(process.cwd(),"data");
fs.mkdirSync(dataDir,{recursive:true});
const db=new Database(path.join(dataDir,"astra.sqlite"));
db.pragma("journal_mode = WAL");
db.exec("CREATE TABLE IF NOT EXISTS users (user_id TEXT PRIMARY KEY, reputation INTEGER NOT NULL DEFAULT 0, social_rep INTEGER NOT NULL DEFAULT 0, activity_rep INTEGER NOT NULL DEFAULT 0, last_activity_at INTEGER NOT NULL DEFAULT 0, activity_day TEXT NOT NULL DEFAULT '', activity_today INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, joined_at INTEGER NOT NULL DEFAULT 0, valid_messages INTEGER NOT NULL DEFAULT 0, voice_time_ms INTEGER NOT NULL DEFAULT 0, admin_rep INTEGER NOT NULL DEFAULT 0);"+
"CREATE TABLE IF NOT EXISTS rep_awards (id INTEGER PRIMARY KEY AUTOINCREMENT, giver_id TEXT NOT NULL, receiver_id TEXT NOT NULL, reason TEXT NOT NULL, created_at INTEGER NOT NULL);"+
"CREATE INDEX IF NOT EXISTS idx_awards_giver_time ON rep_awards(giver_id, created_at);"+
"CREATE INDEX IF NOT EXISTS idx_awards_pair_time ON rep_awards(giver_id, receiver_id, created_at);"+
"CREATE INDEX IF NOT EXISTS idx_awards_receiver_time ON rep_awards(receiver_id, created_at);"+
"CREATE TABLE IF NOT EXISTS activity_days (user_id TEXT NOT NULL, day TEXT NOT NULL, PRIMARY KEY (user_id,day));"+
"CREATE TABLE IF NOT EXISTS voice_sessions (user_id TEXT PRIMARY KEY, joined_at INTEGER NOT NULL);"+
"CREATE TABLE IF NOT EXISTS user_profile_settings (user_id TEXT PRIMARY KEY, background_id TEXT NOT NULL DEFAULT 'prede_1');"+
"CREATE TABLE IF NOT EXISTS user_titles (user_id TEXT NOT NULL, title_id TEXT NOT NULL, obtained_at INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (user_id,title_id));"+
"CREATE TABLE IF NOT EXISTS thanks_state (user_id TEXT PRIMARY KEY, available INTEGER NOT NULL DEFAULT 3, next_recharge_at INTEGER);"+
"CREATE TABLE IF NOT EXISTS thanks_history (giver_id TEXT NOT NULL, receiver_id TEXT NOT NULL, created_at INTEGER NOT NULL);"+
"CREATE INDEX IF NOT EXISTS idx_thanks_pair_time ON thanks_history(giver_id,receiver_id,created_at);");
const awardColumns=db.prepare("PRAGMA table_info(rep_awards)").all().map(column=>column.name);\nif(!awardColumns.includes("amount")) db.exec("ALTER TABLE rep_awards ADD COLUMN amount INTEGER NOT NULL DEFAULT 1");\nconst userColumns=db.prepare("PRAGMA table_info(users)").all().map(column=>column.name);
for(const [name,definition] of [["joined_at","INTEGER NOT NULL DEFAULT 0"],["valid_messages","INTEGER NOT NULL DEFAULT 0"],["last_valid_message_at","INTEGER NOT NULL DEFAULT 0"],["voice_time_ms","INTEGER NOT NULL DEFAULT 0"],["admin_rep","INTEGER NOT NULL DEFAULT 0"]]){
  if(!userColumns.includes(name)) db.exec("ALTER TABLE users ADD COLUMN "+name+" "+definition);
}
const profileColumns=db.prepare("PRAGMA table_info(user_profile_settings)").all().map(column=>column.name);
if(!profileColumns.includes("title_id")) db.exec("ALTER TABLE user_profile_settings ADD COLUMN title_id TEXT");

const ensureUser=db.prepare("INSERT OR IGNORE INTO users (user_id,created_at) VALUES (?,?)");
function getUser(userId){ensureUser.run(userId,Date.now());return db.prepare("SELECT * FROM users WHERE user_id=?").get(userId);}
function setJoinedAt(userId,timestamp){getUser(userId);db.prepare("UPDATE users SET joined_at=? WHERE user_id=?").run(timestamp,userId);}
function recordValidActivity(userId,day){db.prepare("INSERT OR IGNORE INTO activity_days (user_id,day) VALUES (?,?)").run(userId,day);}
function recordValidMessage(userId,now=Date.now()){
  const user=getUser(userId);
  if(now-user.last_valid_message_at<60000)return false;
  db.prepare("UPDATE users SET valid_messages=valid_messages+1,last_valid_message_at=? WHERE user_id=?").run(now,userId);
  return true;
}
function getActiveDayCount(userId){return db.prepare("SELECT COUNT(*) AS total FROM activity_days WHERE user_id=?").get(userId).total;}
function getActiveDays(userId){return db.prepare("SELECT day FROM activity_days WHERE user_id=? ORDER BY day DESC").all(userId).map(row=>row.day);}
function resetVoiceSessions(){db.prepare("DELETE FROM voice_sessions").run();}
function startVoiceSession(userId,joinedAt=Date.now()){
  getUser(userId);
  db.prepare("INSERT INTO voice_sessions (user_id,joined_at) VALUES (?,?) ON CONFLICT(user_id) DO NOTHING").run(userId,joinedAt);
}
function finishVoiceSession(userId,leftAt=Date.now()){
  const session=db.prepare("SELECT joined_at FROM voice_sessions WHERE user_id=?").get(userId);
  if(!session)return 0;
  const elapsed=Math.max(0,leftAt-session.joined_at);
  db.transaction(()=>{
    db.prepare("UPDATE users SET voice_time_ms=voice_time_ms+? WHERE user_id=?").run(elapsed,userId);
    db.prepare("DELETE FROM voice_sessions WHERE user_id=?").run(userId);
  })();
  return elapsed;
}
function getVoiceTimeMs(userId){
  const user=getUser(userId);
  const session=db.prepare("SELECT joined_at FROM voice_sessions WHERE user_id=?").get(userId);
  return user.voice_time_ms+(session?Math.max(0,Date.now()-session.joined_at):0);
}
function refreshThanks(userId,now=Date.now()){
  db.prepare("INSERT OR IGNORE INTO thanks_state (user_id,available,next_recharge_at) VALUES (?,3,NULL)").run(userId);
  let state=db.prepare("SELECT * FROM thanks_state WHERE user_id=?").get(userId);
  if(state.available<3 && state.next_recharge_at && now>=state.next_recharge_at){
    const gained=Math.min(3-state.available,1+Math.floor((now-state.next_recharge_at)/(4*60*60*1000)));
    const available=state.available+gained;
    const next=available>=3?null:state.next_recharge_at+gained*4*60*60*1000;
    db.prepare("UPDATE thanks_state SET available=?,next_recharge_at=? WHERE user_id=?").run(available,next,userId);
    state=db.prepare("SELECT * FROM thanks_state WHERE user_id=?").get(userId);
  }
  return state;
}
function getThanksStatus(userId,now=Date.now()){return refreshThanks(userId,now);}
function giveThanks(giverId,receiverId,reason,now=Date.now()){
  if(giverId===receiverId)return {ok:false,error:"No podés agradecerte a vos mismo."};
  if(!reason||reason.trim().length<5)return {ok:false,error:"Contá brevemente por qué querés agradecerle (mínimo 5 caracteres)."};
  getUser(receiverId);
  const previous=db.prepare("SELECT created_at FROM thanks_history WHERE giver_id=? AND receiver_id=? ORDER BY created_at DESC LIMIT 1").get(giverId,receiverId);
  if(previous&&now-previous.created_at<86400000)return {ok:false,error:"Ya le agradeciste a esa persona. Podés volver a hacerlo cuando pasen 24 horas."};
  const state=refreshThanks(giverId,now);
  if(state.available<1)return {ok:false,error:"Te quedaste sin agradecimientos disponibles.",status:state};
  db.transaction(()=>{
    const next=state.available===3?now+4*60*60*1000:state.next_recharge_at;
    db.prepare("UPDATE thanks_state SET available=available-1,next_recharge_at=? WHERE user_id=?").run(next,giverId);
    db.prepare("INSERT INTO thanks_history (giver_id,receiver_id,created_at) VALUES (?,?,?)").run(giverId,receiverId,now);
    db.prepare("INSERT INTO rep_awards (giver_id,receiver_id,reason,created_at,amount) VALUES (?,?,?,?,2)").run(giverId,receiverId,"Agradecimiento: "+reason.trim(),now);
    db.prepare("UPDATE users SET reputation=reputation+2,social_rep=social_rep+2 WHERE user_id=?").run(receiverId);
  })();
  return {ok:true,status:refreshThanks(giverId,now)};
}
function getReceivedRepCount(userId){return db.prepare("SELECT COALESCE(SUM(amount),0) AS total FROM rep_awards WHERE receiver_id=?").get(userId).total;}
function getProfileSettings(userId){db.prepare("INSERT OR IGNORE INTO user_profile_settings (user_id) VALUES (?)").run(userId);return db.prepare("SELECT * FROM user_profile_settings WHERE user_id=?").get(userId);}
function setProfileBackground(userId,backgroundId){db.prepare("INSERT INTO user_profile_settings (user_id,background_id) VALUES (?,?) ON CONFLICT(user_id) DO UPDATE SET background_id=excluded.background_id").run(userId,backgroundId);return getProfileSettings(userId);}
function getUserTitleCount(userId){return 1+db.prepare("SELECT COUNT(*) AS total FROM user_titles WHERE user_id=?").get(userId).total;}
function giveTitle(userId,titleId){getUser(userId);const result=db.prepare("INSERT OR IGNORE INTO user_titles (user_id,title_id,obtained_at) VALUES (?,?,?)").run(userId,titleId,Date.now());return {added:result.changes>0};}
function getEquippedTitle(userId){
  const row=db.prepare("SELECT title_id FROM user_profile_settings WHERE user_id=?").get(userId);
  if(!row||!row.title_id)return null;
  return row.title_id;
}
function getUserTitles(userId){return db.prepare("SELECT title_id,obtained_at FROM user_titles WHERE user_id=? ORDER BY obtained_at ASC").all(userId);}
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
function adjustAdminReputation(userId,amount){
  if(!Number.isInteger(amount)||amount===0)return {ok:false,error:"La cantidad debe ser un número entero distinto de cero."};
  const user=getUser(userId);
  if(amount<0&&user.reputation<Math.abs(amount))return {ok:false,error:`El usuario solo tiene ${user.reputation} REP; no se puede quitar esa cantidad.`};
  db.prepare("UPDATE users SET reputation=reputation+?,admin_rep=admin_rep+? WHERE user_id=?").run(amount,amount,userId);
  return {ok:true,reputation:user.reputation+amount};
}
module.exports={db,getUser,adjustAdminReputation,setJoinedAt,recordValidActivity,recordValidMessage,getActiveDayCount,getActiveDays,resetVoiceSessions,startVoiceSession,finishVoiceSession,getVoiceTimeMs,getReceivedRepCount,getThanksStatus,giveThanks,getProfileSettings,setProfileBackground,getUserTitleCount,giveTitle,getEquippedTitle,getUserTitles,equipTitle,unequipTitle};
