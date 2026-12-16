// Scene 1, "Lantern Row": a night-market street painted fresh each frame.
// `alt` flips exactly the seven details listed in scenes.js for this level.
import {
  disc, ellipse, fillRR, glow, line, mulberry, paperLantern, poly, rr,
  sittingCat, skyGradient, star, starField,
} from './paint-helpers.js';

function moon(ctx, alt) {
  glow(ctx, 504, 60, 62, 'rgba(255,238,190,0.30)');
  disc(ctx, 504, 60, 25, '#f6e7bd');
  if (alt) {
    disc(ctx, 495, 52, 5, '#e3d09e');
    disc(ctx, 514, 68, 4, '#e3d09e');
    disc(ctx, 508, 46, 3, '#e3d09e');
  } else {
    disc(ctx, 519, 51, 22, '#2c2150'); // shadow bite leaves a crescent
  }
}

function rooftops(ctx) {
  ctx.fillStyle = '#241740';
  ctx.beginPath();
  ctx.moveTo(0, 268);
  ctx.lineTo(0, 196); ctx.lineTo(58, 172); ctx.lineTo(118, 196);
  ctx.lineTo(150, 150); ctx.lineTo(196, 196); ctx.lineTo(268, 178);
  ctx.lineTo(330, 204); ctx.lineTo(402, 182); ctx.lineTo(470, 206);
  ctx.lineTo(530, 186); ctx.lineTo(584, 204); ctx.lineTo(584, 268);
  ctx.closePath();
  ctx.fill();
  // a little pagoda spire on the left roofline
  poly(ctx, [[150, 118], [128, 150], [172, 150]], '#1c1233');
  line(ctx, 150, 118, 150, 100, '#1c1233', 4);
  disc(ctx, 150, 97, 4, '#e8b64c');
  // lit windows in the far houses
  const rand = mulberry(77);
  for (let i = 0; i < 26; i++) {
    const x = 8 + rand() * 566;
    const y = 206 + rand() * 48;
    ctx.globalAlpha = 0.35 + rand() * 0.6;
    fillRR(ctx, x, y, 7, 10, 2, rand() > 0.4 ? '#ffca7a' : '#9fd8d2');
  }
  ctx.globalAlpha = 1;
}

function stringLights(ctx) {
  const spans = [[-6, 30, 150, 78, 300, 44], [300, 44, 448, 84, 592, 26]];
  const colours = ['#ffb35c', '#ff7d6b', '#ffe29a', '#7fd8c9', '#ffb35c'];
  let n = 0;
  for (const [x1, y1, cx, cy, x2, y2] of spans) {
    ctx.strokeStyle = 'rgba(12,8,26,0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(cx, cy, x2, y2);
    ctx.stroke();
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * cx + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * cy + t * t * y2;
      line(ctx, x, y, x, y + 7, 'rgba(12,8,26,0.8)', 1.6);
      glow(ctx, x, y + 12, 15, 'rgba(255,190,100,0.35)');
      disc(ctx, x, y + 12, 4.6, colours[n++ % colours.length]);
    }
  }
}

function awning(ctx, x, y, w, stripeA, stripeB) {
  const drop = 46;
  for (let i = 0; i < 8; i++) {
    const sx = x + (w / 8) * i;
    poly(ctx, [
      [sx + 6, y], [sx + w / 8 + 6, y],
      [sx + w / 8 - 2, y + drop], [sx - 2, y + drop],
    ], i % 2 ? stripeA : stripeB);
  }
  // scalloped valance
  for (let i = 0; i < 8; i++) {
    const sx = x + (w / 8) * i;
    ctx.fillStyle = i % 2 ? stripeB : stripeA;
    ctx.beginPath();
    ctx.arc(sx + w / 16 - 2, y + drop, w / 16, 0, Math.PI);
    ctx.fill();
  }
  line(ctx, x - 4, y + drop, x + w + 4, y + drop, 'rgba(0,0,0,0.25)', 3);
}

