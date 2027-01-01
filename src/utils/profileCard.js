const fs = require("node:fs");
const { createCanvas, loadImage } = require("@napi-rs/canvas");

const WIDTH = 1200;
const HEIGHT = 520;
const PIXEL = 8;

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function pixel(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x / PIXEL) * PIXEL, Math.round(y / PIXEL) * PIXEL, size, size);
}

function drawPixelMoon(ctx, x, y, scale = 1) {
  const s = 8 * scale;
  const rows = [
    "....1111",
    "..111111",
    ".1111111",
    "11111111",
    "11111111",
    "1111111.",
    ".11111..",
    "..111...",
  ];
  rows.forEach((row, ry) => {
    [...row].forEach((cell, rx) => {
      if (cell === "1") {
        ctx.fillStyle = "#e8d9ff";
        ctx.fillRect(x + rx * s, y + ry * s, s, s);
      }
    });
  });
}

function drawStat(ctx, x, label, value, width) {
  ctx.fillStyle = "#a995c9";
  ctx.font = "600 15px monospace";
  ctx.fillText(label.toUpperCase(), x, 393);

  ctx.fillStyle = "#f5efff";
  ctx.font = "bold 35px monospace";
  const text = String(value);
  ctx.fillText(text.length > 12 ? text.slice(0, 11) + "…" : text, x, 444);

  // Tiny pixel accent beneath each statistic.
  ctx.fillStyle = "#b99ae8";
  ctx.fillRect(x, 466, 24, 4);
  ctx.fillStyle = "rgba(185, 154, 232, 0.25)";
  ctx.fillRect(x + 28, 466, Math.max(20, width - 58), 4);
}

