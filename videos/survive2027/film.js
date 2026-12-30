// Survive 2027: pure function of time. Every figure comes from sim.js (output of sim.py).
import * as M from './lib/motion.js';
import { SIM } from './sim.js';
const { W, H, E, prog, lerp, springU, SPRING, font, layout, glyph, text, fill, rrect, clamp } = M;
const C = { ink: '#15130F', yellow: '#FFC20E', amber: '#EBAA00', red: '#D4231A', white: '#FFFDF7', green: '#0B7A3B', grey: '#6A6458' };
const D = 'Display', X = 72, P = M.FORMAT.portrait;
// portrait stacks everything; landscape puts month + balance left, alerts right
const CX = P ? X : 980, CW = P ? W - 144 : 868, LW = P ? CW : 840;
const FULL = P ? 1750 : 1260, HOOK = P ? 1250 : 440;   // px of yellow for N140,000, and in the hook
const n0 = (v) => Math.abs(Math.round(v)).toLocaleString('en-US');
const naira = (v) => (v < 0 ? '−' : '') + '₦' + n0(v);
const signed = (v) => (v < 0 ? '−' : '+') + '₦' + n0(v);
const NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const START = [8, 20, 24, 30, 34, 40, 46, 60, 70, 76, 80, 86, 96];
const END = 96;
const line = (m, name) => SIM[m].lines.find((l) => l[0] === name);
const BILLS = ['Danfo', 'Food', 'Data', 'Light', 'Gas, soap, water'];
const amt = (m, name) => line(m, name)[1];
const bills = (m, loan) => BILLS.reduce((s, b) => s + amt(m, b), 0) + (loan ? amt(m, 'Loan repayment') : 0);
// steps: { u, m, label, sub, v }
const S = [];
const add = (u, m, label, sub, v) => S.push({ u, m, label, sub, v });
const one = (u, m, name, label, sub) => add(u, m, label || name, sub, amt(m, name));
one(8, 0, 'Salary', 'Salary', 'One person, one room in Ikorodu');
one(10, 0, 'Danfo', 'Danfo', '₦750 each way, 22 work days');
one(11.5, 0, 'Food', 'Food', 'Rice, garri, eggs, beans, soup');
one(13, 0, 'Data', 'Data', '7GB for the month');
one(14, 0, 'Light', 'Light', 'Prepaid meter');
one(15, 0, 'Gas, soap, water', 'Gas, soap, water', 'The small things');
one(16.5, 0, 'Transport back to Lagos', 'Trip back to Lagos', 'After Christmas');
const SUB = { 1: 'Same as January', 3: 'Best month so far', 4: 'Eats 10% less', 5: 'Still eating less' };
const month = (m, u, ev, loan) => { one(u, m, 'Salary', 'Salary', ''); add(u + 1.5, m, loan ? 'Bills + loan' : 'Monthly bills', SUB[m] || '', bills(m, loan)); if (ev) one(u + 3, m, ev[0], ev[1], ev[2]); };
month(1, 20); month(2, 24, ['Sallah, Easter, family', 'Sallah and Easter', 'Both land in March']);
month(3, 30); month(4, 34, ["Friend's wedding, aso ebi", 'Aso ebi', 'For a wedding']);
month(5, 40, ['Malaria test + drugs', 'Malaria', 'Test and drugs']);
one(46, 6, 'Salary', 'Salary', ''); add(48, 6, 'Monthly bills', 'Rent is next', bills(6));
one(50, 6, 'Rent, 1 year', 'Rent, 1 year', 'Paid all at once'); one(56.5, 6, 'Loan', 'Loan', 'To cover the rent');
one(60, 7, 'Salary', 'Salary', ''); one(61, 7, 'Loan repayment', 'Loan repayment', 'Every month from now'); add(67.5, 7, 'Smaller bills', 'After the cuts', bills(7));
month(8, 70, ["Sister's school fees", 'School fees', 'For a younger sister'], true); one(74.5, 8, 'Loan', 'Loan', 'Again');
month(9, 76, null, true);
month(10, 80, ['Phone screen', 'Phone screen', 'It fell'], true); one(84.5, 10, 'Loan', 'Loan', 'Because of ₦200');
one(86, 11, 'Salary', 'Salary', ''); add(87.5, 11, 'Bills + loan', 'Christmas fares', bills(11, true));
one(89.5, 11, 'Christmas, sent home', 'Sent home', 'For Christmas'); one(91.5, 11, 'Loan', 'Loan', 'One more');
{ let b = 0; for (const s of S) { s.b0 = b; b += s.v; s.b1 = b; } 
  SIM.forEach((r, m) => { const last = S.filter((s) => s.m === m).pop(); if (last.b1 !== r.bal) console.error('ledger mismatch', m, last.b1, r.bal); }); }
