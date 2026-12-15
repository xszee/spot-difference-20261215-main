// scene-paint.js — paints the Lantern Market picture.
// One function draws the whole scene into a 600x460 panel. It is called
// twice, once per panel; the right-hand call receives the set of active
// difference ids and quietly changes those details (see differences.js).
// Everything is deterministic — same stars, same cobbles, same flicker —
// so the ONLY differences between the panels are the intended ones.

import { SCENE_W, SCENE_H } from './differences.js';

const INK = '#1a1230';

// Small deterministic pseudo-random generator so both panels agree.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function rr(ctx, x, y, w, h, r, fill) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, stroke, width) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.stroke();
}

// A glowing paper lantern with ribs and a tassel.
function lantern(ctx, x, y, colour, t, scale = 1) {
  const glow = ctx.createRadialGradient(x, y, 2, x, y, 34 * scale);
  const flicker = 0.32 + 0.07 * Math.sin(t / 300 + x);
  glow.addColorStop(0, `rgba(255,196,96,${flicker})`);
  glow.addColorStop(1, 'rgba(255,196,96,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 36 * scale, y - 36 * scale, 72 * scale, 72 * scale);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 18, 0, 0, Math.PI * 2);
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.strokeStyle = 'rgba(26,18,48,0.55)';
  ctx.lineWidth = 1.4;
  for (const dx of [-9, -4.5, 0, 4.5, 9]) {
    ctx.beginPath();
    ctx.ellipse(0, 0, Math.max(2, 15 - Math.abs(dx) * 1.15), 18, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  rr(ctx, -6, -22, 12, 5, 2, '#8a5a2b');
  rr(ctx, -6, 17, 12, 5, 2, '#8a5a2b');
  line(ctx, 0, 22, 0, 30, '#e8b34b', 2);
  circle(ctx, 0, 33, 3, '#e8b34b');
  ctx.restore();
}

// A striped market awning with a scalloped edge.
function awning(ctx, x, y, w, colourA, colourB) {
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const sx = x + (w / stripes) * i;
    ctx.fillStyle = i % 2 ? colourA : colourB;
    ctx.beginPath();
    ctx.moveTo(sx, y + 26);
    ctx.lineTo(sx + 8, y);
    ctx.lineTo(sx + w / stripes + 8, y);
    ctx.lineTo(sx + w / stripes, y + 26);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(sx + w / stripes / 2, y + 26, w / stripes / 2, 0, Math.PI);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(26,18,48,0.35)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y + 24, w, 3);
}

function jar(ctx, x, y, colour, h = 34) {
  ctx.beginPath();
  ctx.moveTo(x - 11, y);
  ctx.quadraticCurveTo(x - 14, y - h * 0.55, x - 6, y - h + 6);
  ctx.lineTo(x + 6, y - h + 6);
  ctx.quadraticCurveTo(x + 14, y - h * 0.55, x + 11, y);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
  ctx.strokeStyle = 'rgba(26,18,48,0.5)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  rr(ctx, x - 8, y - h, 16, 7, 3, '#6b4423');
  ctx.beginPath();
  ctx.ellipse(x - 4, y - h * 0.45, 3, 8, 0.2, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.fill();
}

function shopper(ctx, x, y, coat, hat) {
  circle(ctx, x, y - 44, 10, '#e8b48c');
  ctx.beginPath();
  ctx.arc(x, y - 48, 11, Math.PI, 0);
  ctx.fillStyle = hat;
  ctx.fill();
  rr(ctx, x - 13, y - 52, 26, 4, 2, hat);
  ctx.beginPath();
  ctx.moveTo(x - 11, y);
  ctx.quadraticCurveTo(x - 13, y - 34, x, y - 36);
  ctx.quadraticCurveTo(x + 13, y - 34, x + 11, y);
  ctx.closePath();
  ctx.fillStyle = coat;
  ctx.fill();
  rr(ctx, x + 10, y - 22, 13, 16, 3, '#c98a4b');
}

export function drawScene(ctx, ox, oy, level, activeIds, isRight, t) {
  const pal = level.palette;
  const changed = (id) => isRight && activeIds.has(id);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.beginPath();
  ctx.roundRect(0, 0, SCENE_W, SCENE_H, 14);
  ctx.clip();

  // --- sky, stars, moon -------------------------------------------------
  const sky = ctx.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, pal.skyTop);
  sky.addColorStop(1, pal.skyBottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);

  const rnd = seeded(20261215);
  for (let i = 0; i < 90; i++) {
    const sx = rnd() * SCENE_W;
    const sy = rnd() * 190;
    const sr = 0.8 + rnd() * 1.6;
    ctx.globalAlpha = 0.35 + rnd() * 0.6;
    circle(ctx, sx, sy, sr, '#fff6d8');
  }
  ctx.globalAlpha = 1;
  // The one bright star that can go out.
  if (!changed('star')) {
    ctx.save();
    ctx.translate(96, 52);
    ctx.fillStyle = '#ffe9a3';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const r = i % 2 ? 4 : 13;
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Moon: crescent normally, full when changed.
  const moonGlow = ctx.createRadialGradient(512, 58, 8, 512, 58, 62);
  moonGlow.addColorStop(0, 'rgba(255,240,190,0.5)');
  moonGlow.addColorStop(1, 'rgba(255,240,190,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(446, -6, 132, 132);
  circle(ctx, 512, 58, 29, '#f7e7b4');
  circle(ctx, 502, 50, 5, '#e3cd8f');
  circle(ctx, 522, 68, 4, '#e3cd8f');
  if (!changed('moon')) circle(ctx, 528, 46, 25, pal.skyTop);

  // Birds and a kite.
  const bird = (x, y, s) => {
    ctx.beginPath();
    ctx.arc(x - 8 * s, y, 8 * s, Math.PI * 1.15, Math.PI * 1.95);
    ctx.arc(x + 8 * s, y, 8 * s, Math.PI * 1.05, Math.PI * 1.85);
    ctx.strokeStyle = '#14102a';
    ctx.lineWidth = 2.4 * s;
    ctx.stroke();
  };
  bird(206, 58, 1);
  if (!changed('bird')) bird(238, 66, 1.15);
  bird(272, 50, 0.85);
  const kiteColour = changed('kite') ? '#3ec6b8' : '#ff5e7a';
  tri(ctx, 356, 58, 378, 84, 356, 84, kiteColour);
  tri(ctx, 356, 58, 334, 84, 356, 84, '#ffb347');
  tri(ctx, 356, 84, 378, 84, 356, 112, kiteColour);
  tri(ctx, 356, 84, 334, 84, 356, 112, '#7a5fd0');
  ctx.beginPath();
  ctx.moveTo(356, 112);
  ctx.quadraticCurveTo(344, 132, 358, 150);
  ctx.strokeStyle = 'rgba(255,246,216,0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  for (const [bx, by] of [[350, 124], [356, 140]]) tri(ctx, bx - 6, by, bx + 6, by, bx, by + 7, '#ffe9a3');

  // --- hills and back buildings ----------------------------------------
  ctx.beginPath();
  ctx.moveTo(0, 210);
  ctx.quadraticCurveTo(120, 150, 260, 196);
  ctx.quadraticCurveTo(420, 146, 600, 200);
  ctx.lineTo(600, 320);
  ctx.lineTo(0, 320);
  ctx.closePath();
  ctx.fillStyle = pal.hill;
  ctx.fill();

  const house = (x, y, w, h, wall, roof) => {
    rr(ctx, x, y, w, h, 3, wall);
    tri(ctx, x - 6, y + 4, x + w / 2, y - 30, x + w + 6, y + 4, roof);
  };
  house(18, 168, 92, 140, '#4a3560', '#2e2148');
  house(478, 158, 108, 150, '#503a5e', '#33234e');
  house(120, 186, 76, 122, '#42305a', '#2a1f45');
  house(392, 184, 74, 124, '#46335c', '#2c2147');

  // Chimney and its smoke puffs.
  rr(ctx, 46, 126, 16, 34, 2, '#5e4468');
  if (!changed('smoke')) {
    ctx.fillStyle = 'rgba(230,225,245,0.75)';
    circle(ctx, 54, 116, 9, 'rgba(230,225,245,0.8)');
    circle(ctx, 62, 100, 12, 'rgba(230,225,245,0.6)');
    circle(ctx, 74, 82, 15, 'rgba(230,225,245,0.42)');
  }

  // Windows, most of them lit.
  const win = (x, y, lit) => {
    rr(ctx, x, y, 20, 26, 3, lit ? '#ffd98a' : '#241a3e');
    ctx.strokeStyle = 'rgba(26,18,48,0.7)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, 20, 26);
    line(ctx, x + 10, y, x + 10, y + 26, 'rgba(26,18,48,0.7)', 2);
    line(ctx, x, y + 13, x + 20, y + 13, 'rgba(26,18,48,0.7)', 2);
  };
  win(36, 196, true); win(68, 196, false); win(36, 244, true);
  win(140, 216, true); win(140, 258, false);
  win(412, 214, false); win(412, 256, true);
  win(492, 193, !changed('window'));
  win(536, 193, true); win(514, 244, true);

  // Clock tower in the middle distance.
  rr(ctx, 276, 150, 48, 158, 4, '#5a4066');
  tri(ctx, 268, 154, 300, 112, 332, 154, '#33234e');
  circle(ctx, 300, 112, 5, pal.accent);
  circle(ctx, 300, 178, 21, '#f7ecd0');
  ctx.beginPath();
  ctx.arc(300, 178, 21, 0, Math.PI * 2);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    line(ctx, 300 + Math.cos(a) * 16, 178 + Math.sin(a) * 16,
         300 + Math.cos(a) * 19, 178 + Math.sin(a) * 19, INK, 2);
  }
  const hourA = changed('clock') ? -0.4 : -2.2;
  const minA = changed('clock') ? 2.4 : 0.5;
  line(ctx, 300, 178, 300 + Math.cos(hourA) * 10, 178 + Math.sin(hourA) * 10, INK, 3.5);
  line(ctx, 300, 178, 300 + Math.cos(minA) * 15, 178 + Math.sin(minA) * 15, INK, 2.5);
  circle(ctx, 300, 178, 3, '#c94f6d');
  rr(ctx, 288, 252, 24, 56, 10, '#2e2148');

  // --- bunting and hanging lanterns ------------------------------------
  const string = (x1, y1, x2, y2, sag) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2);
    ctx.strokeStyle = 'rgba(20,16,42,0.85)';
    ctx.lineWidth = 2;
    ctx.stroke();
    return (f) => {
      const x = (1 - f) * (1 - f) * x1 + 2 * (1 - f) * f * ((x1 + x2) / 2) + f * f * x2;
      const y = (1 - f) * (1 - f) * y1 + 2 * (1 - f) * f * (Math.max(y1, y2) + sag) + f * f * y2;
      return [x, y];
    };
  };
  const flagColours = ['#ff5e7a', '#ffb347', '#3ec6b8', '#7a5fd0', '#ffe066'];
  const s1 = string(8, 104, 300, 96, 42);
  const s2 = string(300, 96, 592, 104, 42);
  for (let i = 0; i < 9; i++) {
    const [fx, fy] = s1(0.06 + i * 0.11);
    tri(ctx, fx - 9, fy, fx + 9, fy, fx, fy + 20, flagColours[i % 5]);
    const [gx, gy] = s2(0.06 + i * 0.11);
    tri(ctx, gx - 9, gy, gx + 9, gy, gx, gy + 20, flagColours[(i + 2) % 5]);
  }
  // The middle flag, right under the tower spire.
  tri(ctx, 290, 104, 310, 104, 300, 128, changed('flag') ? '#3ec6b8' : '#ff5e7a');

  const s3 = string(20, 138, 290, 132, 30);
  const s4 = string(310, 132, 580, 138, 30);
  for (const f of [0.18, 0.42, 0.66, 0.9]) {
    const [lx, ly] = s3(f);
    line(ctx, lx, ly, lx, ly + 10, INK, 2);
    lantern(ctx, lx, ly + 28, '#ffb347', t, 0.8);
    const [mx, my] = s4(f);
    line(ctx, mx, my, mx, my + 10, INK, 2);
    lantern(ctx, mx, my + 28, '#ff8a5e', t, 0.8);
  }
  // Two hero lanterns the differences can touch.
  line(ctx, 128, 118, 128, 132, INK, 2);
  lantern(ctx, 128, 150, changed('lanternA') ? '#2fbfae' : '#e8434f', t, 1.05);
  if (!changed('lanternB')) {
    line(ctx, 452, 106, 452, 120, INK, 2);
    lantern(ctx, 452, 138, '#e8434f', t, 1.05);
  }

  // --- ground, path, river ---------------------------------------------
  ctx.fillStyle = pal.ground;
  ctx.fillRect(0, 356, SCENE_W, 42);
  const cob = seeded(777);
  for (let i = 0; i < 46; i++) {
    ctx.beginPath();
    ctx.ellipse(cob() * SCENE_W, 362 + cob() * 32, 9 + cob() * 10, 4, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fill();
  }
  const river = ctx.createLinearGradient(0, 398, 0, SCENE_H);
  river.addColorStop(0, pal.river);
  river.addColorStop(1, '#16283f');
  ctx.fillStyle = river;
  ctx.fillRect(0, 398, SCENE_W, SCENE_H - 398);
  line(ctx, 0, 398, SCENE_W, 398, 'rgba(255,217,138,0.5)', 2);
  const rip = seeded(4242);
  for (let i = 0; i < 34; i++) {
    const rx = rip() * SCENE_W;
    const ry = 406 + rip() * 46;
    line(ctx, rx, ry, rx + 14 + rip() * 26, ry, 'rgba(160,220,255,0.28)', 2);
  }
  for (const lx of [80, 180, 300, 420, 520]) {
    ctx.fillStyle = 'rgba(255,179,71,0.20)';
    ctx.fillRect(lx - 3, 402, 6, 34);
  }

  // Boat with a sail, and a jumping fish.
  ctx.beginPath();
  ctx.moveTo(288, 418);
  ctx.lineTo(374, 418);
  ctx.lineTo(356, 434);
  ctx.lineTo(304, 434);
  ctx.closePath();
  ctx.fillStyle = '#7a4a26';
  ctx.fill();
  line(ctx, 330, 418, 330, 366, '#5e3a1e', 4);
  tri(ctx, 334, 370, 334, 414, 368, 414, changed('boat') ? '#3ec6b8' : '#f2e3c2');
  tri(ctx, 326, 376, 326, 414, 300, 414, '#e8434f');
  lantern(ctx, 330, 360, '#ffb347', t, 0.55);
  const fishDir = changed('fish') ? -1 : 1;
  ctx.save();
  ctx.translate(140, 424);
  ctx.scale(fishDir, 1);
  ctx.rotate(-0.5);
  ctx.beginPath();
  ctx.ellipse(0, 0, 17, 7, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#7fd4e8';
  ctx.fill();
  tri(ctx, -16, 0, -27, -8, -27, 8, '#4fa8c9');
  circle(ctx, 9, -2, 2.2, INK);
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(140, 438, 22, 4, 0, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(160,220,255,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // --- left stall: fruit, sign, crates ---------------------------------
  line(ctx, 48, 258, 48, 368, '#5e3a1e', 7);
  line(ctx, 216, 258, 216, 368, '#5e3a1e', 7);
  awning(ctx, 34, 232, 196, '#e8434f', '#f7ecd0');
  rr(ctx, 40, 322, 184, 46, 4, '#7a4a26');
  rr(ctx, 40, 322, 184, 10, 4, '#96602f');
  for (let i = 0; i < 5; i++) line(ctx, 76 + i * 36, 334, 76 + i * 36, 366, 'rgba(26,18,48,0.35)', 2);
  // Hanging sign above the awning.
  line(ctx, 150, 196, 150, 208, INK, 2);
  line(ctx, 202, 196, 202, 208, INK, 2);
  rr(ctx, 136, 208, 80, 36, 6, '#2e4a3a');
  ctx.strokeStyle = '#e8b34b';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(140, 212, 72, 28);
  ctx.fillStyle = '#ffe9a3';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const word = changed('sign')
    ? (level.signWord === 'TEA' ? 'SOUP' : level.signWord === 'FISH' ? 'RICE' : 'PIES')
    : level.signWord;
  ctx.fillText(word, 176, 227);
  // Fruit crates on the counter.
  const crate = (x, y, fruits) => {
    rr(ctx, x, y, 62, 26, 3, '#96602f');
    line(ctx, x, y + 9, x + 62, y + 9, 'rgba(26,18,48,0.4)', 2);
    line(ctx, x, y + 18, x + 62, y + 18, 'rgba(26,18,48,0.4)', 2);
    fruits.forEach(([fx, fy, c]) => {
      circle(ctx, x + fx, y + fy, 9, c);
      circle(ctx, x + fx - 3, y + fy - 3, 2.6, 'rgba(255,255,255,0.5)');
    });
  };
  const apples = [[14, -4, '#e8434f'], [32, -8, '#ff6b5e'], [50, -4, '#e8434f'], [23, -14, '#ff8a5e']];
  if (!changed('fruit')) apples.push([41, -15, '#e8434f']);
  crate(118, 322, apples);
  crate(52, 322, [[14, -4, '#ffb347'], [32, -8, '#ffcf5e'], [50, -4, '#ffb347']]);
  jar(ctx, 202, 322, '#7a5fd0', 30);
  // Bottles on a back shelf.
  rr(ctx, 56, 292, 150, 6, 2, '#5e3a1e');
  const bottleCols = ['#3ec6b8', '#e8434f', '#ffb347', '#7a5fd0', '#7ef0c9', '#ff8ab0'];
  bottleCols.forEach((c, i) => {
    const bx = 68 + i * 25;
    rr(ctx, bx, 268, 13, 24, 4, c);
    rr(ctx, bx + 4, 260, 5, 9, 2, c);
  });

  // --- middle jar table --------------------------------------------------
  rr(ctx, 232, 334, 96, 34, 4, '#6b4423');
  rr(ctx, 232, 334, 96, 9, 4, '#8a5a2b');
  jar(ctx, 252, 334, changed('jars') ? '#3ec6b8' : '#e8833a', 40);
  jar(ctx, 282, 334, '#c94f6d', 32);
  jar(ctx, 308, 334, '#4f7ac9', 36);
  lantern(ctx, 280, 286, '#ffb347', t, 0.7);

  // --- right stall: bowls, pots, flowers --------------------------------
  line(ctx, 338, 210, 338, 368, '#5e3a1e', 7);
  line(ctx, 472, 210, 472, 368, '#5e3a1e', 7);
  if (changed('awning')) awning(ctx, 322, 178, 166, '#3ec6b8', '#f7ecd0');
  else awning(ctx, 322, 178, 166, '#7a5fd0', '#f7ecd0');
  rr(ctx, 330, 322, 156, 46, 4, '#7a4a26');
  rr(ctx, 330, 322, 156, 10, 4, '#96602f');
  for (let i = 0; i < 4; i++) line(ctx, 368 + i * 36, 334, 368 + i * 36, 366, 'rgba(26,18,48,0.35)', 2);
  // Stack of bowls; one can go missing.
  const bowlCount = changed('bowls') ? 3 : 4;
  for (let i = 0; i < bowlCount; i++) {
    const by = 322 - i * 11;
    ctx.beginPath();
    ctx.arc(420, by - 8, 21 - i * 1.5, 0, Math.PI);
    ctx.closePath();
    ctx.fillStyle = ['#3ec6b8', '#ffb347', '#e8434f', '#7a5fd0'][i];
    ctx.fill();
    ctx.strokeStyle = 'rgba(26,18,48,0.45)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  jar(ctx, 362, 322, '#3a8a5e', 34);
  jar(ctx, 462, 322, '#e8b34b', 28);
  // Hanging pans under the right awning.
  for (const [px, pc] of [[362, '#b8c4d4'], [398, '#e8833a'], [452, '#b8c4d4']]) {
    line(ctx, px, 214, px, 232, INK, 2);
    circle(ctx, px, 244, 13, pc);
    circle(ctx, px - 4, 240, 4, 'rgba(255,255,255,0.55)');
  }
  // Flower pot by the right building.
  tri(ctx, 518, 340, 554, 340, 546, 368, changed('flowers') ? '#3ec6b8' : '#c95e3a');
  tri(ctx, 518, 340, 536, 340, 536, 368, 'rgba(0,0,0,0.12)');
  for (const [fx, fy, c] of [[522, 326, '#ff5e7a'], [536, 316, '#ffb347'], [550, 326, '#ff8ab0'], [529, 334, '#ffe066'], [544, 334, '#ff5e7a']]) {
    line(ctx, 536, 342, fx, fy + 6, '#3a8a5e', 2.5);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      circle(ctx, fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4.4, c);
    }
    circle(ctx, fx, fy, 3.4, '#fff3c4');
  }
  // Balloon tied to the stall post.
  if (!changed('balloon')) {
    ctx.beginPath();
    ctx.moveTo(560, 292);
    ctx.quadraticCurveTo(552, 316, 540, 330);
    ctx.strokeStyle = 'rgba(255,246,216,0.8)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(560, 262, 19, 24, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ff5e7a';
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(552, 252, 6, 10, -0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.fill();
    tri(ctx, 556, 286, 564, 286, 560, 293, '#c94f6d');
  }

  // --- cat on the path, shoppers -----------------------------------------
  ctx.save();
  ctx.translate(84, 356);
  ctx.beginPath();
  ctx.ellipse(0, 8, 24, 13, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2b2440';
  ctx.fill();
  circle(ctx, -20, -4, 12, '#2b2440');
  tri(ctx, -30, -12, -26, -24, -19, -14, '#2b2440');
  tri(ctx, -16, -14, -10, -24, -7, -12, '#2b2440');
  tri(ctx, -27, -14, -25, -20, -21, -14, '#ff8ab0');
  circle(ctx, -24, -5, 2.2, '#ffe066');
  circle(ctx, -15, -5, 2.2, '#ffe066');
  // Tail curling up; its pale striped tip can vanish.
  ctx.beginPath();
  ctx.moveTo(22, 10);
  ctx.quadraticCurveTo(40, 4, 36, -16);
  ctx.strokeStyle = '#2b2440';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.stroke();
  if (!changed('cat')) {
    ctx.beginPath();
    ctx.moveTo(37, -8);
    ctx.quadraticCurveTo(37, -13, 36, -17);
    ctx.strokeStyle = '#f7ecd0';
    ctx.lineWidth = 7;
    ctx.stroke();
  }
  ctx.restore();

  shopper(ctx, 262, 392, '#3a6ea8', '#e8b34b');
  shopper(ctx, 500, 394, '#a83a5e', '#3ec6b8');

  // Warm vignette so the picture feels like one place.
  const vig = ctx.createRadialGradient(300, 220, 220, 300, 230, 430);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10,6,24,0.38)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, SCENE_W, SCENE_H);

  ctx.restore();
  // Panel frame.
  ctx.beginPath();
  ctx.roundRect(ox, oy, SCENE_W, SCENE_H, 14);
  ctx.strokeStyle = 'rgba(255,217,138,0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
}
