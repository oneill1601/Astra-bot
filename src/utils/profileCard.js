const fs = require("node:fs");
const { createCanvas, loadImage } = require("@napi-rs/canvas");

const WIDTH = 1200;
const HEIGHT = 520;

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function drawStat(ctx, x, label, value, accent = "#c9a8ff") {
  roundedRect(ctx, x, 330, 246, 112, 20);
  ctx.fillStyle = "rgba(15, 12, 29, 0.72)";
  ctx.fill();
  ctx.strokeStyle = "rgba(218, 199, 255, 0.16)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.font = "600 17px sans-serif";
  ctx.fillText(label.toUpperCase(), x + 22, 365);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 38px sans-serif";
  ctx.fillText(String(value), x + 22, 416);
}

async function createProfileCard(user, stats, rank, options = {}) {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");

  // A background can be supplied later by the unlockable background system.
  // Until then, every profile gets Astra's original lunar theme.
  const backgroundPath = options.backgroundPath;
  if (backgroundPath && fs.existsSync(backgroundPath)) {
    const background = await loadImage(backgroundPath);
    const scale = Math.max(WIDTH / background.width, HEIGHT / background.height);
    const width = background.width * scale;
    const height = background.height * scale;
    ctx.drawImage(background, (WIDTH - width) / 2, (HEIGHT - height) / 2, width, height);
    ctx.fillStyle = "rgba(12, 9, 25, 0.68)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
  } else {
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT);
    gradient.addColorStop(0, "#100f22");
    gradient.addColorStop(0.52, "#282044");
    gradient.addColorStop(1, "#513276");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    const glow = ctx.createRadialGradient(1000, 70, 10, 1000, 70, 430);
    glow.addColorStop(0, "rgba(194, 151, 255, 0.27)");
    glow.addColorStop(1, "rgba(194, 151, 255, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(560, 0, 640, 520);

    // Subtle star field.
    for (let i = 0; i < 54; i++) {
      const x = (i * 193 + 47) % WIDTH;
      const y = (i * 89 + 31) % HEIGHT;
      ctx.beginPath();
      ctx.arc(x, y, i % 7 === 0 ? 2 : 1, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(235, 222, 255, 0.48)";
      ctx.fill();
    }
  }

  // Main glass panel.
  roundedRect(ctx, 24, 24, 1152, 472, 30);
  ctx.fillStyle = "rgba(13, 11, 27, 0.54)";
  ctx.fill();
  ctx.strokeStyle = "rgba(225, 207, 255, 0.30)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Brand and decorative moon.
  ctx.fillStyle = "#d8bdff";
  ctx.font = "bold 20px sans-serif";
  ctx.fillText("ASTRA  /  IDENTIDAD DE COMUNIDAD", 66, 76);
  ctx.beginPath();
  ctx.arc(1090, 83, 25, 0, Math.PI * 2);
  ctx.fillStyle = "#eadcff";
  ctx.fill();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath();
  ctx.arc(1102, 73, 23, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalCompositeOperation = "source-over";

  // Avatar with a clean circular crop.
  const avatarUrl = user.displayAvatarURL({ extension: "png", size: 256 });
  try {
    const avatar = await loadImage(avatarUrl);
    ctx.save();
    ctx.beginPath();
    ctx.arc(145, 205, 72, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(avatar, 73, 133, 144, 144);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(145, 205, 76, 0, Math.PI * 2);
    ctx.strokeStyle = "#d8bdff";
    ctx.lineWidth = 4;
    ctx.stroke();
  } catch (error) {
    console.error("No se pudo cargar el avatar para la tarjeta:", error.message);
    ctx.beginPath();
    ctx.arc(145, 205, 72, 0, Math.PI * 2);
    ctx.fillStyle = "#6d568d";
    ctx.fill();
  }

  const name = user.globalName || user.username;
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 43px sans-serif";
  ctx.fillText(name.length > 24 ? name.slice(0, 22) + "…" : name, 250, 178);
  ctx.fillStyle = "#c9bddc";
  ctx.font = "22px sans-serif";
  ctx.fillText("@" + user.username, 252, 216);

  roundedRect(ctx, 250, 238, 250, 42, 13);
  ctx.fillStyle = "rgba(201, 168, 255, 0.15)";
  ctx.fill();
  ctx.fillStyle = "#decaff";
  ctx.font = "600 16px sans-serif";
  ctx.fillText(rank ? "✦  MIEMBRO  #" + rank : "✦  MIEMBRO DE ASTRA", 270, 265);

  // Short identity line.
  ctx.fillStyle = "rgba(239, 231, 255, 0.78)";
  ctx.font = "18px sans-serif";
  ctx.fillText("Tu lugar en la comunidad. Tu historia en Astra.", 66, 305);

  drawStat(ctx, 66, "Reputación total", stats.reputation);
  drawStat(ctx, 336, "Reconocimientos", stats.social_rep);
  drawStat(ctx, 606, "Actividad", stats.activity_rep);
  drawStat(ctx, 876, "Posición", rank ? "#" + rank : "—");

  ctx.fillStyle = "rgba(225, 211, 247, 0.62)";
  ctx.font = "15px sans-serif";
  ctx.fillText("ASTRA  •  PERFIL DE MIEMBRO", 66, 470);
  ctx.textAlign = "right";
  ctx.fillText("UNA COMUNIDAD, MUCHAS HISTORIAS", 1134, 470);
  ctx.textAlign = "left";

  return canvas.toBuffer("image/png");
}

module.exports = { createProfileCard };
