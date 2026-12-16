// Scene 3, "Willow Creek Station": a country platform at dusk, last train in.
// `alt` flips exactly the eight details listed in scenes.js for this level.
import {
  disc, ellipse, fillRR, glow, line, mulberry, poly, rr, skyGradient, star, starField,
} from './paint-helpers.js';

function hillsAndPoles(ctx) {
  poly(ctx, [[0, 300], [90, 208], [190, 262], [300, 196], [420, 258], [520, 214], [584, 252], [584, 340], [0, 340]], '#5a4468');
  poly(ctx, [[0, 330], [130, 262], [270, 312], [410, 268], [584, 318], [584, 380], [0, 380]], '#46355a');
  // telegraph poles marching away to the right
  ctx.strokeStyle = '#2c2138';
  for (const [x, h] of [[300, 96], [386, 78], [458, 62], [518, 50]]) {
    line(ctx, x, 330, x, 330 - h, '#2c2138', 5);
    line(ctx, x - 20, 330 - h + 12, x + 20, 330 - h + 12, '#2c2138', 4);
  }
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(30,20,44,0.75)';
  ctx.beginPath();
  ctx.moveTo(280, 246); ctx.quadraticCurveTo(340, 268, 406, 264);
  ctx.quadraticCurveTo(452, 282, 478, 292);
  ctx.stroke();
  // swallows heading home
  ctx.strokeStyle = 'rgba(40,26,54,0.85)';
  ctx.lineWidth = 2.6;
  for (const [x, y] of [[356, 92], [404, 70], [448, 104]]) {
    ctx.beginPath();
    ctx.arc(x - 9, y, 9, Math.PI * 1.12, Math.PI * 1.88);
    ctx.arc(x + 9, y, 9, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }
}

function clockTower(ctx, alt) {
  fillRR(ctx, 88, 86, 76, 150, 5, '#8a5f4a');
  fillRR(ctx, 88, 86, 76, 150, 5, 'rgba(255,190,130,0.12)');
  poly(ctx, [[78, 90], [126, 40], [174, 90]], '#4a3550');
  line(ctx, 126, 40, 126, 24, '#4a3550', 4);
  disc(ctx, 126, 20, 5, '#e8b64c');
  // brick courses
  ctx.strokeStyle = 'rgba(70,40,30,0.35)';
  ctx.lineWidth = 2;
  for (let y = 150; y < 232; y += 16) line(ctx, 92, y, 160, y, 'rgba(70,40,30,0.35)', 2);
  // the clock face; the hands disagree between the twins
  glow(ctx, 126, 108, 46, 'rgba(255,220,160,0.35)');
  disc(ctx, 126, 108, 31, '#3a2c3e');
  disc(ctx, 126, 108, 27, '#f6ecd4');
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    disc(ctx, 126 + Math.cos(a) * 22, 108 + Math.sin(a) * 22, i % 3 === 0 ? 2.6 : 1.5, '#5d4a3a');
  }
  const hourA = alt ? (9.33 / 12) * Math.PI * 2 - Math.PI / 2 : (6.08 / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = alt ? (20 / 60) * Math.PI * 2 - Math.PI / 2 : (5 / 60) * Math.PI * 2 - Math.PI / 2;
  line(ctx, 126, 108, 126 + Math.cos(hourA) * 14, 108 + Math.sin(hourA) * 14, '#3a2c3e', 4.4);
  line(ctx, 126, 108, 126 + Math.cos(minA) * 20, 108 + Math.sin(minA) * 20, '#3a2c3e', 3);
  disc(ctx, 126, 108, 3.4, '#a94e3a');
  // tower window below the clock
  fillRR(ctx, 112, 196, 28, 36, 12, '#ffd98f');
  line(ctx, 126, 196, 126, 232, '#8a5f4a', 3);
}

function poster(ctx, alt) {
  fillRR(ctx, 36, 264, 60, 76, 4, '#f2e6cc');
  ctx.strokeStyle = '#7a5c3e';
  ctx.lineWidth = 3;
  rr(ctx, 36, 264, 60, 76, 4);
  ctx.stroke();
  if (alt) {
    fillRR(ctx, 42, 270, 48, 52, 3, '#2c2a52');
    disc(ctx, 76, 286, 9, '#f6e7bd');
    disc(ctx, 81, 282, 8, '#2c2a52');
    star(ctx, 54, 284, 5, '#ffe9a8');
    star(ctx, 64, 302, 4, '#ffe9a8');
    star(ctx, 50, 310, 3.4, '#ffe9a8');
  } else {
    fillRR(ctx, 42, 270, 48, 52, 3, '#f6c97e');
    disc(ctx, 66, 290, 11, '#e86a3a');
    poly(ctx, [[42, 322], [58, 300], [72, 314], [82, 304], [90, 322]], '#7a8a5a');
  }
  line(ctx, 48, 330, 84, 330, '#7a5c3e', 3);
  line(ctx, 54, 336, 78, 336, '#a98a68', 2.4);
}

function stationBuilding(ctx, alt) {
  fillRR(ctx, 24, 226, 232, 176, 5, '#9a6a4e');
  const rand = mulberry(55);
  for (let i = 0; i < 40; i++) {
    fillRR(ctx, 30 + rand() * 218, 234 + rand() * 160, 16, 5, 2, 'rgba(90,52,36,0.30)');
  }
  poly(ctx, [[12, 232], [140, 188], [268, 232]], '#4a3550'); // main roof
  poly(ctx, [[12, 232], [140, 188], [268, 232], [252, 232], [140, 200], [28, 232]], 'rgba(255,180,120,0.16)');
  clockTower(ctx, alt);
  // canopy over the platform
  poly(ctx, [[16, 268], [286, 268], [306, 292], [16, 292]], '#5d6e7a');
  for (let i = 0; i < 9; i++) line(ctx, 30 + i * 32, 269, 38 + i * 32, 291, 'rgba(0,0,0,0.22)', 3);
  for (const x of [282]) line(ctx, x, 292, x, 402, '#3e4c56', 6);
  poster(ctx, alt);
  // door with warm glass and a hanging sign
  fillRR(ctx, 116, 306, 46, 96, 5, '#4a5d4e');
  fillRR(ctx, 124, 316, 30, 40, 4, '#ffd98f');
  line(ctx, 139, 316, 139, 356, '#4a5d4e', 3);
  disc(ctx, 154, 366, 3.4, '#e8b64c');
  fillRR(ctx, 104, 288, 70, 16, 4, '#3a2c3e');
  ctx.fillStyle = '#ffd98f';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WILLOW CREEK', 139, 300);
  // departure board
  fillRR(ctx, 182, 282, 66, 58, 4, '#2c3440');
  ctx.fillStyle = '#f2e6cc';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.fillText('DEPARTURES', 215, 296);
  for (let i = 0; i < 3; i++) {
    line(ctx, 190, 306 + i * 11, 226, 306 + i * 11, 'rgba(242,230,204,0.75)', 2.6);
    line(ctx, 232, 306 + i * 11, 242, 306 + i * 11, '#ffd98f', 2.6);
  }
  // windows
  for (const x of [182, 222]) {
    fillRR(ctx, x, 356, 30, 40, 4, '#ffd98f');
    line(ctx, x + 15, 356, x + 15, 396, '#9a6a4e', 3);
    line(ctx, x, 376, x + 30, 376, '#9a6a4e', 3);
  }
  // flower boxes under the canopy
  for (const x of [40, 196]) {
    fillRR(ctx, x, 392, 56, 12, 3, '#6e4a30');
    for (let i = 0; i < 6; i++) {
      disc(ctx, x + 7 + i * 9, 390, 5, ['#e86a7a', '#f2b84b', '#b58ad6'][i % 3]);
      disc(ctx, x + 11 + i * 9, 394, 4, '#4c7d52');
    }
  }
  // the stationmaster, lantern in hand
  fillRR(ctx, 258, 352, 26, 52, 10, '#31456e');
  disc(ctx, 271, 340, 12, '#d9a67c');
  fillRR(ctx, 257, 326, 28, 9, 4, '#22304e');
  fillRR(ctx, 262, 314, 18, 14, 4, '#31456e');
  line(ctx, 284, 366, 298, 384, '#31456e', 8);
  glow(ctx, 302, 394, 26, 'rgba(255,200,110,0.55)');
  fillRR(ctx, 295, 384, 14, 18, 3, '#3a2c3e');
  fillRR(ctx, 298, 388, 8, 10, 2, '#ffd98f');
}

function train(ctx, alt) {
  // smoke drifting from the chimney at the right edge
  const rand = mulberry(3);
  for (let i = 0; i < 7; i++) {
    const x = 556 - i * 26;
    const y = 128 - i * 13;
    ctx.globalAlpha = 0.5 - i * 0.055;
    disc(ctx, x + rand() * 8, y, 13 + i * 4.4, '#e8dddc');
  }
  ctx.globalAlpha = 1;
  // carriage body
  fillRR(ctx, 348, 222, 236, 150, 12, '#6e3a4a');
  fillRR(ctx, 348, 222, 236, 26, 12, '#7d4658');
  poly(ctx, [[340, 226], [366, 198], [566, 198], [584, 226]], '#3e3444'); // roof
  fillRR(ctx, 348, 330, 236, 14, 4, '#e8b64c'); // gold waistline
  fillRR(ctx, 348, 356, 236, 18, 4, '#4a2c38');
  // windows; one of them loses its passenger in the twin
  for (let i = 0; i < 4; i++) {
    const x = 366 + i * 54;
    fillRR(ctx, x, 240, 40, 52, 8, '#ffd98f');
    fillRR(ctx, x, 240, 40, 12, 6, 'rgba(160,90,60,0.55)'); // blind
    line(ctx, x + 20, 240, x + 20, 292, '#6e3a4a', 3);
    if (i === 1 && !alt) {
      disc(ctx, x + 20, 270, 13, '#33202e'); // passenger silhouette
      ctx.fillStyle = '#33202e';
      ctx.beginPath();
      ctx.ellipse(x + 20, 294, 18, 14, 0, Math.PI, 0);
      ctx.fill();
      fillRR(ctx, x + 3, 254, 34, 8, 3, '#33202e'); // hat brim
      fillRR(ctx, x + 11, 242, 18, 14, 4, '#33202e'); // hat crown
    }
    if (i === 3) { // a reader in the last window, same in both
      disc(ctx, x + 14, 272, 9, '#5d4038');
      poly(ctx, [[x + 18, 282], [x + 36, 276], [x + 36, 292], [x + 18, 292]], '#f2e6cc');
    }
  }
  ctx.fillStyle = '#f2e6cc';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WILLOW CREEK LINE', 466, 322);
  // chimney and dome peeking over the roofline
  fillRR(ctx, 548, 168, 20, 34, 4, '#3e3444');
  fillRR(ctx, 543, 160, 30, 12, 4, '#2c2434');
  ellipse(ctx, 500, 200, 18, 10, '#c9a24a');
  // wheels and rods
  for (const [x, r] of [[392, 24], [470, 24], [548, 24]]) {
    disc(ctx, x, 392, r, '#2c2434');
    disc(ctx, x, 392, r * 0.62, '#57465e');
    disc(ctx, x, 392, 6, '#c9a24a');
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      line(ctx, x, 392, x + Math.cos(a) * r * 0.9, 392 + Math.sin(a) * r * 0.9, '#2c2434', 4);
    }
  }
  line(ctx, 392, 392, 548, 392, '#8a8a96', 5);
}

