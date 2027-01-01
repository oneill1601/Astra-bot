const fs = require("node:fs");
const path = require("node:path");
const { createCanvas, loadImage } = require("@napi-rs/canvas");

const WIDTH = 1200, HEIGHT = 520, PIXEL = 8;
const BACKGROUND_SHEET = path.join(__dirname, "../../assets/profile-backgrounds/astra-backgrounds.png");
const BACKGROUND_TILE_WIDTH = 600, BACKGROUND_TILE_HEIGHT = 159;
const BACKGROUNDS = {
  prede_1: { name: "Santuario lunar", type: "sakura" },
  prede_2: { name: "Neo Tokyo", type: "city" },
  prede_3: { name: "Reino perdido", type: "castle" },
  prede_4: { name: "Dimensión astral", type: "islands" },
  prede_5: { name: "Bosque prohibido", type: "forest" },
  prede_6: { name: "Refugio", type: "room" }
};

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x / PIXEL) * PIXEL, Math.round(y / PIXEL) * PIXEL, w, h);
}
function gradient(ctx, a, b, c) {
  const g = ctx.createLinearGradient(0, 0, 0, 318);
  g.addColorStop(0, a); g.addColorStop(.62, b); g.addColorStop(1, c);
  ctx.fillStyle = g; ctx.fillRect(0, 0, WIDTH, 318);
}
function star(ctx, x, y, s, color) {
  rect(ctx, x, y, s, s, color);
  rect(ctx, x - s, y + s / 2, s * 3, s / 2, color);
  rect(ctx, x + s / 2, y - s, s / 2, s * 3, color);
}
function moon(ctx, x, y, r, color, cut) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  if (cut) { ctx.fillStyle = cut; ctx.beginPath(); ctx.arc(x + r * .42, y - r * .28, r * .86, 0, Math.PI * 2); ctx.fill(); }
}
function cloud(ctx, x, y, color, scale = 1) {
  rect(ctx, x, y, 100 * scale, 24 * scale, color);
  rect(ctx, x + 18 * scale, y - 18 * scale, 42 * scale, 24 * scale, color);
  rect(ctx, x + 52 * scale, y - 10 * scale, 35 * scale, 18 * scale, color);
}
function mountain(ctx, x, base, w, h, color) {
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x, base); ctx.lineTo(x + w / 2, base - h); ctx.lineTo(x + w, base); ctx.closePath(); ctx.fill();
}
function drawSakura(ctx) {
  gradient(ctx, "#100d27", "#382044", "#a34e77");
  moon(ctx, 925, 105, 67, "#f8dce9", "#9a527b");
  for (let i = 0; i < 45; i++) star(ctx, (i * 173 + 37) % 1180, 25 + (i * 47) % 150, 3 + (i % 3), "#f7cde1");
  mountain(ctx, 540, 300, 430, 190, "#261a3b"); mountain(ctx, 790, 300, 500, 150, "#1c1733");
  rect(ctx, 0, 278, 1200, 40, "#21162f");
  // Shrine silhouette
  rect(ctx, 760, 196, 190, 105, "#171327"); rect(ctx, 740, 190, 230, 12, "#d18aa9");
  rect(ctx, 780, 174, 150, 16, "#24162f"); rect(ctx, 820, 145, 72, 45, "#21152f");
  rect(ctx, 804, 137, 104, 10, "#e7a8c1"); rect(ctx, 846, 112, 7, 28, "#f4c9dc");
  // Water and bridge
  rect(ctx, 0, 300, 1200, 18, "#342344"); rect(ctx, 0, 310, 1200, 8, "#6f4268");
  rect(ctx, 90, 284, 230, 12, "#d58eae"); rect(ctx, 120, 270, 12, 25, "#d58eae");
  // Blossoming branches
  rect(ctx, 70, 0, 26, 165, "#21162d"); rect(ctx, 70, 55, 190, 18, "#21162d"); rect(ctx, 200, 52, 18, 80, "#21162d");
  [[62,25],[112,38],[165,45],[210,65],[195,105],[85,100],[235,20],[285,75],[1040,30],[1090,55]].forEach(([x,y]) => { rect(ctx,x,y,28,18,"#f3a9ca"); rect(ctx,x+8,y-10,20,15,"#ffd5e5"); rect(ctx,x+20,y+12,12,10,"#bd6f9b"); });
  for(let i=0;i<18;i++) rect(ctx,(i*83+40)%1180,245+(i%4)*13,7,5,"#f5b7d0");
}
function drawCity(ctx) {
  gradient(ctx, "#080d25", "#17244b", "#43245d");
  moon(ctx, 990, 78, 43, "#c9eaff", "#26345a");
  for(let i=0;i<55;i++) star(ctx,(i*137+17)%1180,18+(i*31)%125,2+(i%3),"#b6d9ff");
  // skyline layers
  const buildings=[[0,170,110],[95,125,105],[190,190,90],[270,105,125],[380,150,90],[470,90,140],[590,155,100],[680,112,120],[790,175,90],[875,120,120],[985,150,95],[1070,95,130]];
  buildings.forEach(([x,y,w],i)=>{rect(ctx,x,y,w,318-y,i%2?"#111a3a":"#0d1632"); for(let yy=y+18;yy<300;yy+=24) for(let xx=x+12;xx<x+w-8;xx+=22) rect(ctx,xx,yy,8,10,(xx+yy)%3?"#48d5e8":"#d76acb");});
  // towers and neon signage
  rect(ctx, 510, 48, 115, 270, "#10172f"); rect(ctx, 492, 44, 150, 12, "#f05ecb"); rect(ctx, 548, 20, 40, 24, "#111b39");
  rect(ctx, 525, 105, 85, 48, "#4b2a70"); rect(ctx, 533, 113, 69, 32, "#5be5ee"); rect(ctx, 541, 120, 53, 18, "#172b55");
  rect(ctx, 55, 208, 145, 8, "#5ce7ed"); rect(ctx, 70, 220, 112, 28, "#15244c");
  rect(ctx, 890, 195, 155, 8, "#ee69d0"); rect(ctx, 910, 207, 120, 34, "#192344");
  // wet street reflections
  rect(ctx,0,300,1200,18,"#080d20");
  for(let i=0;i<22;i++){const x=(i*59+20)%1180;rect(ctx,x,304,18+(i%4)*9,4,i%2?"#38bfd0":"#c14d9e");}
  rect(ctx,0,315,1200,3,"#27365e");
}
function drawCastle(ctx) {
  gradient(ctx, "#18243a", "#53617a", "#c27c62");
  ctx.fillStyle="rgba(255,203,145,.75)";ctx.beginPath();ctx.arc(930,92,54,0,Math.PI*2);ctx.fill();
  cloud(ctx,120,80,"#77869a",1.1);cloud(ctx,390,125,"#64758b",.8);
  mountain(ctx,0,300,420,180,"#26394b");mountain(ctx,270,300,470,220,"#34475a");mountain(ctx,760,300,440,190,"#26394b");
  // castle keep
  rect(ctx,760,115,260,190,"#283247"); rect(ctx,720,175,75,130,"#30394d");rect(ctx,985,165,75,140,"#30394d");
  rect(ctx,735,155,45,20,"#d5a17b");rect(ctx,1000,145,45,20,"#d5a17b");
  rect(ctx,810,75,155,230,"#354052");rect(ctx,800,65,175,16,"#d8a17c");
  rect(ctx,830,35,115,30,"#354052");rect(ctx,845,18,85,18,"#d8a17c");
  // battlements
  for(let x=760;x<1020;x+=42) rect(ctx,x,105,20,18,"#354052");
  // windows and gate
  for(const x of [785,845,905,965]){rect(ctx,x,190,18,34,"#f5bd82");rect(ctx,x+4,194,10,26,"#1a263c");}
  rect(ctx,855,245,68,60,"#151d30");rect(ctx,880,264,18,41,"#d59a6d");
  // foreground hills, road and flags
  rect(ctx,0,300,1200,18,"#1b2b39");rect(ctx,0,310,1200,8,"#7b554b");
  mountain(ctx,0,318,380,65,"#182d37");mountain(ctx,890,318,420,75,"#182d37");
  rect(ctx,880,12,5,50,"#202a3b");rect(ctx,885,14,42,20,"#c75b55");
}
function drawIslands(ctx) {
  gradient(ctx, "#090b2a", "#20235a", "#563c80");
  for(let i=0;i<80;i++) star(ctx,(i*97+23)%1190,12+(i*43)%220,2+(i%4),"#d6d5ff");
  // nebula clouds
  for(let i=0;i<7;i++){ctx.fillStyle="rgba(161,119,255,.09)";ctx.beginPath();ctx.ellipse(720+i*35,130,260-i*16,48+i*5,-.25,0,Math.PI*2);ctx.fill();}
  moon(ctx,310,92,54,"#e7dcff","#7864a7");
  // floating land masses
  function island(x,y,w){ctx.fillStyle="#4a477e";ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w*.72,y+42);ctx.lineTo(x+w*.42,y+68);ctx.lineTo(x+w*.18,y+38);ctx.closePath();ctx.fill();rect(ctx,x+12,y,w-24,10,"#9b91d2");rect(ctx,x+w*.35,y+62,18,24,"#363363");}
  island(90,205,260);island(475,145,330);island(850,215,250);
  // waterfalls and crystals
  rect(ctx,170,245,12,55,"#55d7db");rect(ctx,195,245,8,40,"#7b91ee");
  rect(ctx,610,195,14,65,"#69dce5");rect(ctx,638,195,8,48,"#9d8bfa");
  [[160,170],[690,95],[1000,175],[540,100],[880,100]].forEach(([x,y])=>{ctx.fillStyle="#a8e8ff";ctx.beginPath();ctx.moveTo(x,y-22);ctx.lineTo(x+13,y);ctx.lineTo(x,y+24);ctx.lineTo(x-13,y);ctx.closePath();ctx.fill();});
  // distant arches
  ctx.strokeStyle="rgba(203,190,255,.45)";ctx.lineWidth=8;ctx.beginPath();ctx.arc(1000,120,58,Math.PI,Math.PI*2);ctx.stroke();
}
function drawForest(ctx) {
  gradient(ctx, "#071b20", "#123b3a", "#28544b");
  moon(ctx,900,85,49,"#d6e7c8","#557b68");
  for(let i=0;i<35;i++)star(ctx,(i*149+30)%1180,18+(i*37)%160,3,"#b6e4b7");
  // distant fog bands
  for(let i=0;i<4;i++){ctx.fillStyle="rgba(160,220,190,.08)";ctx.fillRect(0,185+i*28,1200,14);}
  mountain(ctx,200,300,420,150,"#183a38");mountain(ctx,670,300,480,180,"#102d2e");
  // giant trees
  function tree(x,y,h,w){rect(ctx,x,y-h,w,h+40,"#101f25");rect(ctx,x-w*.8,y-h+45,w*2.6,38,"#17352f");rect(ctx,x-w*1.2,y-h+80,w*3,34,"#1c4438");rect(ctx,x-w*.5,y-h+10,w*2,35,"#1a3c34");}
  tree(75,318,270,48);tree(1080,318,290,55);tree(270,318,190,35);tree(900,318,205,38);
  // mushrooms and fireflies
  [[180,275],[230,290],[980,278],[1040,300],[360,295],[820,288]].forEach(([x,y],i)=>{rect(ctx,x,y,9,22,"#d0c4a0");rect(ctx,x-8,y-7,27,10,i%2?"#d77a75":"#b7c98a");});
  for(let i=0;i<18;i++){const x=(i*71+40)%1180,y=170+(i*29)%125;star(ctx,x,y,3,"#baf5a8");}
  // path into woods
  ctx.fillStyle="#8c9670";ctx.beginPath();ctx.moveTo(480,318);ctx.lineTo(570,235);ctx.lineTo(650,235);ctx.lineTo(760,318);ctx.closePath();ctx.fill();
  rect(ctx,0,306,1200,12,"#0b2427");
}
function drawRoom(ctx) {
  gradient(ctx, "#101b30", "#29354d", "#4b5263");
  // rain outside window
  rect(ctx,700,35,390,230,"#101e38");rect(ctx,716,51,358,198,"#263e5a");
  for(let i=0;i<36;i++){const x=725+(i*47)%340,y=55+(i*31)%180;rect(ctx,x,y,2,15,"#91b8d0");}
  // distant city lights
  for(let i=0;i<16;i++)rect(ctx,720+i*22,180+(i%4)*12,9,8,i%2?"#f0c78c":"#91b8d0");
  rect(ctx,880,51,8,198,"#17253b");rect(ctx,716,145,358,8,"#17253b");
  // room wall and floor
  rect(ctx,0,270,1200,48,"#293044");rect(ctx,0,310,1200,8,"#161e30");
  // warm desk lamp
  rect(ctx,210,190,165,12,"#503d3a");rect(ctx,282,145,14,45,"#d2a66e");rect(ctx,245,135,90,12,"#e4bd83");rect(ctx,260,118,60,18,"#f1d49a");
  ctx.fillStyle="rgba(255,204,125,.12)";ctx.beginPath();ctx.moveTo(260,136);ctx.lineTo(190,270);ctx.lineTo(400,270);ctx.closePath();ctx.fill();
  // bookshelf and books
  rect(ctx,55,65,160,205,"#171f32");rect(ctx,45,65,180,12,"#765b53");rect(ctx,45,155,180,10,"#765b53");rect(ctx,45,245,180,10,"#765b53");
  ["#b76c65","#7e9aab","#c6a56c","#8875a8","#6e9a83"].forEach((c,i)=>rect(ctx,65+i*27,91+(i%2)*5,18,58,c));
  ["#7189a5","#c17a70","#d4b47d","#6e9c8b"].forEach((c,i)=>rect(ctx,70+i*35,175,24,65,c));
  // couch, pillow, mug
  rect(ctx,440,220,230,72,"#5a5261");rect(ctx,420,245,270,48,"#403e50");rect(ctx,465,200,180,28,"#796577");rect(ctx,485,210,48,28,"#c48d9b");
  rect(ctx,600,190,30,25,"#e0c49a");rect(ctx,605,185,20,8,"#f1dfb8");
  // warm string lights
  for(let i=0;i<8;i++){const x=270+i*52;rect(ctx,x,35+(i%2)*12,5,5,"#f4d18d");}
}
function pixelCluster(ctx, x, y, pattern, palette, scale = 8) {
  pattern.forEach((row, ry) => [...row].forEach((cell, rx) => {
    if (cell !== ".") rect(ctx, x + rx * scale, y + ry * scale, scale, scale, palette[Number(cell)] || cell);
  }));
}
function addPixelDetail(ctx, type) {
  // Layered pixel clusters, highlights and small environmental props.
  if (type === "sakura") {
    // Roof tiles, lanterns, stepping stones and blossom highlights.
    for (let x = 752; x < 958; x += 24) {
      rect(ctx, x, 190, 16, 5, "#f0b8d0"); rect(ctx, x + 5, 198, 10, 4, "#8c5478");
    }
    [[778,220],[920,220],[778,258],[920,258]].forEach(([x,y]) => {
      rect(ctx,x,y,12,24,"#6e365d"); rect(ctx,x-4,y,20,5,"#f6b8d0"); rect(ctx,x+3,y+7,6,9,"#ffd9a6");
    });
    for(let i=0;i<34;i++){const x=(i*71+24)%1180,y=80+(i*53)%205;rect(ctx,x,y,8,8,"#ffd5e5");rect(ctx,x+8,y+4,8,5,"#e98eb8");}
    for(let i=0;i<12;i++){const x=360+i*39;rect(ctx,x,300+(i%3)*5,20,3,"#b77da6");}
    rect(ctx,0,317,1200,1,"#d68eb0");
  }
  if (type === "city") {
    // Window grids, rooftop antennas, signs and puddle reflections.
    for(let x=8;x<1180;x+=46){const h=145+(x%5)*18;rect(ctx,x,318-h,3,14,"#34476c");rect(ctx,x-5,318-h,13,3,"#6be4ed");}
    for(let x=25;x<1170;x+=37) for(let y=145+(x%4)*12;y<295;y+=31) {
      rect(ctx,x,y,8,12,(x+y)%3?"#55dce8":"#f47acb");rect(ctx,x+2,y+2,4,8,"#d8faff");
    }
    [[110,160],[340,100],[720,135],[1060,145]].forEach(([x,y])=>{rect(ctx,x,y,5,30,"#6c7eaa");rect(ctx,x-8,y+25,21,5,"#ff75d1");});
    for(let i=0;i<30;i++){const x=(i*43+15)%1180;rect(ctx,x,306+(i%3)*4,12+(i%4)*8,2,i%2?"#58dce8":"#e96ac5");}
    rect(ctx,0,298,1200,3,"#536b91");
  }
  if (type === "castle") {
    // Stone masonry, crenellations, ivy, banners and torchlight.
    for(let y=125;y<300;y+=22) for(let x=770+(y%2)*12;x<1010;x+=38) {
      rect(ctx,x,y,28,3,"#566176");rect(ctx,x+4,y+4,8,2,"#1d293b");
    }
    for(let x=752;x<1030;x+=34){rect(ctx,x,104,18,12,"#48546a");rect(ctx,x+4,107,10,3,"#738096");}
    [[748,190],[1020,183]].forEach(([x,y])=>{rect(ctx,x,y,6,36,"#5c453e");rect(ctx,x-5,y-8,16,10,"#ffbd70");rect(ctx,x-2,y-5,10,5,"#fff0ad");});
    for(let i=0;i<20;i++){const x=(i*59+12)%1180,y=278+(i%4)*8;rect(ctx,x,y,18,4,"#344c45");rect(ctx,x+6,y-5,6,7,"#56705a");}
    rect(ctx,0,316,1200,2,"#d49a77");
  }
  if (type === "islands") {
    // Rune marks, crystal facets, drifting particles and waterfall foam.
    for(let i=0;i<22;i++){const x=(i*53+60)%1160,y=40+(i*37)%240;rect(ctx,x,y,4,4,"#fff0ff");rect(ctx,x+8,y+5,3,3,"#8deaff");}
    [[160,205],[545,145],[920,215]].forEach(([x,y])=>{
      for(let i=0;i<5;i++){rect(ctx,x+i*34,y+13,22,3,"#b5a8f4");rect(ctx,x+8+i*34,y+20,12,3,"#35376c");}
    });
    for(let x=164;x<190;x+=8) for(let y=250;y<302;y+=16) rect(ctx,x,y,4,8,"#b5faff");
    for(let x=604;x<634;x+=8) for(let y=200;y<270;y+=16) rect(ctx,x,y,4,8,"#b5faff");
    for(let i=0;i<12;i++){const x=400+i*24;rect(ctx,x,290+(i%3)*5,9,3,"#a58ce9");}
  }
  if (type === "forest") {
    // Bark grooves, layered leaf pixels, glowing spores and path stones.
    [[40,85],[1050,65],[250,135],[880,125]].forEach(([x,y])=>{
      for(let i=0;i<8;i++){rect(ctx,x+(i%3)*9,y+i*18,4,13,"#315044");rect(ctx,x+20+(i%2)*7,y+i*16,3,10,"#42664b");}
    });
    for(let i=0;i<50;i++){const x=(i*47+13)%1180,y=25+(i*61)%240;rect(ctx,x,y,8,5,i%2?"#477d58":"#6a9864");rect(ctx,x+4,y-4,8,5,"#8ab77a");}
    for(let i=0;i<14;i++){const x=520+i*12,y=260+(i%4)*9;rect(ctx,x,y,9,4,"#b9a985");}
    [[310,275],[865,265],[100,245],[1120,230]].forEach(([x,y])=>{rect(ctx,x,y,4,4,"#e5f7a9");rect(ctx,x-4,y+4,12,3,"rgba(180,255,160,.5)");});
    rect(ctx,0,316,1200,2,"#52785c");
  }
  if (type === "room") {
    // Window frame highlights, books, desk clutter, rug and cozy pixel lights.
    for(let i=0;i<18;i++){const x=730+(i*19)%330,y=65+(i*23)%170;rect(ctx,x,y,3,10,"#b6d9e9");}
    for(let i=0;i<9;i++){const x=62+i*16;rect(ctx,x,135,10,4,"#d5b887");rect(ctx,x+2,142,6,8,"#40344a");}
    rect(ctx,250,187,90,4,"#f8dba0");rect(ctx,288,157,5,28,"#f3c77e");
    rect(ctx,380,210,38,5,"#b78d78");rect(ctx,390,202,22,8,"#e6c8a0");
    rect(ctx,470,290,180,8,"#8b7180");rect(ctx,455,298,210,10,"#3a3548");
    for(let i=0;i<10;i++){const x=280+i*47;rect(ctx,x,34+(i%2)*9,8,8,"#ffe2a1");rect(ctx,x+2,42+(i%2)*9,4,5,"#d59d63");}
    rect(ctx,0,316,1200,2,"#a18b83");
  }
}
function drawBackground(ctx, id) {
  const type = (BACKGROUNDS[id] || BACKGROUNDS.prede_1).type;
  const scenes = { sakura: drawSakura, city: drawCity, castle: drawCastle, islands: drawIslands, forest: drawForest, room: drawRoom };
  scenes[type](ctx);
  addPixelDetail(ctx, type);
  // Subtle dark veil keeps the profile text readable without flattening the scene.
  const shade = ctx.createLinearGradient(0, 0, 0, 318);
  shade.addColorStop(0, "rgba(5,7,18,.08)"); shade.addColorStop(1, "rgba(5,7,18,.28)");
  ctx.fillStyle = shade; ctx.fillRect(0, 0, WIDTH, 318);
}
function drawStat(ctx, x, label, value, width) {
  ctx.fillStyle="#a995c9";ctx.font="600 15px monospace";ctx.fillText(label.toUpperCase(),x,393);
  ctx.fillStyle="#f5efff";ctx.font="bold 35px monospace";const t=String(value);
  ctx.fillText(t.length>12?t.slice(0,11)+"…":t,x,444);
  ctx.fillStyle="#b99ae8";ctx.fillRect(x,466,24,4);ctx.fillStyle="rgba(185,154,232,.25)";ctx.fillRect(x+28,466,Math.max(20,width-58),4);
}
async function createProfileCard(user, stats, rank, options = {}) {
  const canvas=createCanvas(WIDTH,HEIGHT),ctx=canvas.getContext("2d"),backgroundPath=options.backgroundPath;
  const backgroundId=options.backgroundId||"prede_1";
  if(backgroundPath&&fs.existsSync(backgroundPath)){
    const bg=await loadImage(backgroundPath),scale=Math.max(1000/bg.width,300/bg.height);
    ctx.drawImage(bg,0,0,bg.width*scale,bg.height*scale);
    ctx.fillStyle="rgba(10,8,22,.56)";ctx.fillRect(0,0,WIDTH,318);
  } else if(fs.existsSync(BACKGROUND_SHEET)&&BACKGROUNDS[backgroundId]){
    const bg=await loadImage(BACKGROUND_SHEET);
    const index=Object.keys(BACKGROUNDS).indexOf(backgroundId);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(bg,(index%3)*BACKGROUND_TILE_WIDTH,Math.floor(index/3)*BACKGROUND_TILE_HEIGHT,BACKGROUND_TILE_WIDTH,BACKGROUND_TILE_HEIGHT,0,0,WIDTH,318);
    ctx.fillStyle="rgba(7,8,20,.28)";ctx.fillRect(0,0,WIDTH,318);
  } else drawBackground(ctx,backgroundId);
  ctx.strokeStyle="rgba(224,204,255,.42)";ctx.lineWidth=2;ctx.strokeRect(18,18,1164,484);
  ctx.fillStyle="#b99ae8";ctx.fillRect(18,18,42,4);ctx.fillRect(18,18,4,42);ctx.fillRect(1140,498,42,4);ctx.fillRect(1178,460,4,42);
  ctx.fillStyle="#d9c4fa";ctx.font="bold 17px monospace";ctx.fillText("ASTRA  /  MEMBER PROFILE",58,62);
  try{
    const avatar=await loadImage(user.displayAvatarURL({extension:"png",size:256}));
    ctx.save();ctx.beginPath();ctx.arc(145,188,69,0,Math.PI*2);ctx.clip();ctx.drawImage(avatar,76,119,138,138);ctx.restore();
    ctx.strokeStyle="#d9c4fa";ctx.lineWidth=3;ctx.beginPath();ctx.arc(145,188,74,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle="#c7a8f2";ctx.fillRect(65,112,16,5);ctx.fillRect(65,112,5,16);ctx.fillRect(204,254,16,5);ctx.fillRect(215,243,5,16);
  }catch(e){console.error("No se pudo cargar el avatar:",e.message);ctx.fillStyle="#6d568d";ctx.beginPath();ctx.arc(145,188,69,0,Math.PI*2);ctx.fill();}
  const name=user.globalName||user.username;ctx.fillStyle="#fff";ctx.font="bold 39px monospace";ctx.fillText(name.length>23?name.slice(0,21)+"…":name,250,166);
  ctx.fillStyle="#c7b8dc";ctx.font="19px monospace";ctx.fillText("@"+user.username,252,202);
  ctx.fillStyle="rgba(190,155,239,.15)";ctx.fillRect(250,224,250,38);ctx.fillStyle="#d8c0fa";ctx.font="bold 14px monospace";
  ctx.fillText(rank?"✦ MEMBER  #"+rank:"✦ MEMBER OF ASTRA",266,248);
  ctx.fillStyle="rgba(238,228,255,.76)";ctx.font="16px monospace";ctx.fillText("TU LUGAR EN LA COMUNIDAD. TU HISTORIA EN ASTRA.",58,292);
  ctx.fillStyle="rgba(8,7,17,.96)";ctx.fillRect(20,318,1160,182);ctx.fillStyle="rgba(213,188,255,.75)";ctx.fillRect(20,316,1160,2);
  ctx.fillStyle="#c6a5f4";ctx.fillRect(58,314,52,6);ctx.fillRect(1090,314,52,6);ctx.fillStyle="#bba4d9";
  ctx.font="bold 13px monospace";ctx.fillText("ESTADÍSTICAS",58,354);ctx.fillStyle="rgba(201,179,232,.22)";ctx.fillRect(58,365,1084,1);
  [["REPUTACIÓN TOTAL",stats.reputation],["RECONOCIMIENTOS",stats.social_rep],["ACTIVIDAD",stats.activity_rep],["POSICIÓN",rank?"#"+rank:"—"]].forEach((v,i)=>drawStat(ctx,[62,342,622,902][i],v[0],v[1],236));
  ctx.fillStyle="rgba(201,179,232,.25)";[322,602,882].forEach(x=>ctx.fillRect(x,389,1,82));
  return canvas.toBuffer("image/png");
}
module.exports={createProfileCard,BACKGROUNDS};
