// Lantern Row — a spot-the-difference game in three hand-painted scenes.
// This file owns the game state, the frame loop, the HUD and every overlay;
// the pictures themselves live in scene-market/greenhouse/station.js.
import { LEVELS, PANEL_W, PANEL_H } from './scenes.js';
import { paintMarket } from './scene-market.js';
import { paintGreenhouse } from './scene-greenhouse.js';
import { paintStation } from './scene-station.js';
import { SoundBank } from './audio.js';
import { canvasPoint, hitDifference, locateInPanels, wireKeyboard } from './input.js';
import { disc, fillRR, glow, line, rr, star } from './paint-helpers.js';

const W = 1280;
const H = 720;
const PANELS = [{ x: 40, y: 112 }, { x: 656, y: 112 }];
const PAINTERS = [paintMarket, paintGreenhouse, paintStation];
const GOLD = '#ffc46e';
const CREAM = '#f6ecd4';
const INK = '#241740';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const sound = new SoundBank();
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const game = {
  state: 'title', // title | playing | paused | levelComplete | gameComplete
  levelIndex: 0,
  found: new Set(),
  foundAt: new Map(),
  mistakes: 0,
  hintsLeft: 3,
  hintsUsed: 0,
  score: 0,
  combo: 0,
  lastFindAt: -Infinity,
  elapsed: 0,
  penalty: 0,
  bestStars: [0, 0, 0],
  bestScores: [0, 0, 0],
  lastStars: 0,
  lastTimeBonus: 0,
  toast: null,
  wrongMarks: [],
  hintPulse: null,
  floaters: [],
  confetti: [],
  shakeUntil: 0,
  ring: { x: PANELS[0].x + PANEL_W / 2, y: PANELS[0].y + PANEL_H / 2, shown: false },
  mouse: { x: -99, y: -99 },
  completedAt: 0,
};

function level() { return LEVELS[game.levelIndex]; }
function remaining() { return level().differences.length - game.found.size; }
function totalScore() { return game.bestScores.reduce((a, b) => a + b, 0); }
function announce(text) { statusEl.textContent = text; }
function fmtTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function startLevel(index) {
  game.levelIndex = index;
  game.state = 'playing';
  game.found = new Set();
  game.foundAt = new Map();
  game.mistakes = 0;
  game.hintsLeft = level().hints;
  game.hintsUsed = 0;
  game.score = 0;
  game.combo = 0;
  game.lastFindAt = -Infinity;
  game.elapsed = 0;
  game.penalty = 0;
  game.toast = null;
  game.wrongMarks = [];
  game.hintPulse = null;
  game.floaters = [];
  game.ring = { x: PANELS[0].x + PANEL_W / 2, y: PANELS[0].y + PANEL_H / 2, shown: false };
  announce(`${level().name}. Find ${level().differences.length} differences.`);
  if (!shotMode) sound.startMusic();
}

function starsFor(time, mistakes, hintsUsed, par) {
  if (time <= par && mistakes + hintsUsed <= 2) return 3;
  if (time <= par * 1.9 && mistakes <= 7) return 2;
  return 1;
}

function completeLevel(now) {
  const total = game.elapsed + game.penalty;
  game.lastTimeBonus = Math.max(0, Math.round((level().parSeconds - total) * 2));
  game.score += game.lastTimeBonus;
  game.lastStars = starsFor(total, game.mistakes, game.hintsUsed, level().parSeconds);
  game.bestStars[game.levelIndex] = Math.max(game.bestStars[game.levelIndex], game.lastStars);
  game.bestScores[game.levelIndex] = Math.max(game.bestScores[game.levelIndex], game.score);
  game.completedAt = now;
  const isLast = game.levelIndex === LEVELS.length - 1;
  game.state = isLast ? 'gameComplete' : 'levelComplete';
  sound.fanfare(isLast);
  burstConfetti();
  announce(isLast ? 'You finished every scene.' : `${level().name} complete.`);
}

