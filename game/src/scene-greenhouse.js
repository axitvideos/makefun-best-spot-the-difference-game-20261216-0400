// Scene 2, "The Glasshouse": a botanical greenhouse in morning light.
// `alt` flips exactly the seven details listed in scenes.js for this level.
import {
  disc, ellipse, fillRR, glow, leaf, line, mulberry, poly, skyGradient,
} from './paint-helpers.js';

function glassDome(ctx) {
  // arched ribs and pane lines over a pale morning sky
  ctx.strokeStyle = 'rgba(70,110,105,0.55)';
  ctx.lineWidth = 5;
  for (const inset of [6, 58, 112]) {
    ctx.beginPath();
    ctx.moveTo(inset, 500);
    ctx.lineTo(inset, 190);
    ctx.quadraticCurveTo(inset, 30, 292, 22 + inset * 0.32);
    ctx.quadraticCurveTo(584 - inset, 30, 584 - inset, 190);
    ctx.lineTo(584 - inset, 500);
    ctx.stroke();
  }
  ctx.lineWidth = 3;
  for (const y of [96, 168, 248, 336]) {
    ctx.beginPath();
    ctx.moveTo(8, y);
    ctx.quadraticCurveTo(292, y - 34, 576, y);
    ctx.stroke();
  }
  for (const x of [120, 292, 464]) line(ctx, x, 40, x, 500, 'rgba(70,110,105,0.35)', 3);
  // glass sheen
  poly(ctx, [[90, 500], [250, 40], [330, 40], [200, 500]], 'rgba(255,255,255,0.10)');
  poly(ctx, [[380, 500], [480, 90], [520, 90], [450, 500]], 'rgba(255,255,255,0.08)');
}

function outsideTrees(ctx) {
  const rand = mulberry(31);
  for (let i = 0; i < 9; i++) {
    const x = 20 + i * 68 + rand() * 24;
    const h = 90 + rand() * 70;
    ellipse(ctx, x, 330 - h * 0.4, 44, h * 0.55, i % 2 ? 'rgba(94,150,110,0.5)' : 'rgba(70,130,96,0.45)');
  }
  // two distant birds beyond the glass
  ctx.strokeStyle = 'rgba(60,80,90,0.7)';
  ctx.lineWidth = 2.4;
  for (const [x, y] of [[392, 84], [438, 64]]) {
    ctx.beginPath();
    ctx.arc(x - 8, y, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.arc(x + 8, y, 8, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  }
}

function sunOrCloud(ctx, alt) {
  if (!alt) {
    glow(ctx, 96, 74, 74, 'rgba(255,214,120,0.55)');
    ctx.strokeStyle = '#f2b84b';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + 0.4;
      line(ctx, 96 + Math.cos(a) * 34, 74 + Math.sin(a) * 34,
        96 + Math.cos(a) * 46, 74 + Math.sin(a) * 46, '#f2b84b', 5);
    }
    disc(ctx, 96, 74, 27, '#ffd76e');
    disc(ctx, 96, 74, 21, '#ffe49a');
  } else {
    for (const [x, y, r] of [[70, 82, 24], [98, 68, 30], [126, 84, 23], [98, 88, 26]]) {
      disc(ctx, x, y, r, '#eef2f2');
    }
    ellipse(ctx, 98, 94, 44, 14, '#dfe8e8');
    ellipse(ctx, 84, 66, 20, 10, 'rgba(255,255,255,0.9)');
  }
}

function hangingPot(ctx, x, y, scale, withFern) {
  line(ctx, x, 34, x, y - 26 * scale, 'rgba(80,70,50,0.8)', 2.4);
  ctx.strokeStyle = 'rgba(80,70,50,0.8)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(x, y - 20 * scale, 7 * scale, Math.PI * 0.2, Math.PI * 1.5);
  ctx.stroke();
  if (!withFern) return;
  // fern fronds spilling over the rim
  for (let i = 0; i < 9; i++) {
    const a = -2.4 + i * 0.6;
    leaf(ctx, x, y - 8 * scale, (44 + (i % 3) * 10) * scale, 8 * scale, a,
      i % 2 ? '#3e8e5a' : '#57a86b');
  }
  poly(ctx, [
    [x - 26 * scale, y - 6 * scale], [x + 26 * scale, y - 6 * scale],
    [x + 18 * scale, y + 26 * scale], [x - 18 * scale, y + 26 * scale],
  ], '#b56545');
  fillRR(ctx, x - 29 * scale, y - 14 * scale, 58 * scale, 12 * scale, 5, '#c97452');
  line(ctx, x - 20 * scale, y + 10 * scale, x + 20 * scale, y + 10 * scale, 'rgba(0,0,0,0.18)', 3);
}

function monstera(ctx) {
  for (let i = 0; i < 7; i++) {
    const a = -1.15 + i * 0.38;
    const len = 96 + (i % 3) * 26;
    const tipX = 66 + Math.sin(a) * len * 0.72;
    const tipY = 386 - Math.cos(a) * len;
    line(ctx, 66, 392, tipX, tipY + 26, '#2f6e46', 4);
    leaf(ctx, tipX, tipY + 30, 58, 26, a, i % 2 ? '#2e7d4f' : '#3c9463');
  }
  poly(ctx, [[34, 392], [100, 392], [90, 448], [44, 448]], '#8a5a44');
  fillRR(ctx, 30, 384, 74, 14, 5, '#a06a4e');
}

function palm(ctx) {
  ctx.strokeStyle = '#7a5c3e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(528, 452);
  ctx.quadraticCurveTo(516, 330, 532, 238);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = -2.5 + i * 0.66;
    ctx.strokeStyle = i % 2 ? '#2e7d4f' : '#43a068';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(532, 236);
    ctx.quadraticCurveTo(
      532 + Math.sin(a) * 66, 236 - Math.cos(a) * 58 - 16,
      532 + Math.sin(a) * 104, 236 - Math.cos(a) * 62 + 34);
    ctx.stroke();
  }
  disc(ctx, 524, 244, 9, '#8a6a3e');
  disc(ctx, 542, 248, 8, '#75572f');
  poly(ctx, [[496, 446], [562, 446], [552, 492], [506, 492]], '#6e7f8a');
  fillRR(ctx, 492, 438, 74, 14, 5, '#8296a2');
}