function signal(ctx, alt) {
  line(ctx, 320, 402, 320, 208, '#3e4c56', 7);
  for (let i = 0; i < 5; i++) line(ctx, 310, 386 - i * 30, 330, 386 - i * 30, '#3e4c56', 3.4); // ladder rungs
  fillRR(ctx, 302, 196, 36, 84, 9, '#2c2434');
  const redLit = alt;
  if (redLit) glow(ctx, 320, 218, 30, 'rgba(255,90,70,0.65)');
  disc(ctx, 320, 218, 12, redLit ? '#ff5a46' : '#5d2e2a');
  disc(ctx, 316, 214, 4, redLit ? 'rgba(255,255,255,0.8)' : 'rgba(255,255,255,0.18)');
  if (!redLit) glow(ctx, 320, 256, 30, 'rgba(90,230,150,0.6)');
  disc(ctx, 320, 256, 12, redLit ? '#274434' : '#3fe08a');
  disc(ctx, 316, 252, 4, redLit ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.8)');
  poly(ctx, [[302, 196], [320, 182], [338, 196]], '#2c2434');
}

function platformLamp(ctx, alt) {
  line(ctx, 540, 402, 540, 226, '#2c3440', 7);
  poly(ctx, [[540, 402], [528, 402], [536, 372], [544, 372], [552, 402]], '#2c3440');
  if (!alt) glow(ctx, 540, 208, 62, 'rgba(255,204,120,0.6)');
  poly(ctx, [[520, 196], [540, 178], [560, 196]], '#2c3440');
  fillRR(ctx, 524, 196, 32, 30, 6, alt ? '#4a4a58' : '#ffe0a0');
  line(ctx, 540, 196, 540, 226, '#2c3440', 3);
  line(ctx, 524, 211, 556, 211, '#2c3440', 3);
  disc(ctx, 540, 174, 4.4, '#2c3440');
}