function guess(side, x, y, now) {
  if (game.state !== 'playing') return 'ignored';
  sound.wake();
  const hit = hitDifference(level().differences, game.found, x, y);
  if (hit) {
    game.combo = now - game.lastFindAt < 12000 ? game.combo + 1 : 0;
    game.lastFindAt = now;
    const points = 100 + game.combo * 10;
    game.score += points;
    game.found.add(hit.id);
    game.foundAt.set(hit.id, now);
    if (game.hintPulse && game.hintPulse.diff.id === hit.id) game.hintPulse = null;
    game.toast = { text: `Found: ${hit.label}`, until: now + 2600 };
    game.floaters.push({ x: PANELS[side].x + hit.x, y: PANELS[side].y + hit.y - 14, text: `+${points}`, born: now });
    sound.found(game.combo);
    announce(`${hit.label}. ${remaining()} left to find.`);
    if (remaining() === 0) completeLevel(now);
    return 'found';
  }
  // A click on an already-found ring is forgiven; anywhere else costs.
  const already = level().differences.some(
    (d) => game.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r);
  if (already) return 'already';
  game.mistakes++;
  game.combo = 0;
  game.penalty += 5;
  game.score = Math.max(0, game.score - 25);
  game.wrongMarks.push({ side, x, y, born: now });
  game.shakeUntil = now + 260;
  game.toast = { text: 'Not a difference — 5 seconds added', until: now + 1800 };
  sound.wrong();
  announce('Not a difference. Five seconds added.');
  return 'wrong';
}

function useHint(now) {
  if (game.state !== 'playing') return false;
  sound.wake();
  if (game.hintsLeft <= 0) {
    game.toast = { text: 'No hints left in this scene', until: now + 1800 };
    return false;
  }
  const hidden = level().differences.filter((d) => !game.found.has(d.id));
  if (!hidden.length) return false;
  const diff = hidden[Math.floor(Math.random() * hidden.length)];
  game.hintsLeft--;
  game.hintsUsed++;
  game.score = Math.max(0, game.score - 50);
  game.hintPulse = { diff, until: now + 2200 };
  sound.hint();
  announce('A hint is pulsing on both pictures.');
  return true;
}

function burstConfetti() {
  const colours = ['#ffc46e', '#ff7d6b', '#7fd8c9', '#b58ad6', '#ffe29a'];
  game.confetti = Array.from({ length: 130 }, (_, i) => ({
    x: Math.random() * W,
    y: -30 - Math.random() * 260,
    vx: -26 + Math.random() * 52,
    vy: 90 + Math.random() * 130,
    size: 5 + Math.random() * 7,
    rot: Math.random() * Math.PI,
    vr: -3 + Math.random() * 6,
    colour: colours[i % colours.length],
  }));
}

// ---------- buttons ----------
function buttons() {
  const list = [];
  const add = (id, x, y, w, h, label, enabled = true) => list.push({ id, x, y, w, h, label, enabled });
  if (game.state === 'playing' || game.state === 'paused') {
    add('hint', 40, 634, 196, 56, `Hint (H)  × ${game.hintsLeft}`, game.state === 'playing' && game.hintsLeft > 0);
    add('pause', 252, 634, 150, 56, game.state === 'paused' ? 'Resume (P)' : 'Pause (P)');
    add('restart', 418, 634, 160, 56, 'Restart (R)');
    add('sound', 1074, 634, 166, 56, sound.muted ? 'Sound: off (M)' : 'Sound: on (M)');
  }
  if (game.state === 'title') {
    add('play', W / 2 - 150, 512, 300, 62, 'Start hunting');
    LEVELS.forEach((lv, i) => add(`level-${i}`, 250 + i * 272, 402, 236, 84, lv.name));
  }
  if (game.state === 'paused') {
    add('resume', W / 2 - 140, 356, 280, 58, 'Resume');
    add('restart2', W / 2 - 140, 428, 280, 58, 'Restart scene');
    add('menu', W / 2 - 140, 500, 280, 58, 'Back to menu');
  }
  if (game.state === 'levelComplete') {
    add('next', W / 2 - 280, 500, 264, 60, 'Next scene →');
    add('replay', W / 2 + 16, 500, 264, 60, 'Replay scene');
    add('menu', W / 2 - 110, 578, 220, 50, 'Menu');
  }
  if (game.state === 'gameComplete') {
    add('again', W / 2 - 280, 524, 264, 60, 'Play again');
    add('menu', W / 2 + 16, 524, 264, 60, 'Menu');
  }
  return list;
}

