// game.js — Lantern Market state, input, timer, hints and markers.
// The pictures come from scene-paint.js, the level data from
// differences.js; this file owns everything that changes while you play:
// which differences are found, the clock, score, mistakes, hint pulses,
// sparkle bursts, and the win / time-up overlay.
//
// Screenshot states (deterministic, for shots.json):
//   ?shot=cover&seed=1  scene 1 mid-game, 3 marked, 4 still hiding
//   ?shot=play&seed=1   scene 2 mid-game, 4 marked, hint ring showing
//   ?shot=win&seed=1    scene 1 complete, every difference ringed

import { LEVELS, SCENE_W, SCENE_H, levelDiffs } from './differences.js';
import { drawScene } from './scene-paint.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// Panel geometry inside the 1240x484 canvas.
const LEFT_X = 8;
const RIGHT_X = 1240 - 8 - SCENE_W;
const PANEL_Y = 12;

const el = (id) => document.getElementById(id);
const ui = {
  sceneName: el('scene-name'),
  remaining: el('remaining'),
  time: el('time'),
  score: el('score'),
  mistakes: el('mistakes'),
  hints: el('hints'),
  timerBar: el('timer-bar'),
  dots: el('dots'),
  message: el('message'),
  overlay: el('overlay'),
  overlayTitle: el('overlay-title'),
  overlayText: el('overlay-text'),
  overlayButton: el('overlay-button'),
  hintBtn: el('hint-btn'),
  restartBtn: el('restart-btn'),
};

const state = {
  level: 0,
  diffs: [],
  found: new Set(),
  timeLeft: 0,
  timeTotal: 0,
  score: 0,
  mistakes: 0,
  hintsLeft: 0,
  playing: false,
  frozen: false, // screenshot states: clock stopped, scene posed
  hint: null, // { diff, until }
  sparkles: [], // { x, y, born, panelX }
  wrongMarks: [], // { x, y, born, panelX }
  shakeUntil: 0,
  lastTick: 0,
};

function startLevel(index, keepScore = true) {
  state.level = index;
  state.diffs = levelDiffs(index);
  state.found = new Set();
  state.timeTotal = LEVELS[index].time;
  state.timeLeft = LEVELS[index].time;
  state.hintsLeft = LEVELS[index].hints;
  state.mistakes = 0;
  if (!keepScore) state.score = 0;
  state.playing = true;
  state.hint = null;
  state.sparkles = [];
  state.wrongMarks = [];
  ui.overlay.hidden = true;
  ui.sceneName.textContent = LEVELS[index].name;
  ui.message.textContent =
    `Find ${state.diffs.length} differences. Click either picture — wrong clicks cost 5 seconds!`;
  document.querySelectorAll('.level-btn').forEach((b) => {
    b.classList.toggle('active', Number(b.dataset.level) === index);
  });
  buildDots();
  refreshHud();
}

function buildDots() {
  ui.dots.innerHTML = '';
  for (const d of state.diffs) {
    const dot = document.createElement('span');
    dot.className = 'dot' + (state.found.has(d.id) ? ' found' : '');
    dot.title = state.found.has(d.id) ? d.label : 'still hiding…';
    ui.dots.appendChild(dot);
  }
}

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function refreshHud() {
  const remaining = state.diffs.length - state.found.size;
  ui.remaining.textContent = remaining;
  ui.time.textContent = fmtTime(state.timeLeft);
  ui.time.classList.toggle('low', state.timeLeft <= 30 && state.playing);
  ui.score.textContent = state.score;
  ui.mistakes.textContent = state.mistakes;
  ui.hints.textContent = state.hintsLeft;
  const frac = state.timeTotal ? state.timeLeft / state.timeTotal : 0;
  ui.timerBar.style.width = `${Math.max(0, Math.min(1, frac)) * 100}%`;
  ui.timerBar.classList.toggle('low', state.timeLeft <= 30);
  ui.hintBtn.disabled = !state.playing || state.hintsLeft <= 0 || remaining === 0;
}

// --- marking ---------------------------------------------------------------

function burst(panelX, x, y) {
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    state.sparkles.push({
      panelX, x, y, born: performance.now(),
      vx: Math.cos(a) * (0.6 + (i % 4) * 0.35),
      vy: Math.sin(a) * (0.6 + (i % 4) * 0.35) - 0.4,
    });
  }
}

function markFound(diff) {
  state.found.add(diff.id);
  const gained = 100 + Math.round(state.timeLeft / 3);
  state.score += gained;
  burst(LEFT_X, diff.x, diff.y);
  burst(RIGHT_X, diff.x, diff.y);
  const remaining = state.diffs.length - state.found.size;
  ui.message.textContent = remaining
    ? `✓ Found it — ${diff.label}! +${gained} · ${remaining} to go.`
    : `✓ Found it — ${diff.label}! That was the last one!`;
  buildDots();
  refreshHud();
  if (remaining === 0) winLevel();
}