function jarsAndShelf(ctx, x, y) {
  fillRR(ctx, x, y + 34, 128, 7, 3, '#6b4426');
  const jarColours = ['#c96f4a', '#7fae7a', '#d9a441', '#8d6bb5', '#4a90a4'];
  jarColours.forEach((c, i) => {
    const jx = x + 8 + i * 25;
    fillRR(ctx, jx, y + 6, 18, 28, 6, c);
    fillRR(ctx, jx + 2, y, 14, 8, 3, '#4c3220');
    ellipse(ctx, jx + 6, y + 16, 3, 8, 'rgba(255,255,255,0.35)');
  });
}

function hangingStrings(ctx, x, y) {
  // strings of chillies and garlic beside the right stall
  for (const [dx, kind] of [[0, 'chilli'], [26, 'garlic'], [52, 'chilli']]) {
    line(ctx, x + dx, y, x + dx, y + 74, 'rgba(20,12,30,0.7)', 1.6);
    for (let i = 0; i < 5; i++) {
      const yy = y + 10 + i * 15;
      if (kind === 'chilli') {
        ellipse(ctx, x + dx + (i % 2 ? 4 : -4), yy, 4, 9, '#d64533', i % 2 ? 0.5 : -0.5);
      } else {
        disc(ctx, x + dx, yy, 6, '#efe6d4');
        poly(ctx, [[x + dx - 3, yy - 5], [x + dx + 3, yy - 5], [x + dx, yy - 11]], '#c9b995');
      }
    }
  }
}

function vendor(ctx, alt) {
  // torso and apron behind the left counter
  fillRR(ctx, 118, 362, 62, 48, 14, '#3f6d8e');
  poly(ctx, [[132, 368], [166, 368], [172, 410], [126, 410]], '#e8ddc8');
  line(ctx, 124, 376, 104, 400, '#3f6d8e', 13); // arms resting on the counter
  line(ctx, 176, 376, 198, 398, '#3f6d8e', 13);
  disc(ctx, 102, 402, 7, '#e8b48c');
  disc(ctx, 200, 400, 7, '#e8b48c');
  disc(ctx, 148, 340, 19, '#eebd96'); // face
  ellipse(ctx, 148, 352, 10, 6, '#e0a878');
  disc(ctx, 141, 338, 2.4, '#33241c');
  disc(ctx, 156, 338, 2.4, '#33241c');
  ctx.strokeStyle = '#9c5a3c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(148, 346, 7, 0.25, Math.PI - 0.25);
  ctx.stroke();
  ellipse(ctx, 133, 347, 5, 3.4, 'rgba(232,120,90,0.55)');
  ellipse(ctx, 164, 347, 5, 3.4, 'rgba(232,120,90,0.55)');
  // the hat: mustard in one picture, plum in its twin
  const hat = alt ? '#7a4a9e' : '#e0a92e';
  ellipse(ctx, 148, 324, 27, 7, hat);
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.ellipse(148, 322, 17, 13, 0, Math.PI, 0);
  ctx.fill();
  fillRR(ctx, 131, 316, 34, 7, 3, alt ? '#5d3679' : '#b57f1c');
}

function bowlStack(ctx, alt) {
  const count = alt ? 3 : 4;
  for (let i = 0; i < count; i++) {
    const y = 398 - i * 13;
    ctx.fillStyle = ['#4a90a4', '#e8ddc8', '#c96f4a', '#7fae7a'][i];
    ctx.beginPath();
    ctx.ellipse(88, y, 24, 9, 0, 0, Math.PI);
    ctx.fill();
    ellipse(ctx, 88, y, 24, 6, 'rgba(255,255,255,0.85)');
    ellipse(ctx, 88, y, 18, 4, 'rgba(90,60,40,0.35)');
  }
}

function signBoard(ctx, alt) {
  line(ctx, 188, 232, 190, 242, '#2a1a12', 3);
  line(ctx, 228, 232, 226, 242, '#2a1a12', 3);
  fillRR(ctx, 176, 240, 64, 54, 7, '#7c4a26');
  ctx.strokeStyle = '#e8b64c';
  ctx.lineWidth = 2.5;
  rr(ctx, 181, 245, 54, 44, 5);
  ctx.stroke();
  if (alt) {
    star(ctx, 208, 267, 17, '#ffd76e');
  } else {
    ellipse(ctx, 204, 267, 17, 9, '#ffd76e'); // a fish emblem
    poly(ctx, [[218, 267], [231, 257], [231, 277]], '#ffd76e');
    disc(ctx, 195, 264, 2.6, '#7c4a26');
    ctx.strokeStyle = '#7c4a26';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(207, 267, 7, -1.1, 1.1);
    ctx.stroke();
  }
}