function pressButton(id, now) {
  sound.wake();
  sound.click();
  if (id === 'play') startLevel(0);
  else if (id.startsWith('level-')) startLevel(Number(id.slice(6)));
  else if (id === 'hint') useHint(now);
  else if (id === 'pause' || id === 'resume') togglePause();
  else if (id === 'restart' || id === 'restart2' || id === 'replay') startLevel(game.levelIndex);
  else if (id === 'next') startLevel(game.levelIndex + 1);
  else if (id === 'again') startLevel(0);
  else if (id === 'sound') { sound.toggleMute(); }
  else if (id === 'menu') { game.state = 'title'; sound.stopMusic(); }
}

function togglePause() {
  if (game.state === 'playing') { game.state = 'paused'; announce('Paused.'); }
  else if (game.state === 'paused') { game.state = 'playing'; announce('Resumed.'); }
}

// ---------- drawing ----------
function drawBackdrop() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#2b1b3d');
  g.addColorStop(0.55, '#1e1230');
  g.addColorStop(1, '#150c22');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // faint paper lanterns strung across the header
  const colours = ['#e04a3a', '#f08a3c', '#e8b64c', '#2fa8a0', '#b58ad6'];
  for (let i = 0; i < 16; i++) {
    const x = 46 + i * 80;
    const y = 8 + Math.sin(i * 1.7) * 4;
    ctx.globalAlpha = 0.16;
    glow(ctx, x, y, 26, 'rgba(255,190,110,0.8)');
    ctx.globalAlpha = 0.5;
    ctx.fillStyle = colours[i % colours.length];
    ctx.beginPath();
    ctx.ellipse(x, y, 11, 13, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function text(str, x, y, { size = 20, colour = CREAM, font = 'Georgia, serif', align = 'left', weight = 'bold' } = {}) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function drawHeader(now) {
  text('LANTERN ROW', 42, 34, { size: 17, colour: GOLD });
  text(`${game.levelIndex + 1} · ${level().name}`, 42, 66, { size: 27 });
  text(level().subtitle, 42, 92, { size: 15, colour: 'rgba(246,236,212,0.65)', weight: 'normal', font: 'system-ui, sans-serif' });

  // the counter the whole game hangs on
  const left = remaining();
  const pillW = 340;
  fillRR(ctx, W / 2 - pillW / 2, 18, pillW, 64, 32, 'rgba(255,196,110,0.14)');
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  rr(ctx, W / 2 - pillW / 2, 18, pillW, 64, 32);
  ctx.stroke();
  const pulse = 1 + Math.sin(now / 320) * 0.03;
  ctx.save();
  ctx.translate(W / 2, 50);
  ctx.scale(pulse, pulse);
  text(left === 0 ? 'All found!' : `${left} left to find`, 0, 0, { size: 34, colour: '#ffe2a8', align: 'center' });
  ctx.restore();
  // progress dots under the counter
  const total = level().differences.length;
  for (let i = 0; i < total; i++) {
    const x = W / 2 + (i - (total - 1) / 2) * 26;
    disc(ctx, x, 96, 7, i < game.found.size ? GOLD : 'rgba(246,236,212,0.22)');
    if (i < game.found.size) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x - 3.4, 96);
      ctx.lineTo(x - 0.8, 99);
      ctx.lineTo(x + 3.8, 92.6);
      ctx.stroke();
    }
  }

  const time = game.elapsed + game.penalty;
  const overPar = time > level().parSeconds && game.state === 'playing';
  text(fmtTime(time), 1238, 36, { size: 27, align: 'right', colour: overPar ? '#ff9d8a' : CREAM, font: 'system-ui, sans-serif' });
  text(`Score ${game.score}   ·   Mistakes ${game.mistakes}`, 1238, 70,
    { size: 17, align: 'right', colour: 'rgba(246,236,212,0.8)', font: 'system-ui, sans-serif', weight: 'normal' });
  if (game.combo > 0 && game.state === 'playing') {
    text(`combo ×${game.combo + 1}`, 1238, 94, { size: 15, align: 'right', colour: GOLD, font: 'system-ui, sans-serif' });
  }
}