const OWE = [[56.5, 6], [61, 7], [71.5, 8, -25000], [74.5, 8], [77.5, 9], [81.5, 10, -25000], [84.5, 10], [87.5, 11, -25000], [91.5, 11]];
function owed(u) { let v = 0; for (const [a, m, d] of OWE) if (u >= a) v = d ? SIM[m - 1].debt + d : SIM[m].debt; return v; }

const HITS = [[0, 'hook', 'impact'], [2, 'flood', 'sub', { len: 1 }], [4, 'question', 'thud']];
for (const s of S) {
  if (s.u === 50) HITS.push([50, 'rent', 'impact', { gain: 0.95 }]);
  else if (s.label === 'Salary') HITS.push([s.u, 'salary', 'coins']);
  else if (s.label === 'Loan') HITS.push([s.u, 'loan', 'boing']);
  else HITS.push([s.u, s.label, 'thud', { gain: 0.3 }]);
}
[62, 63, 64, 65].forEach((u) => HITS.push([u + 0.4, 'cut', 'click']));
HITS.push([54, 'minus', 'sub', { len: 1.4 }], [96, 'survived', 'impact'], [99, 'jan', 'tick'], [100, 'dec', 'tick'], [102, 'owes', 'thud'], [106, 'salary?', 'bell']);
HITS.sort((a, b) => a[0] - b[0]);

// ------------------------------------------------ state
function balance(u) { u = M.U(Math.floor(M.TS(u) * 60 + 0.01) / 60); let v = 0; for (const s of S) if (u > s.u) v += s.v * E.outCubic(prog(u, s.u, s.u + (Math.abs(s.v) > 2e5 ? 1.2 : 0.7))); return v; }
function level(u) { let v = 0; for (const s of S) v += s.v * springU(u, s.u, { stiffness: 150, damping: 17 }); return clamp(v, 0, 150000); }
function surfaceY(u) {
  if (u < 8) return lerp(H + 60, H - HOOK, springU(u, 2, { stiffness: 60, damping: 11 }));
  const hook = HOOK * (1 - springU(u, 7.6, SPRING.gentle));   // drains so January can pay in again
  return H - Math.max(hook, (level(u) / 140000) * FULL) + (level(u) < 200 && hook < 5 ? 90 : 0);
}
function slosh(u) { let a = 5; for (const k of [2, ...S.map((s) => s.u)]) if (u > k) a += 34 * Math.exp(-(u - k) / 0.9); return Math.min(a, 60); }
function tank(ctx, u, y) {
  const a = slosh(u);
  const path = (off) => { ctx.beginPath(); ctx.moveTo(-80, H + 80); for (let x = -80; x <= W + 80; x += 20) ctx.lineTo(x, y + off + a * Math.sin(x / 190 + u * 2.6) + a * 0.45 * Math.sin(x / 83 - u * 3.7)); ctx.lineTo(W + 80, H + 80); ctx.closePath(); };
  path(0); return path;
}
// paint(color) is drawn twice: light ink above the surface, dark ink inside the yellow
const flood = (ctx, c) => { ctx.fillStyle = c; ctx.fillRect(-80, -80, W + 160, H + 160); };   // bleeds past the edge so shakes stay clean
function duo(ctx, u, y, ground, paint) {
  flood(ctx, ground); paint(C.white);
  ctx.save(); const path = tank(ctx, u, y); ctx.clip();
  flood(ctx, C.yellow);
  for (const off of [46, 84]) { path(off); ctx.save(); ctx.clip(); flood(ctx, C.amber); ctx.restore(); path(off + 16); ctx.fillStyle = C.yellow; ctx.fill(); }
  paint(C.ink); ctx.restore();
}
function rise(ctx, str, x, base, size, color, k, w = 800, track = -0.03) {   // masked line rise
  if (k <= 0) return; ctx.save(); ctx.beginPath(); ctx.rect(0, base - size * 1.0, W, size * 1.28); ctx.clip();
  text(ctx, str, x, base + (1 - k) * size * 1.2, font(size, w, D), color, 'left', size * track); ctx.restore();
}
const inK = (u, a, d = 0.55) => E.outQuint(prog(u, a, a + d));

