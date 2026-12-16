// Shared brushwork for the three scene painters: shapes, glows and a seeded
// scatter so both twins of a picture grow exactly the same stars, cobbles
// and leaves. Everything is drawn with Canvas paths; there are no assets.

export function mulberry(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function rr(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function fillRR(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
}

export function disc(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, colour, rot = 0) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.fill();
}

export function line(ctx, x1, y1, x2, y2, colour, width = 2, cap = 'round') {
  ctx.strokeStyle = colour;
  ctx.lineWidth = width;
  ctx.lineCap = cap;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

export function poly(ctx, points, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

export function glow(ctx, x, y, r, inner, outer = 'rgba(255,190,90,0)') {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function skyGradient(ctx, w, h, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

export function starField(ctx, seed, count, w, maxY, colour = 'rgba(255,244,214,0.85)') {
  const rand = mulberry(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * maxY;
    const r = 0.7 + rand() * 1.5;
    ctx.globalAlpha = 0.35 + rand() * 0.65;
    disc(ctx, x, y, r, colour);
  }
  ctx.globalAlpha = 1;
}

// A ribbed paper lantern with caps, tassel and a soft halo when lit.
export function paperLantern(ctx, x, y, rx, ry, body, rib, lit = true) {
  if (lit) glow(ctx, x, y, rx * 2.1, 'rgba(255,186,92,0.34)');
  ellipse(ctx, x, y, rx, ry, body);
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = rib;
  ctx.lineWidth = 1.6;
  for (const f of [-0.72, -0.45, -0.2, 0, 0.2, 0.45, 0.72]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(2, rx * Math.abs(f) || 2), ry, 0, 0, Math.PI * 2);
    if (f === 0) { ctx.moveTo(x, y - ry); ctx.lineTo(x, y + ry); }
    ctx.stroke();
  }
  const sheen = ctx.createLinearGradient(x - rx, y, x + rx, y);
  sheen.addColorStop(0, 'rgba(0,0,0,0.22)');
  sheen.addColorStop(0.42, 'rgba(255,255,255,0.20)');
  sheen.addColorStop(1, 'rgba(0,0,0,0.26)');
  ctx.fillStyle = sheen;
  ctx.fillRect(x - rx, y - ry, rx * 2, ry * 2);
  ctx.restore();
  fillRR(ctx, x - rx * 0.34, y - ry - 5, rx * 0.68, 8, 3, '#5b3a22');
  fillRR(ctx, x - rx * 0.34, y + ry - 3, rx * 0.68, 8, 3, '#5b3a22');
  line(ctx, x, y + ry + 5, x, y + ry + 20, '#c94f3d', 2.5);
  for (const dx of [-5, 0, 5]) line(ctx, x + dx * 0.4, y + ry + 19, x + dx, y + ry + 34, '#e8b64c', 2);
}

// One leaf: a pointed oval with a centre vein, rotated to `angle`.
export function leaf(ctx, x, y, len, wid, angle, colour, vein = 'rgba(0,0,0,0.18)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(wid, -len * 0.45, 0, -len);
  ctx.quadraticCurveTo(-wid, -len * 0.45, 0, 0);
  ctx.fill();
  line(ctx, 0, -3, 0, -len + 4, vein, 1.4);
  ctx.restore();
}

// A five-point star centred on (x, y).
export function star(ctx, x, y, r, colour, rot = -Math.PI / 2) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = rot + (i * Math.PI) / 5;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

// A sitting cat silhouette, tail curled round its paws.
export function sittingCat(ctx, x, y, s, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath(); // haunch and chest
  ctx.ellipse(x, y, 15 * s, 18 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  disc(ctx, x + 2 * s, y - 22 * s, 11 * s, colour); // head
  poly(ctx, [[x - 8 * s, y - 29 * s], [x - 6 * s, y - 40 * s], [x + 1 * s, y - 31 * s]], colour);
  poly(ctx, [[x + 4 * s, y - 31 * s], [x + 11 * s, y - 40 * s], [x + 13 * s, y - 28 * s]], colour);
  ctx.strokeStyle = colour; // tail sweeping round the front
  ctx.lineWidth = 5 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 13 * s, y + 12 * s);
  ctx.quadraticCurveTo(x - 24 * s, y + 20 * s, x - 4 * s, y + 20 * s);
  ctx.quadraticCurveTo(x + 12 * s, y + 20 * s, x + 17 * s, y + 12 * s);
  ctx.stroke();
  line(ctx, x + 8 * s, y + 2 * s, x + 9 * s, y + 17 * s, colour, 6 * s); // front leg
}