function drawPanel(side, now) {
  const p = PANELS[side];
  const shake = now < game.shakeUntil ? Math.sin(now / 18) * 4 * ((game.shakeUntil - now) / 260) : 0;
  ctx.save();
  ctx.translate(shake, 0);
  // frame and shadow
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, p.x - 4, p.y - 2, PANEL_W + 8, PANEL_H + 12, 16);
  ctx.fill();
  ctx.save();
  rr(ctx, p.x, p.y, PANEL_W, PANEL_H, 12);
  ctx.clip();
  ctx.translate(p.x, p.y);
  PAINTERS[game.levelIndex](ctx, side === 1);
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,196,110,0.75)';
  ctx.lineWidth = 2.5;
  rr(ctx, p.x, p.y, PANEL_W, PANEL_H, 12);
  ctx.stroke();
  // corner tag
  const tag = side === 0 ? 'ORIGINAL' : 'THE TWIN';
  fillRR(ctx, p.x + 12, p.y + 12, 104, 26, 13, 'rgba(20,12,34,0.72)');
  text(tag, p.x + 64, p.y + 26, { size: 13, colour: GOLD, align: 'center', font: 'system-ui, sans-serif' });
  drawMarkers(side, now);
  ctx.restore();
}

function ringMarker(x, y, r, now, born) {
  const age = Math.min(1, (now - born) / 320);
  const pop = 1 + Math.sin(age * Math.PI) * 0.35;
  const breathe = 1 + Math.sin(now / 380 + x) * 0.045;
  const rad = r * 0.72 * pop * breathe;
  glow(ctx, x, y, rad * 1.7, 'rgba(255,210,110,0.35)');
  ctx.strokeStyle = '#ffd76e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, rad, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(x, y, rad - 4, 0, Math.PI * 2);
  ctx.stroke();
  // tick badge at the ring's shoulder
  const bx = x + rad * 0.72;
  const by = y - rad * 0.72;
  disc(ctx, bx, by, 11, '#3fae6a');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 5, by);
  ctx.lineTo(bx - 1.4, by + 4);
  ctx.lineTo(bx + 5.4, by - 4.4);
  ctx.stroke();
}