function suitcases(ctx, alt) {
  const stack = [
    [176, 434, 66, 30, '#7a5c3e'],
    [182, 408, 56, 28, '#4a6e6a'],
    [188, 384, 44, 26, alt ? '#3a5a9e' : '#b03a3a'],
  ];
  for (const [x, y, w, h, c] of stack) {
    fillRR(ctx, x, y, w, h, 6, c);
    line(ctx, x + w * 0.3, y, x + w * 0.3, y + h, 'rgba(40,26,18,0.55)', 4);
    line(ctx, x + w * 0.7, y, x + w * 0.7, y + h, 'rgba(40,26,18,0.55)', 4);
    ctx.strokeStyle = 'rgba(40,26,18,0.7)';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(x + w / 2, y, 9, Math.PI, 0);
    ctx.stroke();
  }
  fillRR(ctx, 196, 392, 14, 10, 2, '#f2e6cc'); // luggage label
  // a hatbox and umbrella leaning nearby
  ellipse(ctx, 262, 446, 24, 18, '#8d6bb5');
  fillRR(ctx, 238, 428, 48, 10, 5, '#75579c');
  line(ctx, 292, 398, 306, 462, '#5d3a4a', 5);
  poly(ctx, [[292, 398], [278, 440], [306, 440]], '#a94e5e');
}

