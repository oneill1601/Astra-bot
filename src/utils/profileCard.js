const fs = require("node:fs");
const { createCanvas, loadImage } = require("@napi-rs/canvas");
const WIDTH = 1200, HEIGHT = 520, PIXEL = 8;
const BACKGROUNDS = {
  prede_1: { name: "Eclipse violeta", type: "eclipse" },
  prede_2: { name: "Aurora eterna", type: "aurora" },
  prede_3: { name: "Jardín sakura", type: "sakura" },
  prede_4: { name: "Nebulosa", type: "nebula" },
  prede_5: { name: "Noche estrellada", type: "stars" }
};
function pixel(ctx,x,y,size,color) {
  ctx.fillStyle=color; ctx.fillRect(Math.round(x/PIXEL)*PIXEL,Math.round(y/PIXEL)*PIXEL,size,size);
}
function moon(ctx,x,y,scale,color) {
  const rows=["....1111","..111111",".1111111","11111111","11111111","1111111.",".11111..","..111..."], s=8*scale;
  rows.forEach((row,ry)=>[...row].forEach((v,rx)=>{if(v==="1"){ctx.fillStyle=color;ctx.fillRect(x+rx*s,y+ry*s,s,s);}}));
}
function drawBackground(ctx,id) {
  const type=(BACKGROUNDS[id]||BACKGROUNDS.prede_1).type;
  const palettes={eclipse:["#090817","#211536","#50316c"],aurora:["#071522","#123b50","#397b83"],sakura:["#160d25","#43213e","#8b466d"],nebula:["#0b0b24","#25205a","#613d83"],stars:["#070d20","#142448","#344a76"]};
  const c=palettes[type], g=ctx.createLinearGradient(0,0,WIDTH,318);
  g.addColorStop(0,c[0]);g.addColorStop(.55,c[1]);g.addColorStop(1,c[2]);ctx.fillStyle=g;ctx.fillRect(0,0,WIDTH,318);
  const glows={eclipse:"rgba(196,155,255,.30)",aurora:"rgba(107,235,216,.27)",sakura:"rgba(255,157,205,.25)",nebula:"rgba(153,139,255,.30)",stars:"rgba(130,177,255,.24)"};
  const glow=ctx.createRadialGradient(930,105,8,930,105,430);glow.addColorStop(0,glows[type]);glow.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=glow;ctx.fillRect(480,0,720,318);
  [[58,112,4],[310,65,3],[420,260,3],[690,48,4],[810,220,3],[1030,160,4],[1120,245,3],[570,180,2],[940,275,2],[180,280,2],[745,115,2],[1090,45,2],[520,92,2],[875,62,2],[250,190,2]].forEach(s=>pixel(ctx,s[0],s[1],s[2]*2,"rgba(245,235,255,.75)"));
  if(type==="eclipse"){moon(ctx,930,58,5,"#eadcff");ctx.fillStyle="rgba(14,9,27,.35)";ctx.beginPath();ctx.arc(1008,105,78,0,Math.PI*2);ctx.fill();}
  if(type==="aurora"){for(let i=0;i<5;i++){ctx.fillStyle="rgba(119,244,221,"+(.08+i*.025)+")";ctx.beginPath();ctx.moveTo(660+i*48,0);ctx.lineTo(760+i*48,0);ctx.lineTo(620+i*55,318);ctx.lineTo(540+i*55,318);ctx.closePath();ctx.fill();}moon(ctx,970,66,4,"#d8fff5");}
  if(type==="sakura"){moon(ctx,950,56,4,"#ffe0ef");[[840,210],[900,245],[1030,220],[1080,120],[780,100],[990,275]].forEach(p=>{ctx.fillStyle="#ffb7d7";ctx.fillRect(p[0],p[1],12,8);ctx.fillRect(p[0]+4,p[1]-4,8,8);});}
  if(type==="nebula"){for(let i=0;i<7;i++){ctx.fillStyle="rgba(198,154,255,"+(.035+i*.012)+")";ctx.beginPath();ctx.ellipse(900,150,260-i*20,75+i*8,-.25,0,Math.PI*2);ctx.fill();}moon(ctx,1020,58,3,"#e8dfff");}
  if(type==="stars"){moon(ctx,950,60,4,"#d9e7ff");ctx.strokeStyle="rgba(191,213,255,.45)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(760,235);ctx.lineTo(820,185);ctx.lineTo(875,220);ctx.lineTo(940,150);ctx.stroke();}
}
function drawStat(ctx,x,label,value,width){ctx.fillStyle="#a995c9";ctx.font="600 15px monospace";ctx.fillText(label.toUpperCase(),x,393);ctx.fillStyle="#f5efff";ctx.font="bold 35px monospace";const t=String(value);ctx.fillText(t.length>12?t.slice(0,11)+"…":t,x,444);ctx.fillStyle="#b99ae8";ctx.fillRect(x,466,24,4);ctx.fillStyle="rgba(185,154,232,.25)";ctx.fillRect(x+28,466,Math.max(20,width-58),4);}
async function createProfileCard(user,stats,rank,options={}){
  const canvas=createCanvas(WIDTH,HEIGHT),ctx=canvas.getContext("2d"),backgroundPath=options.backgroundPath;
  if(backgroundPath&&fs.existsSync(backgroundPath)){const bg=await loadImage(backgroundPath),scale=Math.max(1000/bg.width,300/bg.height);ctx.drawImage(bg,0,0,bg.width*scale,bg.height*scale);ctx.fillStyle="rgba(10,8,22,.66)";ctx.fillRect(0,0,WIDTH,318);}
  else drawBackground(ctx,options.backgroundId||"prede_1");
  ctx.strokeStyle="rgba(224,204,255,.42)";ctx.lineWidth=2;ctx.strokeRect(18,18,1164,484);ctx.fillStyle="#b99ae8";ctx.fillRect(18,18,42,4);ctx.fillRect(18,18,4,42);ctx.fillRect(1140,498,42,4);ctx.fillRect(1178,460,4,42);
  ctx.fillStyle="#d9c4fa";ctx.font="bold 17px monospace";ctx.fillText("ASTRA  /  MEMBER PROFILE",58,62);
  try{const avatar=await loadImage(user.displayAvatarURL({extension:"png",size:256}));ctx.save();ctx.beginPath();ctx.arc(145,188,69,0,Math.PI*2);ctx.clip();ctx.drawImage(avatar,76,119,138,138);ctx.restore();ctx.strokeStyle="#d9c4fa";ctx.lineWidth=3;ctx.beginPath();ctx.arc(145,188,74,0,Math.PI*2);ctx.stroke();ctx.fillStyle="#c7a8f2";ctx.fillRect(65,112,16,5);ctx.fillRect(65,112,5,16);ctx.fillRect(204,254,16,5);ctx.fillRect(215,243,5,16);}catch(e){console.error("No se pudo cargar el avatar:",e.message);ctx.fillStyle="#6d568d";ctx.beginPath();ctx.arc(145,188,69,0,Math.PI*2);ctx.fill();}
  const name=user.globalName||user.username;ctx.fillStyle="#fff";ctx.font="bold 39px monospace";ctx.fillText(name.length>23?name.slice(0,21)+"…":name,250,166);ctx.fillStyle="#c7b8dc";ctx.font="19px monospace";ctx.fillText("@"+user.username,252,202);
  ctx.fillStyle="rgba(190,155,239,.15)";ctx.fillRect(250,224,250,38);ctx.fillStyle="#d8c0fa";ctx.font="bold 14px monospace";ctx.fillText(rank?"✦ MEMBER  #"+rank:"✦ MEMBER OF ASTRA",266,248);ctx.fillStyle="rgba(238,228,255,.76)";ctx.font="16px monospace";ctx.fillText("TU LUGAR EN LA COMUNIDAD. TU HISTORIA EN ASTRA.",58,292);
  ctx.fillStyle="rgba(8,7,17,.96)";ctx.fillRect(20,318,1160,182);ctx.fillStyle="rgba(213,188,255,.75)";ctx.fillRect(20,316,1160,2);ctx.fillStyle="#c6a5f4";ctx.fillRect(58,314,52,6);ctx.fillRect(1090,314,52,6);ctx.fillStyle="#bba4d9";ctx.font="bold 13px monospace";ctx.fillText("ESTADÍSTICAS",58,354);ctx.fillStyle="rgba(201,179,232,.22)";ctx.fillRect(58,365,1084,1);
  [["REPUTACIÓN TOTAL",stats.reputation],["RECONOCIMIENTOS",stats.social_rep],["ACTIVIDAD",stats.activity_rep],["POSICIÓN",rank?"#"+rank:"—"]].forEach((v,i)=>drawStat(ctx,[62,342,622,902][i],v[0],v[1],236));ctx.fillStyle="rgba(201,179,232,.25)";[322,602,882].forEach(x=>ctx.fillRect(x,389,1,82));
  return canvas.toBuffer("image/png");
}
module.exports={createProfileCard,BACKGROUNDS};