function sunflower(ctx, alt) {
  line(ctx, 148, 452, 148, 356, '#3e7d4a', 6);
  leaf(ctx, 148, 420, 40, 15, 0.9, '#4c9a5f');
  leaf(ctx, 148, 396, 34, 13, -0.95, '#3e8e5a');
  const petal = alt ? '#e87fa8' : '#f6b93b';
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    ellipse(ctx, 148 + Math.cos(a) * 27, 326 + Math.sin(a) * 27, 15, 8, petal, a);
  }
  disc(ctx, 148, 326, 19, '#7a4a26');
  const rand = mulberry(8);
  for (let i = 0; i < 22; i++) {
    const a = rand() * Math.PI * 2;
    const r = rand() * 14;
    disc(ctx, 148 + Math.cos(a) * r, 326 + Math.sin(a) * r, 1.8, '#5d3a1e');
  }
}

function flowerBed(ctx, x, y, w, seed) {
  fillRR(ctx, x, y, w, 52, 12, '#5d4630');
  fillRR(ctx, x, y, w, 14, 7, '#6e5540');
  const rand = mulberry(seed);
  const colours = ['#e86a7a', '#f2b84b', '#b58ad6', '#f6f0e0', '#e87fa8'];
  for (let i = 0; i < Math.floor(w / 17); i++) {
    const fx = x + 12 + i * 17 + rand() * 6;
    const fy = y - 8 - rand() * 16;
    line(ctx, fx, y + 12, fx, fy + 8, '#3e7d4a', 3);
    leaf(ctx, fx, y + 8, 17, 6, i % 2 ? 0.8 : -0.8, '#4c9a5f');
    const c = colours[i % colours.length];
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      disc(ctx, fx + Math.cos(a) * 6, fy + Math.sin(a) * 6, 5.4, c);
    }
    disc(ctx, fx, fy, 3.6, '#f6d76e');
  }
}

function butterfly(ctx, alt) {
  const wing = alt ? '#5a8fe8' : '#f08a3c';
  const wingEdge = alt ? '#2c4a8a' : '#a94e1e';
  ellipse(ctx, 408, 170, 19, 12, wing, -0.6);
  ellipse(ctx, 440, 170, 19, 12, wing, 0.6);
  ellipse(ctx, 411, 194, 14, 9, wing, 0.55);
  ellipse(ctx, 437, 194, 14, 9, wing, -0.55);
  disc(ctx, 404, 166, 4, wingEdge);
  disc(ctx, 444, 166, 4, wingEdge);
  disc(ctx, 414, 196, 3, 'rgba(255,255,255,0.85)');
  disc(ctx, 434, 196, 3, 'rgba(255,255,255,0.85)');
  ellipse(ctx, 424, 182, 5, 17, '#3a2c22');
  disc(ctx, 424, 163, 5.5, '#3a2c22');
  ctx.strokeStyle = '#3a2c22';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(422, 159); ctx.quadraticCurveTo(412, 146, 404, 148);
  ctx.moveTo(426, 159); ctx.quadraticCurveTo(436, 146, 444, 148);
  ctx.stroke();
  disc(ctx, 404, 148, 2.6, '#3a2c22');
  disc(ctx, 444, 148, 2.6, '#3a2c22');
}