function grillStall(ctx) {
  // right stall: skewer grill, steam, stools and browsing silhouettes
  fillRR(ctx, 330, 396, 216, 66, 6, '#5d3a20');
  fillRR(ctx, 322, 388, 232, 14, 5, '#8a5a30');
  fillRR(ctx, 352, 372, 118, 18, 5, '#33313d'); // grill bed
  const rand = mulberry(9);
  for (let i = 0; i < 16; i++) disc(ctx, 360 + rand() * 102, 378 + rand() * 8, 3.4, i % 3 ? '#ff8a4a' : '#ffc46e');
  for (let i = 0; i < 5; i++) {
    const x = 366 + i * 24;
    line(ctx, x, 392, x + 8, 352, '#d9c9a8', 2.4);
    for (let j = 0; j < 3; j++) {
      const t = j / 3;
      fillRR(ctx, x + 2 + t * 5, 382 - t * 26, 11, 9, 3, ['#c96f4a', '#7fae7a', '#e0a92e'][(i + j) % 3]);
    }
  }
  ctx.strokeStyle = 'rgba(240,240,250,0.5)';
  ctx.lineWidth = 3;
  for (const sx of [386, 420, 452]) {
    ctx.beginPath();
    ctx.moveTo(sx, 356);
    ctx.bezierCurveTo(sx - 8, 340, sx + 8, 330, sx, 312);
    ctx.stroke();
  }
  jarsAndShelf(ctx, 478, 322);
  // two customers, seen from behind
  for (const [x, y, coat, hair] of [[382, 452, '#31456e', '#1d1428'], [428, 460, '#6e3148', '#2a1a20']]) {
    fillRR(ctx, x - 20, y - 44, 40, 52, 16, coat);
    disc(ctx, x, y - 56, 15, '#d9a67c');
    ctx.fillStyle = hair;
    ctx.beginPath();
    ctx.ellipse(x, y - 60, 15, 12, 0, Math.PI, 0);
    ctx.fill();
    fillRR(ctx, x - 15, y - 62, 30, 26, 12, hair);
  }
  for (const sx of [344, 500]) { // stools
    fillRR(ctx, sx, 452, 30, 8, 3, '#a06a38');
    line(ctx, sx + 5, 460, sx + 2, 478, '#7c4a26', 4);
    line(ctx, sx + 25, 460, sx + 28, 478, '#7c4a26', 4);
  }
}

function groundLantern(ctx, alt) {
  fillRR(ctx, 506, 458, 16, 26, 3, '#4c4258'); // stone post
  fillRR(ctx, 496, 480, 36, 8, 3, '#5d526e');
  if (!alt) glow(ctx, 514, 432, 58, 'rgba(255,196,110,0.5)');
  paperLantern(ctx, 514, 432, 21, 25, alt ? '#5d5a68' : '#ffb35c', alt ? '#44424e' : '#d98a3d', !alt);
}