function drawMarkers(side, now) {
  const p = PANELS[side];
  for (const d of level().differences) {
    if (game.found.has(d.id)) {
      ringMarker(p.x + d.x, p.y + d.y, d.r, now, game.foundAt.get(d.id) || 0);
    }
  }
  if (game.hintPulse && now < game.hintPulse.until) {
    const d = game.hintPulse.diff;
    const t = 1 - (game.hintPulse.until - now) / 2200;
    const rad = d.r * (1.5 - t * 0.75) + Math.sin(now / 90) * 4;
    ctx.strokeStyle = '#7fe8dc';
    ctx.lineWidth = 4;
    ctx.setLineDash([12, 9]);
    ctx.lineDashOffset = -now / 24;
    ctx.beginPath();
    ctx.arc(p.x + d.x, p.y + d.y, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const m of game.wrongMarks) {
    if (m.side !== side) continue;
    const age = (now - m.born) / 900;
    if (age >= 1) continue;
    ctx.globalAlpha = 1 - age;
    const x = p.x + m.x;
    const y = p.y + m.y;
    const s = 15 + age * 6;
    ctx.strokeStyle = '#ff5a46';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    line(ctx, x - s, y - s, x + s, y + s, '#ff5a46', 6);
    line(ctx, x + s, y - s, x - s, y + s, '#ff5a46', 6);
    ctx.globalAlpha = 1;
  }
}

function drawFooter(now) {
  // toast naming the latest find, centred above the buttons
  if (game.toast && now < game.toast.until && game.state === 'playing') {
    const label = game.toast.text;
    ctx.font = '600 17px system-ui, sans-serif';
    const w = Math.min(488, ctx.measureText(label).width + 40);
    fillRR(ctx, 826 - w / 2, 634, w, 56, 20, 'rgba(20,12,34,0.88)');
    ctx.strokeStyle = 'rgba(255,196,110,0.6)';
    ctx.lineWidth = 1.6;
    rr(ctx, 826 - w / 2, 634, w, 56, 20);
    ctx.stroke();
    text(label, 826, 663, { size: 17, align: 'center', font: 'system-ui, sans-serif', weight: '600' });
  } else if (game.state === 'playing') {
    text('Click either picture · arrows + Enter · H hint · P pause',
      826, 663, { size: 16, align: 'center', colour: 'rgba(246,236,212,0.55)', font: 'system-ui, sans-serif', weight: 'normal' });
  }
  for (const b of buttons()) {
    if (game.state !== 'playing' && game.state !== 'paused') break;
    drawButton(b);
  }
}

function drawButton(b, accent = false) {
  const hover = game.mouse.x >= b.x && game.mouse.x <= b.x + b.w &&
    game.mouse.y >= b.y && game.mouse.y <= b.y + b.h;
  ctx.globalAlpha = b.enabled ? 1 : 0.42;
  fillRR(ctx, b.x, b.y, b.w, b.h, 16, accent ? (hover ? '#e8a84c' : '#d9963c') : (hover ? 'rgba(255,196,110,0.26)' : 'rgba(255,196,110,0.12)'));
  ctx.strokeStyle = accent ? '#ffe2a8' : 'rgba(255,196,110,0.65)';
  ctx.lineWidth = 2;
  rr(ctx, b.x, b.y, b.w, b.h, 16);
  ctx.stroke();
  text(b.label, b.x + b.w / 2, b.y + b.h / 2 + 1, {
    size: b.h > 70 ? 21 : 19, align: 'center',
    colour: accent ? '#2b1b3d' : CREAM, font: 'system-ui, sans-serif', weight: '700',
  });
  ctx.globalAlpha = 1;
}

function drawStars(cx, cy, count, size, now, animateFrom = 0) {
  for (let i = 0; i < 3; i++) {
    const x = cx + (i - 1) * (size * 2.5);
    const born = animateFrom + i * 260;
    const pop = animateFrom ? Math.max(0, Math.min(1, (now - born) / 300)) : 1;
    const s = size * (0.4 + 0.6 * pop) * (i < count ? 1 : 0.92);
    if (i < count && pop > 0) glow(ctx, x, cy, s * 2.1, 'rgba(255,210,110,0.45)');
    star(ctx, x, cy, s, i < count && pop > 0 ? '#ffd76e' : 'rgba(246,236,212,0.20)');
  }
}

function overlayCard(x, y, w, h) {
  ctx.fillStyle = 'rgba(12,7,22,0.62)';
  ctx.fillRect(0, 0, W, H);
  fillRR(ctx, x, y, w, h, 24, 'rgba(34,20,52,0.97)');
  ctx.strokeStyle = 'rgba(255,196,110,0.8)';
  ctx.lineWidth = 2.5;
  rr(ctx, x, y, w, h, 24);
  ctx.stroke();
}

function drawTitle(now) {
  ctx.fillStyle = 'rgba(12,7,22,0.55)';
  ctx.fillRect(0, 0, W, H);
  text('LANTERN ROW', W / 2, 150, { size: 76, align: 'center', colour: '#ffe2a8' });
  text('a spot-the-difference hunt in three scenes', W / 2, 202,
    { size: 23, align: 'center', colour: 'rgba(246,236,212,0.85)', weight: 'normal', font: 'system-ui, sans-serif' });
  const lines = [
    'Two pictures, almost twins. Click either one where they differ.',
    'Wrong guesses add 5 seconds. Hints pulse on both pictures.',
    'Mouse, or arrow keys + Enter. H for a hint, P to pause.',
  ];
  lines.forEach((s, i) => text(s, W / 2, 252 + i * 32,
    { size: 20, align: 'center', colour: CREAM, weight: 'normal', font: 'system-ui, sans-serif' }));
  for (const b of buttons()) {
    if (b.id.startsWith('level-')) {
      const i = Number(b.id.slice(6));
      drawButton({ ...b, label: '' });
      text(LEVELS[i].name, b.x + b.w / 2, b.y + 26, { size: 20, align: 'center' });
      text(`${LEVELS[i].differences.length} differences`, b.x + b.w / 2, b.y + 50,
        { size: 15, align: 'center', colour: 'rgba(246,236,212,0.7)', font: 'system-ui, sans-serif', weight: 'normal' });
      drawStars(b.x + b.w / 2, b.y + 70, game.bestStars[i], 9, now);
    } else if (b.id === 'play') {
      drawButton(b, true);
    }
  }
  if (totalScore() > 0) {
    text(`Best total score ${totalScore()}`, W / 2, 612,
      { size: 19, align: 'center', colour: GOLD, font: 'system-ui, sans-serif' });
  }
}

function drawPaused() {
  overlayCard(W / 2 - 230, 196, 460, 392);
  text('Paused', W / 2, 262, { size: 48, align: 'center', colour: '#ffe2a8' });
  text(`${level().name} · ${remaining()} left to find`, W / 2, 308,
    { size: 19, align: 'center', colour: 'rgba(246,236,212,0.8)', font: 'system-ui, sans-serif', weight: 'normal' });
  for (const b of buttons()) if (['resume', 'restart2', 'menu'].includes(b.id)) drawButton(b, b.id === 'resume');
}

function drawLevelComplete(now) {
  overlayCard(W / 2 - 320, 128, 640, 520);
  text(`${level().name} complete!`, W / 2, 196, { size: 44, align: 'center', colour: '#ffe2a8' });
  drawStars(W / 2, 262, game.lastStars, 30, now, game.completedAt + 250);
  const rows = [
    ['Time', fmtTime(game.elapsed + game.penalty)],
    ['Mistakes', String(game.mistakes)],
    ['Hints used', String(game.hintsUsed)],
    ['Time bonus', `+${game.lastTimeBonus}`],
    ['Scene score', String(game.score)],
  ];
  rows.forEach(([k, v], i) => {
    text(k, W / 2 - 190, 330 + i * 34, { size: 20, colour: 'rgba(246,236,212,0.75)', font: 'system-ui, sans-serif', weight: 'normal' });
    text(v, W / 2 + 190, 330 + i * 34, { size: 20, align: 'right', font: 'system-ui, sans-serif' });
  });
  for (const b of buttons()) if (['next', 'replay', 'menu'].includes(b.id)) drawButton(b, b.id === 'next');
}

function drawGameComplete(now) {
  overlayCard(W / 2 - 340, 104, 680, 556);
  text('Every difference found!', W / 2, 172, { size: 46, align: 'center', colour: '#ffe2a8' });
  text('The market, the glasshouse and the last train are yours.', W / 2, 216,
    { size: 19, align: 'center', colour: 'rgba(246,236,212,0.85)', font: 'system-ui, sans-serif', weight: 'normal' });
  LEVELS.forEach((lv, i) => {
    const y = 278 + i * 62;
    text(lv.name, W / 2 - 260, y, { size: 22 });
    drawStars(W / 2 + 40, y, game.bestStars[i], 15, now, game.completedAt + 250 + i * 200);
    text(String(game.bestScores[i]), W / 2 + 260, y, { size: 22, align: 'right', font: 'system-ui, sans-serif' });
  });
  line(ctx, W / 2 - 260, 462, W / 2 + 260, 462, 'rgba(255,196,110,0.5)', 2);
  text('Total score', W / 2 - 260, 494, { size: 24, colour: GOLD });
  text(String(totalScore()), W / 2 + 260, 494, { size: 30, align: 'right', colour: '#ffe2a8', font: 'system-ui, sans-serif' });
  for (const b of buttons()) if (['again', 'menu'].includes(b.id)) drawButton(b, b.id === 'again');
}

function drawCursor(now) {
  if (game.state !== 'playing') return;
  if (game.ring.shown) {
    const { x, y } = game.ring;
    ctx.strokeStyle = '#7fe8dc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(x, y, 22 + Math.sin(now / 200) * 2.5, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, x - 30, y, x - 12, y, '#7fe8dc', 3);
    line(ctx, x + 12, y, x + 30, y, '#7fe8dc', 3);
    line(ctx, x, y - 30, x, y - 12, '#7fe8dc', 3);
    line(ctx, x, y + 12, x, y + 30, '#7fe8dc', 3);
    disc(ctx, x, y, 3, '#7fe8dc');
  } else {
    const loc = locateInPanels(game.mouse, PANELS, PANEL_W, PANEL_H);
    if (loc) {
      ctx.strokeStyle = 'rgba(255,226,168,0.85)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(game.mouse.x, game.mouse.y, 17, 0, Math.PI * 2);
      ctx.stroke();
      disc(ctx, game.mouse.x, game.mouse.y, 2.4, 'rgba(255,226,168,0.9)');
    }
  }
}

function drawFloaters(now) {
  game.floaters = game.floaters.filter((f) => now - f.born < 1100);
  for (const f of game.floaters) {
    const t = (now - f.born) / 1100;
    ctx.globalAlpha = 1 - t;
    text(f.text, f.x, f.y - t * 46, { size: 26, align: 'center', colour: '#ffe2a8', font: 'system-ui, sans-serif' });
  }
  ctx.globalAlpha = 1;
}

function drawConfetti(dt) {
  for (const c of game.confetti) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += c.vr * dt;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.colour;
    ctx.fillRect(-c.size / 2, -c.size / 4, c.size, c.size / 2);
    ctx.restore();
  }
  game.confetti = game.confetti.filter((c) => c.y < H + 40);
}