function winLevel() {
  state.playing = false;
  const bonus = Math.round(state.timeLeft) * 5;
  state.score += bonus;
  const last = state.level === LEVELS.length - 1;
  ui.overlayTitle.textContent = last ? '🎉 Market Master!' : '🏮 Scene complete!';
  ui.overlayText.textContent = last
    ? `Every difference in all three scenes found. Final score ${state.score} ` +
      `(time bonus +${bonus}, ${state.mistakes} mistakes this scene).`
    : `All ${state.diffs.length} differences found with ${fmtTime(state.timeLeft)} to spare. ` +
      `Time bonus +${bonus} · score ${state.score}. The next scene hides more…`;
  ui.overlayButton.textContent = last ? 'Play again ↺' : 'Next scene →';
  ui.overlay.hidden = false;
  refreshHud();
}

function timeUp() {
  state.playing = false;
  const remaining = state.diffs.length - state.found.size;
  ui.overlayTitle.textContent = '⏰ Time up!';
  ui.overlayText.textContent =
    `${remaining} difference${remaining === 1 ? '' : 's'} stayed hidden in ` +
    `${LEVELS[state.level].name}. Score ${state.score} — try the scene again?`;
  ui.overlayButton.textContent = 'Try again ↺';
  ui.overlay.hidden = false;
  refreshHud();
}

function wrongClick(panelX, x, y) {
  state.mistakes += 1;
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.shakeUntil = performance.now() + 320;
  state.wrongMarks.push({ panelX, x, y, born: performance.now() });
  ui.message.textContent = '✗ Nothing different there — minus 5 seconds!';
  refreshHud();
  if (state.timeLeft <= 0) timeUp();
}

canvas.addEventListener('pointerdown', (event) => {
  if (!state.playing || state.frozen) return;
  const rect = canvas.getBoundingClientRect();
  const cx = ((event.clientX - rect.left) / rect.width) * canvas.width;
  const cy = ((event.clientY - rect.top) / rect.height) * canvas.height;
  const panelX = cx < canvas.width / 2 ? LEFT_X : RIGHT_X;
  const x = cx - panelX;
  const y = cy - PANEL_Y;
  if (x < 0 || x > SCENE_W || y < 0 || y > SCENE_H) return;
  const hit = state.diffs.find(
    (d) => !state.found.has(d.id) && Math.hypot(d.x - x, d.y - y) <= d.r + 12,
  );
  if (hit) markFound(hit);
  else wrongClick(panelX, x, y);
});

// --- hint ------------------------------------------------------------------

function useHint() {
  if (!state.playing || state.hintsLeft <= 0) return;
  const hidden = state.diffs.filter((d) => !state.found.has(d.id));
  if (!hidden.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 50);
  // Point at the longest-hidden-feeling one: first in level order.
  state.hint = { diff: hidden[0], until: performance.now() + 2600 };
  ui.message.textContent =
    `💡 A ring pulses around one hiding place… (−50, ${state.hintsLeft} hint${state.hintsLeft === 1 ? '' : 's'} left)`;
  refreshHud();
}

ui.hintBtn.addEventListener('click', useHint);
ui.restartBtn.addEventListener('click', () => startLevel(state.level));
ui.overlayButton.addEventListener('click', () => {
  const won = state.found.size === state.diffs.length;
  if (won && state.level < LEVELS.length - 1) startLevel(state.level + 1);
  else if (won) startLevel(0, false);
  else startLevel(state.level);
});
document.querySelectorAll('.level-btn').forEach((b) => {
  b.addEventListener('click', () => startLevel(Number(b.dataset.level), false));
});

window.addEventListener('keydown', (event) => {
  const k = event.key.toLowerCase();
  if (k === 'h') useHint();
  else if (k === 'r') startLevel(state.level);
  else if (k >= '1' && k <= '3') startLevel(Number(k) - 1, false);
});

// --- drawing ---------------------------------------------------------------

function drawMarker(panelX, diff, t) {
  const x = panelX + diff.x;
  const y = PANEL_Y + diff.y;
  const pulse = 1 + 0.05 * Math.sin(t / 240 + diff.x);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, (diff.r + 6) * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffe066';
  ctx.lineWidth = 5;
  ctx.shadowColor = 'rgba(255,179,71,0.9)';
  ctx.shadowBlur = 14;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, (diff.r + 6) * pulse, 0, Math.PI * 2);
  ctx.strokeStyle = '#e8434f';
  ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  ctx.stroke();
  ctx.restore();
  // Little tick badge at the ring's top-right.
  const bx = x + (diff.r + 4) * 0.72;
  const by = y - (diff.r + 4) * 0.72;
  ctx.beginPath();
  ctx.arc(bx, by, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#2fbf71';
  ctx.fill();
  ctx.strokeStyle = '#fff6d8';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 5, by);
  ctx.lineTo(bx - 1.5, by + 4);
  ctx.lineTo(bx + 5.5, by - 4.5);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
}