function pond(ctx, alt) {
  ellipse(ctx, 222, 460, 112, 34, '#7fb8b0');
  ellipse(ctx, 222, 456, 104, 29, '#93c9c0');
  const rand = mulberry(64);
  for (let i = 0; i < 12; i++) {
    ellipse(ctx, 140 + rand() * 170, 442 + rand() * 30, 12 + rand() * 16, 2.6, 'rgba(255,255,255,0.4)');
  }
  for (const [x, y, r] of [[168, 452, 20], [286, 468, 24], [246, 444, 27]]) {
    ctx.fillStyle = '#4c9a5f';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, 0.5, Math.PI * 2 - 0.35);
    ctx.closePath();
    ctx.fill();
  }
  disc(ctx, 286, 462, 7, '#f2a7c3'); // a pond blossom
  disc(ctx, 286, 462, 3, '#f6d76e');
  if (!alt) {
    // the frog, perched on the middle pad
    ellipse(ctx, 246, 438, 17, 13, '#5da85f');
    ellipse(ctx, 246, 444, 11, 8, '#cfe8b8');
    disc(ctx, 237, 426, 6.5, '#5da85f');
    disc(ctx, 255, 426, 6.5, '#5da85f');
    disc(ctx, 237, 426, 3.4, '#ffffff');
    disc(ctx, 255, 426, 3.4, '#ffffff');
    disc(ctx, 237, 427, 1.9, '#22301f');
    disc(ctx, 255, 427, 1.9, '#22301f');
    ctx.strokeStyle = '#3e7d4a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(246, 436, 8, 0.3, Math.PI - 0.3);
    ctx.stroke();
    ellipse(ctx, 230, 448, 8, 5, '#4c9450', 0.5);
    ellipse(ctx, 262, 448, 8, 5, '#4c9450', -0.5);
  }
  // reeds at the pond edge
  for (const x of [122, 134, 322]) {
    line(ctx, x, 462, x - 4, 412, '#3e7d4a', 4);
    fillRR(ctx, x - 8, 396, 8, 26, 4, '#7a4a26');
  }
}

function mushrooms(ctx, alt) {
  const caps = alt
    ? [[344, 416, 15], [390, 420, 12]]
    : [[344, 416, 15], [367, 402, 19], [390, 420, 12]];
  for (const [x, y, r] of caps) {
    fillRR(ctx, x - 5, y, 10, 20, 4, '#f0e6d2');
    ctx.fillStyle = '#c94f3d';
    ctx.beginPath();
    ctx.ellipse(x, y + 2, r, r * 0.72, 0, Math.PI, 0);
    ctx.fill();
    disc(ctx, x - r * 0.4, y - r * 0.34, 3, '#fdf6e8');
    disc(ctx, x + r * 0.34, y - r * 0.2, 2.4, '#fdf6e8');
    disc(ctx, x + 2, y - r * 0.52, 2.2, '#fdf6e8');
  }
}

function wateringCan(ctx, alt) {
  ellipse(ctx, 472, 456, 42, 8, 'rgba(70,110,105,0.30)'); // damp patch stays either way
  if (alt) return;
  fillRR(ctx, 444, 404, 56, 48, 10, '#2f8f86');
  fillRR(ctx, 444, 404, 56, 13, 6, '#3aa79c');
  poly(ctx, [[446, 416], [408, 444], [416, 454], [448, 434]], '#2f8f86'); // spout
  ellipse(ctx, 410, 450, 11, 7, '#24706a', 0.7); // rose head
  ctx.strokeStyle = '#24706a';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(472, 402, 24, Math.PI, 0); // carry handle
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(504, 428, 15, -Math.PI / 2, Math.PI / 2); // rear handle
  ctx.stroke();
  ellipse(ctx, 460, 428, 7, 15, 'rgba(255,255,255,0.30)');
  for (const [x, y] of [[398, 462], [388, 472], [406, 476]]) disc(ctx, x, y, 3, '#7fb8d8');
}