function dog(ctx, alt) {
  if (alt) {
    ellipse(ctx, 140, 470, 30, 6, 'rgba(0,0,0,0.18)');
    return;
  }
  ellipse(ctx, 140, 470, 34, 7, 'rgba(0,0,0,0.22)');
  ellipse(ctx, 138, 446, 24, 21, '#c9a06a'); // body
  ellipse(ctx, 148, 452, 14, 15, '#e8d3ac'); // chest
  disc(ctx, 152, 420, 16, '#c9a06a'); // head
  ellipse(ctx, 138, 414, 7, 14, '#8a6238', 0.35); // floppy ear
  ellipse(ctx, 166, 428, 10, 7, '#e8d3ac'); // muzzle
  disc(ctx, 174, 425, 3.6, '#3a2c22');
  disc(ctx, 156, 416, 3, '#3a2c22');
  fillRR(ctx, 140, 432, 22, 7, 3, '#b03a3a'); // collar
  disc(ctx, 151, 442, 3.6, '#e8b64c');
  line(ctx, 152, 452, 154, 468, '#c9a06a', 9); // front legs
  line(ctx, 164, 452, 166, 468, '#b58a54', 9);
  ctx.strokeStyle = '#c9a06a'; // tail thumping the platform
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(116, 456);
  ctx.quadraticCurveTo(96, 452, 92, 434);
  ctx.stroke();
  disc(ctx, 122, 438, 9, '#a87c48'); // saddle patch
}

function pigeon(ctx, x, y, flip) {
  ellipse(ctx, x, y, 15, 11, '#8a93a8');
  poly(ctx, [[x - 12 * flip, y - 4], [x - 30 * flip, y + 6], [x - 12 * flip, y + 8]], '#6e7794');
  disc(ctx, x + 13 * flip, y - 10, 7.5, '#5d7a8a');
  poly(ctx, [[x + 19 * flip, y - 11], [x + 26 * flip, y - 8], [x + 19 * flip, y - 6]], '#e8a24a');
  disc(ctx, x + 15 * flip, y - 12, 1.8, '#22303a');
  ellipse(ctx, x - 2, y - 2, 9, 6, '#77819c', -0.3 * flip);
  line(ctx, x - 3, y + 10, x - 3, y + 17, '#c96f4a', 2.6);
  line(ctx, x + 4, y + 10, x + 4, y + 17, '#c96f4a', 2.6);
}