function drawHintRing(panelX, diff, t) {
  const x = panelX + diff.x;
  const y = PANEL_Y + diff.y;
  for (let i = 0; i < 2; i++) {
    const phase = ((t / 650) + i * 0.5) % 1;
    ctx.beginPath();
    ctx.arc(x, y, 26 + phase * 64, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(126,240,201,${0.85 * (1 - phase)})`;
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.beginPath();
  ctx.arc(x, y, 30, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(126,240,201,0.9)';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawFx(t) {
  state.sparkles = state.sparkles.filter((s) => t - s.born < 750);
  for (const s of state.sparkles) {
    const age = (t - s.born) / 16.7;
    const x = s.panelX + s.x + s.vx * age * 2.2;
    const y = PANEL_Y + s.y + s.vy * age * 2.2 + age * age * 0.05;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(age * 0.3);
    ctx.globalAlpha = Math.max(0, 1 - (t - s.born) / 750);
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 ? 2 : 6;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  state.wrongMarks = state.wrongMarks.filter((m) => t - m.born < 650);
  for (const m of state.wrongMarks) {
    const x = m.panelX + m.x;
    const y = PANEL_Y + m.y;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - (t - m.born) / 650);
    ctx.strokeStyle = '#ff5e5e';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 13, y - 13); ctx.lineTo(x + 13, y + 13);
    ctx.moveTo(x + 13, y - 13); ctx.lineTo(x - 13, y + 13);
    ctx.stroke();
    ctx.restore();
  }
}

function frame(t) {
  const dt = state.lastTick ? (t - state.lastTick) / 1000 : 0;
  state.lastTick = t;
  if (state.playing && !state.frozen) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      refreshHud();
      timeUp();
    } else if (Math.floor(state.timeLeft * 4) !== Math.floor((state.timeLeft + dt) * 4)) {
      refreshHud();
    }
  }

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  if (t < state.shakeUntil) {
    const k = (state.shakeUntil - t) / 320;
    ctx.translate(Math.sin(t / 22) * 7 * k, 0);
  }
  const active = new Set(state.diffs.map((d) => d.id));
  drawScene(ctx, LEFT_X, PANEL_Y, LEVELS[state.level], active, false, t);
  drawScene(ctx, RIGHT_X, PANEL_Y, LEVELS[state.level], active, true, t);

  // Panel captions.
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(20,16,42,0.72)';
  ctx.beginPath();
  ctx.roundRect(LEFT_X + 12, PANEL_Y + 12, 92, 26, 8);
  ctx.roundRect(RIGHT_X + 12, PANEL_Y + 12, 112, 26, 8);
  ctx.fill();
  ctx.fillStyle = '#ffe9a3';
  ctx.fillText('ORIGINAL', LEFT_X + 22, PANEL_Y + 30);
  ctx.fillText('SPOT IT →', RIGHT_X + 22, PANEL_Y + 30);

  for (const d of state.diffs) {
    if (!state.found.has(d.id)) continue;
    drawMarker(LEFT_X, d, t);
    drawMarker(RIGHT_X, d, t);
  }
  if (state.hint && t < state.hint.until) {
    drawHintRing(LEFT_X, state.hint.diff, t);
    drawHintRing(RIGHT_X, state.hint.diff, t);
  }
  drawFx(t);
  ctx.restore();
  requestAnimationFrame(frame);
}

// --- boot / screenshot poses -------------------------------------------------

function pose(shot) {
  state.frozen = true;
  if (shot === 'cover') {
    startLevel(0, false);
    state.found = new Set(state.diffs.slice(0, 3).map((d) => d.id));
    state.score = 412;
    state.timeLeft = 107;
    state.mistakes = 1;
    ui.message.textContent = '✓ Found it — the tea sign now says soup! 4 still hiding…';
  } else if (shot === 'play') {
    startLevel(1, false);
    state.found = new Set(state.diffs.slice(0, 4).map((d) => d.id));
    state.score = 980;
    state.timeLeft = 96;
    state.mistakes = 2;
    state.hintsLeft = 2;
    state.hint = { diff: state.diffs[4], until: Number.MAX_SAFE_INTEGER };
    ui.message.textContent = '💡 A ring pulses around one hiding place… 6 to go.';
  } else if (shot === 'win') {
    startLevel(0, false);
    state.found = new Set(state.diffs.map((d) => d.id));
    state.score = 1235;
    state.timeLeft = 64;
    state.mistakes = 1;
    buildDots();
    winLevel();
    ui.message.textContent = 'Every difference ringed — scene complete!';
  }
  state.playing = shot !== 'win';
  buildDots();
  refreshHud();
}

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot === 'cover' || shot === 'play' || shot === 'win') pose(shot);
else startLevel(0, false);
requestAnimationFrame(frame);