export function paintMarket(ctx, alt) {
  skyGradient(ctx, 584, 500, [[0, '#1d1440'], [0.45, '#35215e'], [0.78, '#5c2e5e'], [1, '#3a2148']]);
  starField(ctx, 41, 90, 584, 210);
  moon(ctx, alt);
  rooftops(ctx);
  stringLights(ctx);

  // the hero lantern, red in one picture and teal in the other
  line(ctx, 104, 0, 104, 66, 'rgba(10,6,22,0.85)', 3);
  paperLantern(ctx, 104, 122, 43, 51, alt ? '#2fa8a0' : '#e04a3a', alt ? '#1d7a74' : '#a92e22');
  star(ctx, 104, 122, 13, 'rgba(255,231,170,0.9)');
  line(ctx, 468, 18, 468, 96, 'rgba(10,6,22,0.85)', 2.6);
  paperLantern(ctx, 468, 138, 31, 38, '#f08a3c', '#c05f22');
  line(ctx, 300, 30, 300, 74, 'rgba(10,6,22,0.85)', 2.4);
  paperLantern(ctx, 300, 104, 24, 29, '#e8b64c', '#b57f1c');

  // stall frames and awnings
  for (const x of [36, 272, 316, 544]) fillRR(ctx, x, 252, 9, 216, 4, '#4c3220');
  awning(ctx, 24, 224, 262, '#c94f3d', '#f2e3c8');
  awning(ctx, 306, 214, 252, '#2f7d74', '#f2e3c8');
  if (!alt) sittingCat(ctx, 440, 192, 0.92, '#17102a');
  else ellipse(ctx, 440, 212, 20, 4, 'rgba(0,0,0,0.18)');

  // small lanterns strung under both awnings
  for (let i = 0; i < 5; i++) {
    paperLantern(ctx, 62 + i * 48, 292, 11, 13, ['#ffb35c', '#ff7d6b', '#ffe29a', '#7fd8c9', '#ffb35c'][i], 'rgba(0,0,0,0.25)');
  }
  for (let i = 0; i < 4; i++) {
    paperLantern(ctx, 356 + i * 56, 282, 11, 13, ['#ffe29a', '#ffb35c', '#ff7d6b', '#7fd8c9'][i], 'rgba(0,0,0,0.25)');
  }

  // left stall interior: shelf, banner, vendor, counter
  fillRR(ctx, 40, 282, 238, 124, 6, 'rgba(38,20,44,0.55)');
  jarsAndShelf(ctx, 48, 306);
  fillRR(ctx, 236, 292, 30, 96, 4, '#a92e3a'); // vertical banner
  ctx.strokeStyle = '#ffd76e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    const y = 308 + i * 30;
    line(ctx, 243, y, 259, y, '#ffd76e', 3);
    line(ctx, 251, y, 251, y + 14, '#ffd76e', 3);
    line(ctx, 244, y + 9, 258, y + 9, '#ffd76e', 2.4);
  }
  vendor(ctx, alt);
  fillRR(ctx, 32, 402, 252, 66, 6, '#6b4426');
  fillRR(ctx, 26, 394, 264, 14, 5, '#96683a');
  bowlStack(ctx, alt);
  // steaming pot and ladle on the counter
  ellipse(ctx, 232, 396, 30, 10, '#3a3f4c');
  fillRR(ctx, 204, 388, 56, 16, 7, '#565d6e');
  ellipse(ctx, 232, 388, 26, 7, '#e8a24a');
  ctx.strokeStyle = 'rgba(240,240,250,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(222, 378);
  ctx.bezierCurveTo(214, 364, 230, 356, 222, 342);
  ctx.stroke();
  signBoard(ctx, alt);

  // right stall interior
  fillRR(ctx, 318, 272, 230, 122, 6, 'rgba(30,26,48,0.5)');
  hangingStrings(ctx, 336, 292);
  grillStall(ctx);

  // street: cobbles, crates and puddle light
  ctx.fillStyle = '#2c1e42';
  ctx.fillRect(0, 462, 584, 38);
  const rand = mulberry(123);
  for (let i = 0; i < 60; i++) {
    ellipse(ctx, rand() * 584, 466 + rand() * 30, 9 + rand() * 13, 3.4, 'rgba(255,220,180,0.10)');
  }
  ellipse(ctx, 150, 482, 74, 9, 'rgba(255,170,90,0.20)');
  ellipse(ctx, 430, 488, 90, 8, 'rgba(127,216,201,0.14)');
  for (const [x, y] of [[12, 436], [12, 410], [556, 442]]) {
    fillRR(ctx, x, y, 34, 26, 3, '#7c5a34');
    line(ctx, x, y + 13, x + 34, y + 13, '#5d4022', 3);
    line(ctx, x + 17, y, x + 17, y + 26, '#5d4022', 3);
  }
  groundLantern(ctx, alt);
  // fireflies drifting over the street
  const flies = mulberry(515);
  for (let i = 0; i < 14; i++) {
    glow(ctx, 20 + flies() * 544, 300 + flies() * 170, 7, 'rgba(255,230,150,0.5)');
  }
}
