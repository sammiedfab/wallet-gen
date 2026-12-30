// Quantum-proof: pure function of time (beats at 120 BPM). docs/shotlist.md lists which lines are fact and which are jokes.
import * as M from './lib/motion.js';
const { W, H, E, prog, lerp, springU, SPRING, font, layout, text, fill, rrect, wobble, hash01, kf, TAU } = M;
const C = { sky: '#BFD6F5', ink: '#12141F', steel: '#8E9BB5', steel2: '#6B7894', wall: '#4A5878', gold: '#F2B632', gold2: '#C98A12', orange: '#FF5A2B', white: '#FFFFFF', green: '#1E9E5A', paper: '#FFF6DF', dark: '#0A0B12' };
const D = 'Display', GY = 890, DX = 1330, DY = 520, R = 285;
const ln = (ctx, w = 9, c = C.ink) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.lineJoin = ctx.lineCap = 'round'; ctx.stroke(); };
const circ = (ctx, x, y, r, f, w = 9) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); if (f) { ctx.fillStyle = f; ctx.fill(); } if (w) ln(ctx, w); };
const box = (ctx, x, y, w, h, r, f, lw = 9) => { rrect(ctx, x, y, w, h, r); ctx.fillStyle = f; ctx.fill(); if (lw) ln(ctx, lw); };
const eyes = (ctx, x, y, gap, r, lx, ly, u, squint = 0, angry = 0) => {
  const bl = Math.max(0, 1 - Math.abs(((u + x * .01) % 5.3) - 5) / .16), open = Math.max(.08, 1 - bl) * (1 - squint * .68);
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(x + s * gap, y); ctx.scale(1, open); circ(ctx, 0, 0, r, C.white, 7); circ(ctx, lx * r * .45, ly * r * .45, r * .42, C.ink, 0); ctx.restore();
    if (angry) { ctx.beginPath(); ctx.moveTo(x + s * (gap + r * 1.1), y - r * 1.5); ctx.lineTo(x + s * (gap - r * .9), y - r * .75); ln(ctx, 13); } }
};
function bubble(ctx, str, x, y, u, u0, u1, tx, ty, f = C.white, size = 74) {
  const k = springU(u, u0, SPRING.bouncy) * (1 - E.inBack(prog(u, u1 - .3, u1))); if (k <= .01) return;
  const lines = str.split('\n'), ws = lines.map((l) => layout(ctx, l, font(size, 600, D), -1).width), w = Math.max(...ws) + 90, h = lines.length * size * 1.08 + 62;
  ctx.save(); ctx.translate(tx, ty); ctx.scale(k, k); ctx.translate(-tx, -ty);
  const bx = Math.max(x - w / 2 + 20, Math.min(tx, x + w / 2 - 80)), dy = ty > y ? y + h / 2 : y - h / 2;
  box(ctx, x - w / 2, y - h / 2, w, h, 40, f); ctx.beginPath(); ctx.moveTo(bx, dy); ctx.lineTo(tx, ty); ctx.lineTo(bx + 60, dy); ctx.fillStyle = f; ctx.fill(); ln(ctx);
  const ins = ty > y ? -12 : 12; ctx.beginPath(); ctx.moveTo(bx + 7, dy + ins); ctx.lineTo(lerp(bx + 7, tx, .8), lerp(dy, ty, .8)); ctx.lineTo(lerp(bx + 53, tx, .8), lerp(dy, ty, .8)); ctx.lineTo(bx + 53, dy + ins); ctx.closePath(); ctx.fillStyle = f; ctx.fill();
  lines.forEach((l, i) => text(ctx, l, x, y - h / 2 + 31 + size * .84 + i * size * 1.08, font(size, 600, D), C.ink, 'center', -1)); ctx.restore();
}
// Kinetic type: each word or letter rises out of a blur, one after another; the line leaves by blurring upwards.
// *stars* mark the key words, which carry one black > red > pink > purple gradient. tint = one colour that fades at the top.
const RAMP = ['#1A0A10', '#E5322D', '#E0189A', '#4B00E0'];
function kin(ctx, u, u0, u1, str, x, y, size, { by = 'word', st = by === 'word' ? .22 : .13, dur = 1.1, align = 'left', weight = 500, tint = '', color = C.ink } = {}) {
  if (u < u0 || u >= u1) return;
  ctx.save(); ctx.font = font(size, weight, D); ctx.letterSpacing = (-size * .04) + 'px'; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
  const chars = [], hot = []; let on = false; for (const c of str) { if (c === '*') on = !on; else { chars.push(c); hot.push(on); } }
  const s = chars.join(''), at = (i) => ctx.measureText(s.slice(0, i)).width, x0 = align === 'center' ? x - at(s.length) / 2 : x;
  const units = []; for (const m of s.matchAll(by === 'word' ? /\S+/g : /\S/g)) units.push([m.index, m[0]]);
  const h0 = hot.indexOf(true), h1 = hot.lastIndexOf(true) + 1; let g = null;
  if (h0 >= 0) { g = ctx.createLinearGradient(x0 + at(h0), y, x0 + at(h1), y - size * .25); RAMP.forEach((c, i) => g.addColorStop(i / 3, c)); }
  const e = E.inQuad(prog(u, u1 - .55, u1));
  units.forEach(([i, w], n) => { const p = prog(u, u0 + n * st, u0 + n * st + dur); if (p <= 0) return; const k = E.outCubic(p), dy = (1 - k) * size * .38 - e * size * .3, bl = (1 - k) * size * .09 + e * size * .1;
    ctx.globalAlpha = k * (1 - e); ctx.filter = bl > .4 ? `blur(${bl.toFixed(2)}px)` : 'none';
    if (hot[i]) ctx.fillStyle = g; else if (tint) { const v = ctx.createLinearGradient(0, y + dy - size * .78, 0, y + dy); v.addColorStop(0, tint + '40'); v.addColorStop(.7, tint); ctx.fillStyle = v; } else ctx.fillStyle = color;
    ctx.fillText(w, x0 + at(i), y + dy); });
  ctx.restore();
}
function pale(ctx) { fill(ctx, '#E7E7E9'); for (const [x, y, c] of [[-80, 200, '#E1E9BC'], [-80, 1000, '#E0EAC6'], [2000, 80, '#DAEBD2'], [2000, 1000, '#CFE6E4']]) { const g = ctx.createRadialGradient(x, y, 0, x, y, 760); g.addColorStop(0, c); g.addColorStop(1, c + '00'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); } }
const push = (ctx, u, a, b) => { const z = 1 + .035 * prog(u, a, b); ctx.translate(960, 540); ctx.scale(z, z); ctx.translate(-960, -540); };
const caption = (ctx, u, a, b, str, size = 88) => kin(ctx, u, a, b, str, 90, GY + 118, size);
function fortress(ctx, u, open, look, squint, mood) {
  ctx.beginPath(); ctx.moveTo(930, GY + 20); ctx.lineTo(930, 170); for (let i = 0; i < 5; i++) { const x = 930 + i * 178; ctx.lineTo(x, 100); ctx.lineTo(x + 92, 100); ctx.lineTo(x + 92, 170); if (i < 4) ctx.lineTo(x + 178, 170); }
  ctx.lineTo(1734, GY + 20); ctx.closePath(); ctx.fillStyle = C.wall; ctx.fill(); ln(ctx, 11);
  circ(ctx, DX, DY + 30, R + 34, C.steel2, 11);
  ctx.save(); ctx.beginPath(); ctx.arc(DX, DY + 30, R, 0, TAU); ctx.fillStyle = C.dark; ctx.fill(); ctx.clip();
  for (let i = 0; i < 26 * (1 - prog(u, 56, 62)); i++) coin(ctx, DX - 230 + (i % 9) * 58, DY + 285 - Math.floor(i / 9) * 44, 30, i); ctx.restore();
  const sx = lerp(1, .1, open), hinge = DX + R;                                   // door swings on its right edge
  ctx.save(); ctx.translate(hinge, DY + 30); ctx.scale(sx, 1); ctx.translate(-R, 0);
  circ(ctx, 0, 0, R, C.steel, 11); circ(ctx, 0, 0, R - 48, null, 6);
  for (let i = 0; i < 12; i++) circ(ctx, Math.cos(i * TAU / 12) * (R - 24), Math.sin(i * TAU / 12) * (R - 24), 9, C.steel2, 5);
  eyes(ctx, 0, -62, 78, 56, look[0], look[1], u, squint);
  ctx.beginPath(); if (mood > 0) ctx.arc(0, 40, 92, .2 * Math.PI, .8 * Math.PI); else { ctx.moveTo(-70, 92); ctx.quadraticCurveTo(0, 92 + mood * 34, 70, 92); } ln(ctx, 13); ctx.restore();
}
function sign(ctx, k, drop = 0) { if (k <= 0) return; ctx.save(); ctx.translate(DX, 168 + drop); ctx.scale(lerp(2.4, 1, k), lerp(2.4, 1, k)); ctx.rotate(-.025);
  box(ctx, -330, -58, 660, 116, 16, C.orange); text(ctx, 'QUANTUM-PROOF', 0, 21, font(60, 900, D), C.white, 'center', 0); for (const x of [-305, 305]) circ(ctx, x, 0, 8, C.ink, 0); ctx.restore(); }