// ---------- frame loop ----------
let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastFrame) / 1000);
  lastFrame = now;
  if (game.state === 'playing' && !shotMode) game.elapsed += dt;
  drawBackdrop();
  drawHeader(now);
  drawPanel(0, now);
  drawPanel(1, now);
  drawFooter(now);
  drawCursor(now);
  drawFloaters(now);
  if (game.state === 'title') drawTitle(now);
  else if (game.state === 'paused') drawPaused();
  else if (game.state === 'levelComplete') drawLevelComplete(now);
  else if (game.state === 'gameComplete') drawGameComplete(now);
  if (game.confetti.length) drawConfetti(shotMode ? 0.016 : dt);
  requestAnimationFrame(frame);
}

// ---------- input wiring ----------
canvas.addEventListener('pointermove', (event) => {
  game.mouse = canvasPoint(canvas, event);
});
canvas.addEventListener('pointerdown', (event) => {
  canvas.focus();
  const point = canvasPoint(canvas, event);
  game.mouse = point;
  const now = performance.now();
  for (const b of buttons()) {
    if (b.enabled && point.x >= b.x && point.x <= b.x + b.w && point.y >= b.y && point.y <= b.y + b.h) {
      pressButton(b.id, now);
      return;
    }
  }
  if (game.state === 'playing') {
    const loc = locateInPanels(point, PANELS, PANEL_W, PANEL_H);
    if (loc) guess(loc.side, loc.x, loc.y, now);
  }
});

