const { createCanvas } = require("@napi-rs/canvas");
async function createProfileCard(user, stats, rank) {
  const canvas = createCanvas(1000, 360);
  const ctx = canvas.getContext("2d");
  const bg = ctx.createLinearGradient(0, 0, 1000, 360);
  bg.addColorStop(0, "#17152b"); bg.addColorStop(1, "#35235b");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, 1000, 360);
  ctx.fillStyle = "rgba(255,255,255,0.06)";
  ctx.beginPath(); ctx.roundRect(24, 24, 952, 312, 28); ctx.fill();
  ctx.strokeStyle = "rgba(213,190,255,0.35)"; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = "#c9a8ff"; ctx.font = "bold 22px sans-serif"; ctx.fillText("ASTRA  /  PERFIL", 62, 72);
  ctx.fillStyle = "#fff"; ctx.font = "bold 46px sans-serif";
  const name = user.globalName || user.username;
  ctx.fillText(name.length > 22 ? name.slice(0, 20) + "…" : name, 62, 145);
  ctx.fillStyle = "#cfc5df"; ctx.font = "22px sans-serif";
  ["Reputación total", "Social", "Actividad", "Puesto"].forEach((s, i) => ctx.fillText(s, [62, 370, 590, 810][i], 205));
  ctx.fillStyle = "#fff"; ctx.font = "bold 34px sans-serif";
  [stats.reputation, stats.social_rep, stats.activity_rep, rank ? "#" + rank : "—"].forEach((v, i) => ctx.fillText(String(v), [62, 370, 590, 810][i], 260));
  ctx.fillStyle = "#a99abf"; ctx.font = "17px sans-serif";
  ctx.fillText("La reputación crece cuando la comunidad te reconoce y participás.", 62, 305);
  return canvas.toBuffer("image/png");
}
module.exports = { createProfileCard };