function coin(ctx, x, y, r, i, sq = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(sq, 1); circ(ctx, 0, 0, r, i % 3 ? C.gold : '#FFD05A', 5); ctx.beginPath(); ctx.moveTo(-r * .42, -r * .3); ctx.lineTo(r * .42, -r * .3); ctx.moveTo(0, -r * .3); ctx.lineTo(0, r * .25); ctx.quadraticCurveTo(0, r * .5, r * .28, r * .42); ln(ctx, 6); ctx.restore(); }
function quantum(ctx, x, y, u, look, angry, rot = 0) {   // the gold "chandelier"
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot + .025 * Math.sin(u * 1.6)); ctx.beginPath(); ctx.moveTo(0, -1200); ctx.lineTo(0, -230); ln(ctx, 22);
  const T = [[215, -200], [190, -20], [150, 105], [112, 205], [74, 290]];
  for (let i = 0; i < 4; i++) for (const s of [-.8, -.45, 0, .45, .8]) { ctx.beginPath(); ctx.moveTo(T[i + 1][0] * s, T[i][1]); if (Math.abs(s) === .45) ctx.bezierCurveTo(T[i + 1][0] * s + 40, T[i][1] + 40, T[i + 1][0] * s - 40, T[i + 1][1] - 30, T[i + 1][0] * s, T[i + 1][1]); else ctx.lineTo(T[i + 1][0] * s, T[i + 1][1]); ln(ctx, 15); ln(ctx, 7, C.gold); }
  T.forEach(([r, yy], i) => box(ctx, -r, yy - 17, r * 2, 36, 16, i % 2 ? C.gold2 : C.gold)); box(ctx, -44, 306, 88, 74, 14, C.gold2);
  box(ctx, -150, -178, 300, 136, 30, C.gold); eyes(ctx, 0, -110, 66, 42, look[0], look[1], u, 0, angry); ctx.restore();
}
function laptop(ctx, x, u, look, happy, paper, tilt = 0) {
  const y = GY - 40; ctx.save(); ctx.translate(x, y - Math.abs(Math.sin(u * 6)) * 5 * tilt); ctx.rotate(-.05 * tilt);
  box(ctx, -150, -250, 300, 205, 22, C.ink); box(ctx, -128, -230, 256, 165, 10, '#DDF3FF', 0);
  eyes(ctx, 0, -166, 54, 30, look[0], look[1], u); ctx.beginPath(); if (happy) ctx.arc(0, -124, 34, .1 * Math.PI, .9 * Math.PI); else { ctx.moveTo(-24, -98); ctx.lineTo(24, -98); } ln(ctx, 8);
  box(ctx, -185, -48, 370, 40, 14, C.steel); for (const s of [-1, 1]) { ctx.save(); ctx.translate(s * 120, 12); ctx.rotate(x / 28); circ(ctx, 0, 0, 27, C.orange, 8); ctx.beginPath(); ctx.moveTo(-14, 0); ctx.lineTo(14, 0); ln(ctx, 6); ctx.restore(); }
  if (paper > 0) { ctx.beginPath(); ctx.moveTo(180, -40); ctx.quadraticCurveTo(250, -60, 262, -150 * paper); ln(ctx, 12); ctx.translate(262, -150 * paper - 60); ctx.scale(paper, paper); ctx.rotate(.07); box(ctx, -130, -160, 270, 215, 10, C.paper);
    text(ctx, 'PROOF', 5, -96, font(50, 900, D), C.ink, 'center'); text(ctx, 'trust me', 5, -18, font(62, 800, D), C.orange, 'center', -1); }
  ctx.restore();
}
const heap = (x) => 40 + 190 * Math.exp(-(((x - 640) / 330) ** 2));
function coins(ctx, u) { for (let i = 0; i < 230; i++) { const u0 = 54.6 + i * .046, d = 1.7 + hash01(i, 2) * .8, p = prog(u, u0, u0 + d); if (p <= 0) continue;
  const x1 = 640 + (hash01(i, 3) + hash01(i, 5) - 1) * 640, y1 = GY + 6 - heap(x1) * hash01(i, 4) * Math.min(1, .25 + i / 170), x0 = DX - 40, y0 = DY + 170;
  const b = p >= 1 ? 0 : 1; coin(ctx, lerp(x0, x1, p) - (i === 100 ? 0 : E.inCubic(prog(u, 65.1, 67.7)) * 1500), lerp(y0, y1, p * p) - Math.sin(p * Math.PI) * (120 + 220 * hash01(i, 6)), 34, i, b ? .3 + .7 * Math.abs(Math.cos(p * 9 + i)) : 1); } }