wireKeyboard(window, {
  move(dx, dy, step) {
    if (game.state !== 'playing') return;
    game.ring.shown = true;
    game.ring.x = Math.max(PANELS[0].x + 6, Math.min(PANELS[1].x + PANEL_W - 6, game.ring.x + dx * step));
    game.ring.y = Math.max(PANELS[0].y + 6, Math.min(PANELS[0].y + PANEL_H - 6, game.ring.y + dy * step));
  },
  confirm() {
    const now = performance.now();
    sound.wake();
    if (game.state === 'title') startLevel(0);
    else if (game.state === 'levelComplete') startLevel(game.levelIndex + 1);
    else if (game.state === 'gameComplete') startLevel(0);
    else if (game.state === 'paused') togglePause();
    else if (game.state === 'playing' && game.ring.shown) {
      const loc = locateInPanels(game.ring, PANELS, PANEL_W, PANEL_H);
      if (loc) guess(loc.side, loc.x, loc.y, now);
      else game.toast = { text: 'Move the ring onto a picture first', until: now + 1600 };
    }
  },
  hint: () => useHint(performance.now()),
  pause: () => togglePause(),
  restart() { if (game.state !== 'title') startLevel(game.levelIndex); },
  mute() { sound.wake(); sound.toggleMute(); },
  switchSide() {
    if (game.state !== 'playing') return;
    game.ring.shown = true;
    const inLeft = game.ring.x < PANELS[1].x;
    game.ring.x += inLeft ? PANELS[1].x - PANELS[0].x : PANELS[0].x - PANELS[1].x;
  },
});