async function createProfileCard(user, stats, rank, options = {}) {
  const canvas = createCanvas(WIDTH, HEIGHT);
  const ctx = canvas.getContext("2d");

  // Upper illustration area: custom unlockable background or Astra's lunar default.
  const backgroundPath = options.backgroundPath;
  if (backgroundPath && fs.existsSync(backgroundPath)) {
    const background = await loadImage(backgroundPath);
    const scale = Math.max(1000 / background.width, 300 / background.height);
    const width = background.width * scale;
    const height = background.height * scale;
    ctx.drawImage(background, 0, 0, width, height);
    ctx.fillStyle = "rgba(10, 8, 22, 0.66)";
    ctx.fillRect(0, 0, WIDTH, 318);
  } else {
    const gradient = ctx.createLinearGradient(0, 0, WIDTH, 318);
    gradient.addColorStop(0, "#0c0b19");
    gradient.addColorStop(0.55, "#211936");
    gradient.addColorStop(1, "#392653");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, WIDTH, 318);

    const glow = ctx.createRadialGradient(960, 92, 8, 960, 92, 420);
    glow.addColorStop(0, "rgba(191, 151, 255, 0.25)");
    glow.addColorStop(1, "rgba(191, 151, 255, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(500, 0, 700, 318);
  }

  // Pixel stars and small geometric constellations.
  const stars = [
    [58, 112, 4], [310, 65, 3], [420, 260, 3], [690, 48, 4],
    [810, 220, 3], [1030, 160, 4], [1120, 245, 3], [570, 180, 2],
    [940, 275, 2], [180, 280, 2], [745, 115, 2], [1090, 45, 2]
  ];
  for (const [x, y, size] of stars) {
    pixel(ctx, x, y, size * 2, "rgba(235, 220, 255, 0.68)");
  }

  // Thin pixel-art frame with clipped/notched corners.
  ctx.strokeStyle = "rgba(224, 204, 255, 0.42)";
  ctx.lineWidth = 2;
  ctx.strokeRect(18, 18, 1164, 484);
  ctx.fillStyle = "#b99ae8";
  ctx.fillRect(18, 18, 42, 4);
  ctx.fillRect(18, 18, 4, 42);
  ctx.fillRect(1140, 498, 42, 4);
  ctx.fillRect(1178, 460, 4, 42);

  // Brand header.
  ctx.fillStyle = "#d9c4fa";
  ctx.font = "bold 17px monospace";
  ctx.fillText("ASTRA  /  MEMBER PROFILE", 58, 62);
  drawPixelMoon(ctx, 1085, 48, 2);

  // Avatar.
  const avatarUrl = user.displayAvatarURL({ extension: "png", size: 256 });
  try {
    const avatar = await loadImage(avatarUrl);
    ctx.save();
    ctx.beginPath();
    ctx.arc(145, 188, 69, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(avatar, 76, 119, 138, 138);
    ctx.restore();

    ctx.strokeStyle = "#d9c4fa";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(145, 188, 74, 0, Math.PI * 2);
    ctx.stroke();

    // Pixel corner markers around the avatar frame.
    ctx.fillStyle = "#c7a8f2";
    ctx.fillRect(65, 112, 16, 5);
    ctx.fillRect(65, 112, 5, 16);
    ctx.fillRect(204, 254, 16, 5);
    ctx.fillRect(215, 243, 5, 16);
  } catch (error) {
    console.error("No se pudo cargar el avatar para la tarjeta:", error.message);
    ctx.fillStyle = "#6d568d";
    ctx.beginPath();
    ctx.arc(145, 188, 69, 0, Math.PI * 2);
    ctx.fill();
  }

  const name = user.globalName || user.username;
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 39px monospace";
  ctx.fillText(name.length > 23 ? name.slice(0, 21) + "…" : name, 250, 166);
  ctx.fillStyle = "#c7b8dc";
  ctx.font = "19px monospace";
  ctx.fillText("@" + user.username, 252, 202);

  // Member rank chip.
  ctx.fillStyle = "rgba(190, 155, 239, 0.15)";
  ctx.fillRect(250, 224, 250, 38);
  ctx.fillStyle = "#d8c0fa";
  ctx.font = "bold 14px monospace";
  ctx.fillText(rank ? "✦ MEMBER  #" + rank : "✦ MEMBER OF ASTRA", 266, 248);

  ctx.fillStyle = "rgba(238, 228, 255, 0.76)";
  ctx.font = "16px monospace";
  ctx.fillText("TU LUGAR EN LA COMUNIDAD. TU HISTORIA EN ASTRA.", 58, 292);

  // Strong separator: visual background above, statistics below.
  ctx.fillStyle = "rgba(8, 7, 17, 0.96)";
  ctx.fillRect(20, 318, 1160, 182);
  ctx.fillStyle = "rgba(213, 188, 255, 0.75)";
  ctx.fillRect(20, 316, 1160, 2);
  ctx.fillStyle = "#c6a5f4";
  ctx.fillRect(58, 314, 52, 6);
  ctx.fillRect(1090, 314, 52, 6);

  ctx.fillStyle = "#bba4d9";
  ctx.font = "bold 13px monospace";
  ctx.fillText("ESTADÍSTICAS", 58, 354);
  ctx.fillStyle = "rgba(201, 179, 232, 0.22)";
  ctx.fillRect(58, 365, 1084, 1);

  const statXs = [62, 342, 622, 902];
  const statWidth = 236;
  const values = [
    ["REPUTACIÓN TOTAL", stats.reputation],
    ["RECONOCIMIENTOS", stats.social_rep],
    ["ACTIVIDAD", stats.activity_rep],
    ["POSICIÓN", rank ? "#" + rank : "—"]
  ];
  values.forEach((item, index) => drawStat(ctx, statXs[index], item[0], item[1], statWidth));

  // Pixel separators between stat columns.
  ctx.fillStyle = "rgba(201, 179, 232, 0.25)";
  [322, 602, 882].forEach(x => ctx.fillRect(x, 389, 1, 82));

  return canvas.toBuffer("image/png");
}

module.exports = { createProfileCard };
