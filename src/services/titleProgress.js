const {
  getUser, getActiveDays, getActiveDayCount, getVoiceTimeMs,
  getReceivedRepCount, giveTitle
} = require("../db/database");

const DAY = 86400000;
const REQUIREMENTS = {
  habitual: userId => getActiveDayCount(userId) >= 7,
  conocido: userId => getActiveDayCount(userId) >= 30,
  veterano: userId => {
    const user = getUser(userId);
    return Date.now() - (user.joined_at || user.created_at) >= 90 * DAY;
  },
  incansable: userId => {
    const days = new Set(getActiveDays(userId));
    let streak = 0;
    const date = new Date();
    for (let i = 0; i < 30; i++) {
      const day = new Date(date.getFullYear(), date.getMonth(), date.getDate() - i).toISOString().slice(0, 10);
      if (!days.has(day)) break;
      streak++;
    }
    return streak >= 30;
  },
  leyenda_chat: userId => getUser(userId).valid_messages >= 1000,
  voz_astra: userId => getVoiceTimeMs(userId) >= 20 * 60 * 60 * 1000,
  pilar_comunidad: userId => getReceivedRepCount(userId) >= 50
};

function checkTitleUnlocks(userId) {
  const unlocked = [];
  for (const [titleId, condition] of Object.entries(REQUIREMENTS)) {
    if (condition(userId) && giveTitle(userId, titleId).added) unlocked.push(titleId);
  }
  return unlocked;
}

module.exports = { checkTitleUnlocks };