// ------------------------------------------------ scenes
function hook(ctx, u) {
  const L = P ? [['I gave Opus 5.6', 128, 420, -0.6], ['₦100,000', 222, 640, -0.3], ['a month.', 128, 780, 0.2], ['Can it survive', 128, 1060, 4], ['2027 in Lagos?', 128, 1200, 4.4]]
    : [['I gave Opus 5.6', 130, 230, -0.6], ['₦100,000 a month.', 208, 450, -0.3], ['Can it survive 2027 in Lagos?', 124, 850, 4]];
  duo(ctx, u, surfaceY(u), C.ink, (c) => L.forEach(([s, z, y, a]) => rise(ctx, s, X, y, z, c, inK(u, a, 0.7))));
}
function card(ctx, s, x, y) {   // January shows seven at once; later months get bigger cards
  const z = s.m ? 1.26 : P ? 1 : 0.91, h = 140 * z, two = !!s.sub, loan = s.label === 'Loan', plus = s.v > 0;
  ctx.fillStyle = loan ? C.ink : plus ? C.green : C.white; rrect(ctx, x, y, CW, h, 26 * z); ctx.fill();
  text(ctx, s.label, x + 36, y + (two ? 64 : 88) * z, font(52 * z, 700, D), plus ? C.white : C.ink, 'left', -1);
  if (two) text(ctx, s.sub, x + 36, y + 112 * z, font(36 * z, 500, D), loan ? '#C9C2B4' : plus ? '#D5EEDD' : C.grey);
  text(ctx, signed(s.v), x + CW - 36, y + 90 * z, font(60 * z, 800, D), loan ? C.yellow : plus ? C.white : C.red, 'right', -1);
}
function months(ctx, u) {
  let m = 0; while (u >= START[m + 1]) m++;
  const u0 = START[m], y = surfaceY(u), b = balance(u), inDebt = u >= 50;
  const cut = m === 7 ? inK(u, 61.9, 0.4) * (1 - inK(u, 67, 0.4)) : 0;
  ctx.save();
  for (const k of [54, 73, 83, 89.5]) M.shake(ctx, u, k, k === 54 ? 34 : 16, 5, 0.25);
  duo(ctx, u, y, inDebt ? C.red : C.ink, (c) => {
    const k = springU(u, u0 - 0.3, SPRING.snappy);
    rise(ctx, NAMES[m], X, P ? 330 : 350, P ? 132 : 140, c, k);
    const str = naira(b), z = M.fitSize(ctx, '−₦242,800', 800, D, LW, 250, -0.04), by = P ? 575 : 590;
    text(ctx, str, X - 6, by, font(z, 800, D), c, 'left', -0.04 * z);
    const o = owed(u);
    if (o) text(ctx, 'Owes ' + naira(o), X, by + (P ? 97 : 110), font(P ? 60 : 68, 700, D), c, 'left', -1);
  });
  const mine = S.filter((s) => s.m === m && u >= s.u - 0.3);
  const out = E.inCubic(prog(u, START[m + 1] - 0.35, START[m + 1]));
  mine.forEach((s, i) => {
    const k = springU(u, s.u - 0.15, SPRING.snappy);
    let slot = 0; for (let j = i + 1; j < mine.length; j++) slot += springU(u, mine[j].u - 0.3, SPRING.snappy);
    const gone = Math.max(out, cut);
    if (P) card(ctx, s, X + (1 - k) * (W + 40) - gone * (W + 60), 740 + slot * (m ? 196 : 158));
    else card(ctx, s, CX + (1 - k) * (W - CX + 40), (m ? 150 : 52) + slot * (m ? 196 : 141.5) + gone * H);
  });
  if (m === 7) cuts(ctx, u);
  ctx.restore();
}
function cuts(ctx, u) {
  const out = E.inCubic(prog(u, 66.9, 67.3)); if (u < 61.8 || out >= 1) return;
  const x = CX + out * W, c2 = C.white, y0 = P ? 740 : 90;
  const rows = [['Food', 'Food'], ['Danfo', 'Walks part of the way'], ['Light', 'Light'], ['Data', 'Data']];
  const kk = springU(u, 61.9, SPRING.snappy);
  ctx.fillStyle = C.ink; rrect(ctx, CX + (1 - kk) * W + out * W, y0, CW, 900, 36); ctx.fill();
  if (kk < 0.5) return;
  text(ctx, 'So it cuts', x + 44, y0 + 102, font(68, 800, D), C.yellow, 'left', -2);
  rows.forEach(([n], i) => {
    const a = 62 + i, k = inK(u, a - 0.1), y = y0 + 235 + i * 180; if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = 1; ctx.beginPath(); ctx.rect(CX, y - 90, W - CX, 175); ctx.clip();
    const dy = (1 - k) * 120, f = font(66, 700, D);
    text(ctx, n, x + 44, y + dy, f, c2, 'left', -1);
    if (n === 'Danfo') text(ctx, 'Walks part of the way', x + 44, y + 52 + dy, font(36, 500, D), '#C9C2B4');
    const olds = '₦' + n0(amt(6, n)), news = '₦' + n0(amt(7, n));
    const nw = layout(ctx, news, font(76, 800, D), -2).width, ow = layout(ctx, olds, font(50, 500, D), 0).width;
    const ox = x + CW - 44 - 330 - ow; text(ctx, olds, ox, y + dy, font(50, 500, D), '#C9C2B4');
    ctx.fillStyle = C.red; ctx.fillRect(ox - 8, y - 22 + dy, (ow + 16) * inK(u, a + 0.35, 0.3), 9);
    const k2 = springU(u, a + 0.4, SPRING.bouncy); if (k2 > 0) { ctx.translate(x + CW - 44 - nw / 2, y - 20 + dy); ctx.scale(k2, k2); text(ctx, news, 0, 22, font(76, 800, D), C.yellow, 'center', -2); }
    ctx.restore();
  });
}
function rent(ctx, u) {
  const ry = P ? 900 : 660; fill(ctx, C.red); ctx.save(); M.shake(ctx, u, 50, 40, 7, 0.3);
  const k = 1.25 - 0.25 * inK(u, 50, 0.5), push = 1 + (u - 50) * 0.012;
  ctx.translate(X, ry); ctx.scale(k * push, k * push); ctx.translate(-X, -ry);
  text(ctx, 'Rent', X - 20, ry, font(M.fitSize(ctx, 'Rent', 800, D, P ? CW : 800, 600, -0.05), 800, D), C.white, 'left', -0.05 * 430);
  ctx.restore();
  rise(ctx, '−₦300,000', CX, P ? 1130 : 520, M.fitSize(ctx, '−₦300,000', 800, D, CW, 300, -0.04), C.yellow, inK(u, 51));
  rise(ctx, 'Savings: ₦57,200', CX, P ? 1290 : 655, 84, C.white, inK(u, 52), 700);
}
function end(ctx, u) {
  const wipe = springU(u, 105.8, SPRING.snappy);
  fill(ctx, C.ink);
  rise(ctx, 'It survived.', X, P ? 420 : 300, 164, C.white, inK(u, 95.7));
  const row = (a, l, v, y, c, z = 118) => { const k = inK(u, a); rise(ctx, l, X, y, 60, C.white, k, 600, -0.01); rise(ctx, v, X, y + 124, z, c, k); };
  row(99, 'Left after January', naira(SIM[0].bal), P ? 640 : 480, C.yellow);
  row(100, 'Left after December', naira(SIM[11].bal), P ? 900 : 740, C.yellow);
  if (u >= 102) { const k = springU(u, 101.95, SPRING.snappy), y = P ? 1120 : 420, h = P ? 330 : 446, dx = P ? -(1 - k) * W : (1 - k) * W;
    ctx.fillStyle = C.red; rrect(ctx, CX + dx, y, CW, h, 36); ctx.fill();
    text(ctx, 'Still owes', CX + 44 + dx, y + (P ? 95 : 130), font(P ? 60 : 68, 600, D), C.white);
    const z = M.fitSize(ctx, naira(SIM[11].debt), 800, D, CW - 90, P ? 178 : 220, -0.04); text(ctx, naira(SIM[11].debt), CX + 40 + dx, y + (P ? 270 : 350), font(z, 800, D), C.white, 'left', -0.04 * z); }
  if (wipe > 0) { const y = H * (1 - wipe); ctx.save(); ctx.translate(0, y); ctx.fillStyle = C.yellow; ctx.fillRect(0, 0, W, H * 1.4);
    (P ? ['What’s', 'your', 'salary?'] : ['What’s your', 'salary?']).forEach((w, i) => rise(ctx, w, X - 8, (P ? 560 : 330) + i * (P ? 235 : 245), P ? 270 : 280, C.ink, inK(u, 106 + i * 0.3, 0.6), 800, -0.045));
    text(ctx, 'I’ll run yours next.', X, P ? 1190 : 750, font(76, 700, D), C.ink, 'left', -1.5);
    (P ? ['AI simulation, made 30 December 2026.', 'Food, fare, data and rent start from 2026', 'Lagos prices. Other costs are assumptions.']
      : ['AI simulation, made 30 December 2026.', 'Food, fare, data and rent start from 2026 Lagos prices. Other costs are assumptions.']).forEach((l, i) => text(ctx, l, X, (P ? 1390 : 900) + i * 54, font(40, 500, D), C.ink));
    ctx.restore(); }
}
M.film({
  fonts: [font(100, 800, D), font(40, 500, D), font(50, 700, D), font(50, 600, D)], images: {}, hits: HITS, samples: 8,
  draw(ctx, u) { if (u < 8) hook(ctx, u); else if (u >= 50 && u < 54) rent(ctx, u); else if (u < END) months(ctx, u); else end(ctx, u); },
});