function world(ctx, u) {
  pale(ctx);
  const cam = kf(u, [[0, [960, 540, 1]], [47.5, [960, 540, 1]], [49, [1330, 520, 1.75]], [50.8, [1330, 520, 1.9]], [51.4, [960, 540, 1]], [68, [960, 540, 1]]]);
  ctx.save(); for (const k of [0, 2.5, 12, 14]) M.shake(ctx, u, k, k === 2.5 ? 12 : 30, 4, .3); if (u > 55 && u < 64) ctx.translate(4 * M.noise1(u * 20, 2), 4 * M.noise1(u * 20, 5));
  ctx.translate(960, 540); ctx.scale(cam[2], cam[2]); ctx.translate(-cam[0], -cam[1]);
  const drop = u < 8 ? (1 - E.outBounce(prog(u, -1, .9))) * -900 : 0;
  const open = E.inOutCubic(prog(u, 52.6, 55)), squint = E.outCubic(prog(u, 48, 49)) * (1 - prog(u, 50.7, 51));
  const lx = u < 8 ? 0 : u < 20 ? -.9 : u < 51 ? -1 : -.7, ly = u >= 8 && u < 20 ? -.4 : u > 36 && u < 51 ? .75 : 0;
  ctx.save(); ctx.translate(0, drop); fortress(ctx, u, open, [lx, ly], squint, u < 8 ? 1 : u < 16 ? 0 : u < 20 ? 1 : u >= 51 ? 1 : -.4); sign(ctx, E.inCubic(prog(u, 1.9, 2.5))); ctx.restore();
  if (u >= 7.5 && u < 20) { const y = lerp(-700, 400, springU(u, 7.7, SPRING.gentle)) - E.inCubic(prog(u, 18, 19.6)) * 1200;
    let x = 420; for (const h of [12, 14]) { x -= 90 * M.bump(u, h - .75, .55); x += 270 * E.inCubic(prog(u, h - .5, h)) * (1 - springU(u, h, { stiffness: 90, damping: 9 })); } quantum(ctx, x, y, u, [.8, .3], u < 16 ? 1 : 0, .3 * M.ring(u - 14, 1, 1.6) + .2 * M.ring(u - 12, 1, 2.5)); }
  if (u >= 53.5) coins(ctx, u);
  if (u >= 36 && u < 68) { const x = lerp(-260, 380, E.outCubic(prog(u, 36, 38.6))) - E.inCubic(prog(u, 65, 67.6)) * 900; laptop(ctx, x, u, u > 55 ? [.6, -.5] : [1, -.6], (u > 39 && u < 42) || u > 51, springU(u, 45, SPRING.bouncy) * (1 - prog(u, 53, 53.6)), u < 38.6 || u > 65 ? 1 : 0); }
  if (u >= 67) quantum(ctx, 320, lerp(-700, 335, springU(u, 67.6, SPRING.gentle)), u, u < 69.6 ? [.9, .4] : [0, .5], 0);
  ctx.restore();
  ctx.fillStyle = '#EDEDEF'; ctx.fillRect(-60, GY, W + 120, 300); ctx.fillStyle = C.ink; ctx.fillRect(-60, GY - 2, W + 120, 11);
  bubble(ctx, 'Nope.', 815, 170, u, 16, 18.4, 1065, 400, C.white, 100);
  bubble(ctx, 'Hi. I’m the owner.', 520, 440, u, 39, 44.8, 440, 590);
  bubble(ctx, 'Got proof?', 730, 215, u, 42, 47, 1090, 420);
  bubble(ctx, 'Looks good!', 700, 240, u, 51, 54, 1080, 430, '#CFF5DE', 92);
  bubble(ctx, 'I was going to do\nthat in 2035.', 880, 420, u, 70, 76.4, 540, 250);
  caption(ctx, u, .4, 8, 'December 2026. Bittensor goes *quantum-proof.*'); caption(ctx, u, 8.7, 16, 'Built to stop the *scariest computer* on Earth.'); caption(ctx, u, 17.2, 20, 'And it *holds.*');
  caption(ctx, u, 36.4, 44.8, 'December 30. *Someone else* shows up.'); caption(ctx, u, 45, 51, 'The door checks the *proof.*'); caption(ctx, u, 52.6, 55.4, '*Oh no.*', 92);
  if (u >= 55.2 && u < 68) { const n = Math.floor(E.outCubic(prog(Math.floor(u * 15) / 15, 55.2, 61.5)) * 230000).toLocaleString('en-US'); const done = u < 58 ? { st: .12, dur: .7 } : { st: 0, dur: .01 };
    kin(ctx, u, 55.2, 68, 'About *' + n + ' TAO* gone', 90, GY + 118, 84, done); kin(ctx, u, 62.6, 68, 'About *$37 million*', 1130, GY + 118, 84); }
  caption(ctx, u, 68.4, 76, 'Meanwhile, the *quantum computer:*');
}
function files(ctx, u) {
  pale(ctx);
  for (const [a, b, t, sub, su, big, bu, tint, src] of [
    [20.1, 26, '9 December', 'An AI reviewer checks the *new code.*', 20.7, 'Vulnerable', 23.2, '#E5322D', 'Reported by KuCoin News and AirdropAlert'],
    [26, 32, '34 minutes later', 'The code goes in *anyway.*', 27.8, 'Merged', 29.2, '#1A1016', 'Reported by KuCoin News and AirdropAlert'],
    [32, 35.7, '15 December', 'A flaw is found in the *proof checker.* A fix comes out.', 32.4, 'Update now', 33.2, '#E0189A', 'Outside software called RISC Zero. Source: Unchained'],
    [35.7, 40, '29 December', 'Bittensor’s *new release:*', 36, 'Old version', 36.5, '#4B00E0', 'Source: Unchained']]) {
    if (u < a || u >= b) continue; ctx.save(); push(ctx, u, a, b);
    kin(ctx, u, a, b, t, 960, 250, 84, { align: 'center', color: '#55565F' }); kin(ctx, u, su, b, sub, 960, 372, 68, { align: 'center', st: .16 });
    kin(ctx, u, bu, b, big, 960, 720, 310, { align: 'center', by: 'char', st: .09, dur: .8, tint }); ctx.restore(); kin(ctx, u, a + .3, b, src, 960, 960, 38, { align: 'center', st: .05, color: '#6A6B74' }); }
}
function end(ctx, u) {
  pale(ctx); ctx.save();
  if (u < 81) { push(ctx, u, 76, 81); kin(ctx, u, 76, 81, 'Quantum computers *used:*', 960, 250, 116, { align: 'center' });
    if (u >= 78.9) { const k = E.outQuint(prog(u, 78.9, 80)), e = E.inQuad(prog(u, 80.5, 81)), z = lerp(2.3, 1, k), bl = (1 - k) * 34 + e * 30; ctx.translate(960, 640 - e * 80); ctx.scale(z, z); ctx.globalAlpha = Math.min(1, prog(u, 78.9, 79.3)) * (1 - e); if (bl > .4) ctx.filter = `blur(${bl.toFixed(1)}px)`;
      const g = ctx.createLinearGradient(-230, 250, 230, -200); RAMP.forEach((c, i) => g.addColorStop(i / 3, c)); ctx.fillStyle = g; ctx.font = font(740, 600, D); ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic'; ctx.fillText('0', 0, 266); }
    ctx.restore(); return; }
  if (u < 88) { push(ctx, u, 81, 88); kin(ctx, u, 81, 88, 'Quantum-proof.', 960, 480, 220, { align: 'center', by: 'char', st: .06, dur: .8 }); kin(ctx, u, 83, 88, 'Not *laptop-proof.*', 960, 740, 220, { align: 'center', by: 'char', st: .06, dur: .8 }); ctx.restore(); return; }
  ctx.restore(); kin(ctx, u, 88, 999, 'What we know *so far*', 114, 210, 124);
  ['About *230,000 TAO* left five accounts.', 'The co-founder blames a flaw in *outside software.*', 'He says about *91,000 TAO* has been recovered', 'and that affected users will be *repaid.*', 'The final cause is *not confirmed* yet.'].forEach((l, i) => kin(ctx, u, 88.6 + i * .45, 999, l, 114, 352 + i * 92, 66, { st: .09 }));
  kin(ctx, u, 91, 999, '30 December 2026. Sources: CoinDesk, Unchained, AirdropAlert, KuCoin News.', 114, 900, 40, { st: .03, color: '#6A6B74' }); kin(ctx, u, 91.4, 999, 'The talking door and laptop are a joke. Nobody has said what computer was used.', 114, 956, 40, { st: .03, color: '#6A6B74' });
}
M.film({ fonts: [500, 600, 900].map((w) => font(60, w, D)), images: {}, hits: [], samples: 6, // the evidence cards run 20-40; everything after them was written on a grid that starts 4 beats earlier
  draw(ctx, v) { if (v < 20) return world(ctx, v); if (v < 40) return files(ctx, v); const u = v - 4; if (u >= 76) end(ctx, u); else world(ctx, u); } });
