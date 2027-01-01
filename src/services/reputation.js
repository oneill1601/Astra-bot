const { db, getUser } = require("../db/database");
const DAY = 86400000;
const ACTIVITY_COOLDOWN = 20 * 60 * 1000;
const DAILY_ACTIVITY_CAP = 5;
const DAILY_GIVE_CAP = 3;

function giveReputation(giverId, receiverId, reason) {
  const now = Date.now();
  if (giverId === receiverId) return { ok: false, error: "No podés darte reputación a vos mismo." };
  if (!reason || reason.trim().length < 5) return { ok: false, error: "El motivo debe tener al menos 5 caracteres." };
  getUser(giverId); getUser(receiverId);
  const used = db.prepare("SELECT COUNT(*) AS n FROM rep_awards WHERE giver_id = ? AND created_at > ?").get(giverId, now - DAY).n;
  if (used >= DAILY_GIVE_CAP) return { ok: false, error: "Ya usaste tus 3 reconocimientos de las últimas 24 horas." };
  const repeated = db.prepare("SELECT 1 FROM rep_awards WHERE giver_id = ? AND receiver_id = ? AND created_at > ?").get(giverId, receiverId, now - DAY);
  if (repeated) return { ok: false, error: "Ya reconociste a esa persona durante las últimas 24 horas." };
  db.transaction(() => {
    db.prepare("INSERT INTO rep_awards (giver_id, receiver_id, reason, created_at) VALUES (?, ?, ?, ?)").run(giverId, receiverId, reason.trim(), now);
    db.prepare("UPDATE users SET reputation = reputation + 1, social_rep = social_rep + 1 WHERE user_id = ?").run(receiverId);
  })();
  return { ok: true, remaining: DAILY_GIVE_CAP - used - 1 };
}

function recordActivity(userId, message) {
  const now = Date.now();
  const user = getUser(userId);
  const day = new Date(now).toISOString().slice(0, 10);
  if (message.content.trim().length < 12 || message.content.startsWith("/")) return false;
  if (now - user.last_activity_at < ACTIVITY_COOLDOWN) return false;
  const todayCount = user.activity_day === day ? user.activity_today : 0;
  if (todayCount >= DAILY_ACTIVITY_CAP) return false;
  db.prepare(`UPDATE users SET reputation = reputation + 1, activity_rep = activity_rep + 1,
    last_activity_at = ?, activity_day = ?, activity_today = ? WHERE user_id = ?`)
    .run(now, day, todayCount + 1, userId);
  return true;
}
function getTop(limit = 10) {
  return db.prepare("SELECT user_id, reputation, social_rep, activity_rep FROM users WHERE reputation > 0 ORDER BY reputation DESC, user_id ASC LIMIT ?").all(limit);
}
module.exports = { giveReputation, recordActivity, getTop };