// ---------- screenshot staging (?shot=...) ----------
function stageShot(name) {
  const now = performance.now();
  const preFind = (count) => {
    level().differences.slice(0, count).forEach((d, i) => {
      game.found.add(d.id);
      game.foundAt.set(d.id, now - 900 - i * 120);
    });
  };
  if (name === 'cover') {
    startLevel(0);
    preFind(3);
    game.elapsed = 74;
    game.score = 330;
    game.toast = { text: 'Found: The hanging sign shows a different emblem', until: now + 60000 };
  } else if (name === 'greenhouse') {
    startLevel(1);
    preFind(2);
    game.elapsed = 96;
    game.score = 210;
    game.toast = { text: 'Found: A hanging fern is missing', until: now + 60000 };
  } else if (name === 'station') {
    startLevel(2);
    preFind(4);
    game.elapsed = 121;
    game.score = 460;
    game.toast = { text: 'Found: A passenger left the window', until: now + 60000 };
  } else if (name === 'complete') {
    startLevel(2);
    preFind(8);
    game.elapsed = 142;
    game.score = 940;
    game.bestStars = [3, 2, 3];
    game.bestScores = [880, 760, 940];
    game.state = 'gameComplete';
    game.completedAt = now - 4000;
    burstConfetti();
    game.confetti.forEach((c) => { c.y = Math.random() * 420; });
  } else if (name === 'title') {
    game.state = 'title';
  }
}

if (shotMode) stageShot(shotMode);
canvas.focus();
requestAnimationFrame(frame);

// A small handle for automated checks; harmless in normal play.
window.__lanternRow = {
  snapshot: () => ({
    state: game.state,
    levelIndex: game.levelIndex,
    found: [...game.found],
    remaining: remaining(),
    score: game.score,
    mistakes: game.mistakes,
    hintsLeft: game.hintsLeft,
    elapsed: game.elapsed,
    penalty: game.penalty,
    bestStars: [...game.bestStars],
    totalScore: totalScore(),
  }),
  differences: () => level().differences.map((d) => ({ ...d })),
  panels: PANELS,
  startLevel,
  guess: (side, x, y) => guess(side, x, y, performance.now()),
  useHint: () => useHint(performance.now()),
};