function benchAndShelf(ctx) {
  // potting shelf on the right wall
  fillRR(ctx, 408, 300, 128, 8, 3, '#8a6a4a');
  const pots = ['#b56545', '#7fae7a', '#d9a441', '#8d6bb5'];
  pots.forEach((c, i) => {
    const x = 420 + i * 31;
    poly(ctx, [[x, 278], [x + 22, 278], [x + 18, 300], [x + 4, 300]], c);
    for (let j = 0; j < 4; j++) leaf(ctx, x + 11, 280, 22, 6, -0.7 + j * 0.45, '#4c9a5f');
  });
  // slatted bench
  for (let i = 0; i < 3; i++) fillRR(ctx, 404, 344 + i * 13, 118, 8, 4, '#9a744e');
  fillRR(ctx, 400, 388, 126, 10, 4, '#8a6a4a');
  for (const x of [410, 508]) fillRR(ctx, x, 398, 9, 34, 3, '#5d4630');
  // a forgotten book and mug on the bench
  fillRR(ctx, 438, 374, 34, 12, 3, '#a94e5e');
  fillRR(ctx, 442, 371, 28, 6, 2, '#f2e8d8');
  fillRR(ctx, 486, 372, 15, 16, 4, '#4a90a4');
}

export function paintGreenhouse(ctx, alt) {
  skyGradient(ctx, 584, 500, [[0, '#bfe0e2'], [0.5, '#d8ecd8'], [1, '#a8c8a0']]);
  sunOrCloud(ctx, alt);
  outsideTrees(ctx);
  glassDome(ctx);

  hangingPot(ctx, 168, 104, 0.8, true);
  hangingPot(ctx, 292, 118, 1.05, !alt);
  hangingPot(ctx, 424, 104, 0.8, true);
  // vine garland swagged between the pots
  ctx.strokeStyle = '#4c8a58';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(168, 96);
  ctx.quadraticCurveTo(230, 140, 292, 108);
  ctx.quadraticCurveTo(356, 140, 424, 96);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const x = 168 + t * 256;
    const y = 100 + Math.sin(t * Math.PI * 2) * -14 + 22 * Math.sin(t * Math.PI);
    leaf(ctx, x, y + 8, 17, 6, i % 2 ? 2.6 : -2.6, i % 2 ? '#57a86b' : '#3e8e5a');
  }

  monstera(ctx);
  palm(ctx);
  benchAndShelf(ctx);
  butterfly(ctx, alt);
  // a bee working the left bed
  ellipse(ctx, 214, 300, 9, 7, '#f2c84b');
  line(ctx, 211, 294, 211, 306, '#3a2c22', 3);
  line(ctx, 217, 294, 217, 306, '#3a2c22', 3);
  ellipse(ctx, 210, 290, 8, 4.4, 'rgba(255,255,255,0.75)', -0.5);
  ellipse(ctx, 220, 290, 8, 4.4, 'rgba(255,255,255,0.75)', 0.5);

  // ground: lawn, brick path, beds
  ctx.fillStyle = '#7fae72';
  ctx.fillRect(0, 430, 584, 70);
  const rand = mulberry(2024);
  for (let i = 0; i < 70; i++) {
    line(ctx, rand() * 584, 436 + rand() * 58, rand() * 584, 430 + rand() * 58, 'rgba(60,120,70,0.35)', 2);
  }
  poly(ctx, [[330, 500], [356, 428], [404, 428], [448, 500]], '#c8a184');
  ctx.strokeStyle = 'rgba(120,84,58,0.6)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 4; i++) {
    const y = 444 + i * 16;
    const spread = 6 + i * 8;
    line(ctx, 356 - spread, y, 404 + spread, y, 'rgba(120,84,58,0.6)', 2.4);
  }
  line(ctx, 380, 428, 389, 500, 'rgba(120,84,58,0.6)', 2.4);

  flowerBed(ctx, 16, 442, 150, 17);
  flowerBed(ctx, 428, 446, 140, 23);
  sunflower(ctx, alt);
  pond(ctx, alt);
  mushrooms(ctx, alt);
  wateringCan(ctx, alt);
  // plant labels poking from the beds
  for (const [x, y] of [[206, 446], [452, 452]]) {
    line(ctx, x, y + 20, x, y, '#8a6a4a', 3);
    fillRR(ctx, x - 13, y - 13, 27, 15, 3, '#f6efdc');
    line(ctx, x - 8, y - 7, x + 9, y - 7, '#9a8a70', 2);
    line(ctx, x - 8, y - 2, x + 5, y - 2, '#9a8a70', 2);
  }
}