export function paintStation(ctx, alt) {
  skyGradient(ctx, 584, 500, [[0, '#3a2c5e'], [0.42, '#8a4a6e'], [0.72, '#e88a5a'], [1, '#f2b07a']]);
  starField(ctx, 99, 46, 584, 130, 'rgba(255,240,220,0.8)');
  glow(ctx, 486, 250, 130, 'rgba(255,170,100,0.5)');
  disc(ctx, 486, 262, 34, '#ffb37a'); // low sun behind the hills
  hillsAndPoles(ctx);
  stationBuilding(ctx, alt);
  train(ctx, alt);
  signal(ctx, alt);
  platformLamp(ctx, alt);

  // bunting from the canopy to the lamp post
  ctx.strokeStyle = 'rgba(40,26,44,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(286, 292);
  ctx.quadraticCurveTo(420, 340, 540, 232);
  ctx.stroke();
  const flagColours = ['#e86a7a', '#f2b84b', '#7fd8c9', '#b58ad6'];
  for (let i = 1; i < 12; i++) {
    const t = i / 12;
    const x = (1 - t) * (1 - t) * 286 + 2 * (1 - t) * t * 420 + t * t * 540;
    const y = (1 - t) * (1 - t) * 292 + 2 * (1 - t) * t * 340 + t * t * 232;
    poly(ctx, [[x - 8, y], [x + 8, y], [x, y + 17]], flagColours[i % 4]);
  }

  // platform surface and edge
  ctx.fillStyle = '#6e5a68';
  ctx.fillRect(0, 402, 584, 62);
  ctx.fillStyle = '#7d6878';
  ctx.fillRect(0, 402, 584, 10);
  const rand = mulberry(400);
  for (let i = 0; i < 44; i++) {
    ellipse(ctx, rand() * 584, 416 + rand() * 42, 10 + rand() * 16, 3, 'rgba(255,220,200,0.10)');
  }
  for (let x = 8; x < 584; x += 36) fillRR(ctx, x, 452, 20, 6, 3, '#e8dcc8'); // safety dashes

  // bench, crates and a milk churn
  for (let i = 0; i < 2; i++) fillRR(ctx, 44, 416 + i * 12, 92, 7, 3, '#7a5c3e');
  fillRR(ctx, 40, 442, 100, 8, 3, '#8a6a4a');
  for (const x of [50, 122]) fillRR(ctx, x, 450, 8, 18, 3, '#4a3a30');
  fillRR(ctx, 318, 428, 36, 34, 3, '#8a6a4a');
  line(ctx, 318, 445, 354, 445, '#6e4a30', 3);
  line(ctx, 336, 428, 336, 462, '#6e4a30', 3);
  fillRR(ctx, 362, 420, 24, 42, 8, '#9aa4ae');
  ellipse(ctx, 374, 420, 13, 6, '#b8c2cc');
  fillRR(ctx, 366, 408, 16, 12, 4, '#7d8894');

  suitcases(ctx, alt);
  dog(ctx, alt);
  pigeon(ctx, 448, 452, 1);
  if (!alt) pigeon(ctx, 484, 452, -1);
  pigeon(ctx, 518, 458, 1);
  for (const [x, y] of [[466, 472], [500, 474], [432, 470]]) disc(ctx, x, y, 2.6, '#e8dcc8');

  // tracks in the foreground
  ctx.fillStyle = '#3a2f42';
  ctx.fillRect(0, 464, 584, 36);
  for (let x = 4; x < 584; x += 34) fillRR(ctx, x, 470, 22, 26, 3, '#4c3a30');
  fillRR(ctx, 0, 472, 584, 5, '#aab4c0');
  fillRR(ctx, 0, 490, 584, 5, '#8a94a2');
  ellipse(ctx, 292, 483, 200, 5, 'rgba(255,190,130,0.16)');
}
