// Car Wash Tycoon – materialen och naturen (omritningen 22 dec 2026). Allt ritas i en ARK.Pix (P) i hela bildpunkter
// med ljuset uppifrån vänster: lövkronor i klungor, tegel och takpannor i rader, fönster med spröjs och reflex, markiser
// med våd och skugga, tunnor, lådor och krukor. Varje plats har sin egen natur (land, stad, hamn, öken och lyx).
const A = () => window.ARK;
export const GRON = [0xc2e86a, 0xa0d454, 0x74b444, 0x4c8e3a, 0x306a34, 0x224c30];
const MORKGRON = [0x9ad67e, 0x6cb45a, 0x448a4c, 0x2e6a3c, 0x1f4a2e, 0x18382a];
const ROSGRON = [0xb4dc70, 0x86c04a, 0x5a9a40, 0x3c7a38, 0x285a32, 0x1e4028];
const APELSIN = [0xffe08a, 0xffc050, 0xf09a38, 0xc86c28, 0x94481e, 0x643018];
export const TRA = [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a, 0x56321e];
export const STEN = [0xf0ece4, 0xd8d0c0, 0xb0a898, 0x8a8278, 0x645e58, 0x443e3c];

// en lövkrona: små klungor av blad som överlappar uppifrån och ner, ljusast uppe till vänster
export function krona(P, delar, ton = GRON, fro = 1, stor = 2) {
  const hash = A().hash, inne = (x, y) => delar.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [cx, cy, rx, ry] of delar) { x0 = Math.min(x0, cx - rx); x1 = Math.max(x1, cx + rx); y0 = Math.min(y0, cy - ry); y1 = Math.max(y1, cy + ry); }
  for (let y = Math.floor(y0); y <= y1; y++) for (let x = Math.floor(x0); x <= x1; x++) if (inne(x, y)) P.px(x, y, ton[4]);
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, bx = (x1 - x0) / 2, by = (y1 - y0) / 2;
  for (let y = Math.floor(y0), rad = 0; y <= y1 - 1; y += stor, rad++) for (let x = Math.floor(x0) + (rad % 2) * stor; x <= x1; x += stor * 2) {
    const px = x + Math.floor(hash(x, y, fro) * 2), py = y + Math.floor(hash(y, x, fro) * 2);
    if (!inne(px, py)) continue;
    const l = -(px - mx) / bx * 0.55 - (py - my) / by * 0.85 + (hash(px, py, fro + 3) - 0.5) * 0.5;
    const t = l > 0.72 ? 0 : l > 0.28 ? 1 : l > -0.3 ? 2 : 3;
    const satt = (a, b, c) => { if (inne(a, b)) P.px(a, b, ton[c]); };
    for (let i = -stor + 1; i < stor; i++) satt(px + i, py + 1, t + 1);
    for (let i = -stor + 1; i < stor; i++) satt(px + i, py, t);
    satt(px - 1, py - 1, t); satt(px, py - 1, Math.max(0, t - (stor > 1 ? 1 : 0)));
    satt(px + stor, py + 1, Math.min(5, t + 2));
  }
}
function stam(P, x, y, w, h) {
  P.rect(x, y, w, h, TRA[2]); P.rect(x, y, 1, h, TRA[1]); P.rect(x + w - 1, y, 1, h, TRA[3]);
  for (let i = 1; i < h; i += 3) P.px(x + 1 + (i % 2), y + i, TRA[3]);
  P.rect(x - 1, y + h - 2, 1, 2, TRA[2]); P.rect(x + w, y + h - 2, 1, 2, TRA[3]); P.rect(x, y, w, 2, TRA[4]);
}
const rita = (w, h, f) => { const P = A().Pix(w, h); f(P); P.kontur(); return P.canvas(); };
export function lovtrad(v) {
  return rita(26, 36, (P) => {
    P.skugga(13, 33, 10, 2, 0.28); stam(P, 11, 22, 4, 12);
    krona(P, [[13, 12, 11, 11], [8, 16, 7, 7], [18, 16, 7, 7]], v === 2 ? APELSIN : v === 3 ? ROSGRON : GRON, 5 + v);
    if (v === 1) for (const [x, y] of [[6, 13], [12, 8], [18, 12], [10, 18], [17, 19], [21, 16]]) { P.rect(x, y, 2, 2, 0xe8604c); P.px(x, y, 0xffb4a2); P.px(x + 1, y + 1, 0xc23e3a); }
  });
}
export function buske(v = 0) {
  return rita(20, 15, (P) => {
    P.skugga(10, 13, 8, 1, 0.28); krona(P, [[10, 8, 8, 5], [6, 9, 5, 4], [14, 9, 5, 4]], v === 1 ? ROSGRON : GRON, 11 + v);
    const f = [[0xfff8ec, 0xf6d050], [0xf6a0c0, 0xfff0a0], [0xb884d8, 0xfff0a0]][v % 3];
    for (const [x, y] of [[5, 8], [10, 5], [14, 9], [9, 10]]) { P.px(x - 1, y, f[0]); P.px(x + 1, y, f[0]); P.px(x, y - 1, f[0]); P.px(x, y + 1, f[0]); P.px(x, y, f[1]); }
  });
}
// landet: höbal · stan: träd i galler, planteringslåda, papperskorg · hamnen: tunnor, lådor, tågvirke · öknen: kaktus, palm,
// däckstapel, sten · lyxgatan: klippt cypress, kulbuske i urna, häck med rosor
function hobal() {
  return rita(22, 17, (P) => {
    P.skugga(11, 15, 9, 1, 0.28); P.rect(2, 4, 18, 11, 0xe2b84c); P.ellips(6, 9, 5, 6, 0xf6d878); P.ellips(6, 9, 3, 4, 0xe2b84c); P.ellips(6, 9, 1, 2, 0xb8862c);
    P.rect(6, 3, 13, 2, 0xfff0a0); P.rect(10, 13, 10, 2, 0xb8862c); for (let i = 0; i < 8; i++) P.px(11 + (i * 5) % 9, 5 + i, i % 2 ? 0xfff0a0 : 0xb8862c);
    P.rect(13, 3, 1, 12, 0xa46a3a); P.rect(18, 4, 1, 11, 0xa46a3a);
  });
}
function stadstrad() {
  return rita(26, 38, (P) => {
    P.rect(5, 30, 16, 7, 0x8a8278); P.rect(5, 30, 16, 1, 0xb0a898); P.rect(7, 31, 12, 5, 0x5a4434); for (let x = 7; x < 19; x += 2) P.rect(x, 31, 1, 5, 0x443e3c);
    P.skugga(13, 34, 7, 1, 0.3); stam(P, 12, 20, 3, 14); krona(P, [[13, 12, 10, 11]], GRON, 21); P.rect(9, 24, 1, 9, TRA[1]); P.rect(17, 24, 1, 9, TRA[3]); P.rect(9, 26, 9, 1, TRA[2]);
  });
}
function blomlada() {
  return rita(24, 16, (P) => {
    P.skugga(12, 14, 10, 1, 0.28); krona(P, [[12, 6, 10, 4]], GRON, 31);
    for (let i = 0; i < 6; i++) { const x = 4 + i * 3, y = 3 + (i * 7) % 4, c = [0xe8604c, 0xf6d050, 0xf6a0c0][i % 3]; P.rect(x, y, 2, 2, c); P.px(x, y, 0xfff8ec); }
    P.rect(1, 8, 22, 6, STEN[2]); P.rect(1, 8, 22, 1, STEN[0]); P.rect(1, 13, 22, 1, STEN[3]); for (const x of [7, 15]) P.rect(x, 9, 1, 4, STEN[3]);
  });
}
function papperskorg() {
  return rita(12, 17, (P) => { P.skugga(6, 15, 4, 1, 0.28); P.rect(2, 4, 8, 11, 0x448a4c); P.rect(2, 4, 2, 11, 0x9ad67e); P.rect(8, 4, 2, 11, 0x2e6a3c); P.rect(1, 3, 10, 2, 0x5e5658); P.rect(2, 3, 7, 1, 0x8a8278); P.rect(4, 8, 4, 3, 0xfff8ec); P.px(5, 9, 0x448a4c); P.px(6, 9, 0x448a4c); });
}
export function tunna(P, x, y, f = [0x9cc8f4, 0x5a90dc, 0x3d6cb8]) {
  P.rect(x, y + 1, 9, 11, f[1]); P.rect(x, y + 1, 2, 11, f[0]); P.rect(x + 7, y + 1, 2, 11, f[2]); P.rect(x + 1, y, 7, 2, f[0]); P.rect(x + 2, y, 5, 1, f[2]); P.rect(x, y + 4, 9, 1, f[2]); P.rect(x, y + 8, 9, 1, f[2]); P.rect(x + 1, y + 12, 7, 1, f[2]);
}
export function lada(P, x, y, w = 11, h = 10) {
  P.rect(x, y, w, h, TRA[1]); P.rect(x, y, w, 1, TRA[0]); P.rect(x, y + h - 1, w, 1, TRA[3]); P.rect(x + w - 1, y + 1, 1, h - 1, TRA[2]);
  for (let j = 3; j < h - 1; j += 3) P.rect(x + 1, y + j, w - 2, 1, TRA[2]);
  P.rect(x + 1, y + 1, 2, h - 2, TRA[0]); P.rect(x + w - 3, y + 1, 2, h - 2, TRA[2]); P.px(x + 1, y + 2, TRA[3]); P.px(x + w - 3, y + 2, TRA[3]);
}
function hamnsak(v) {
  return rita(26, 26, (P) => {
    P.skugga(13, 24, 11, 1, 0.28);
    if (v === 0) { tunna(P, 2, 11); tunna(P, 12, 12, [0xff9a84, 0xe8604c, 0xc23e3a]); tunna(P, 7, 2, [0xfff0a0, 0xf6d050, 0xd8a030]); }
    else if (v === 1) { lada(P, 2, 13); lada(P, 13, 12, 12, 12); lada(P, 7, 3); }
    else { // ett ankare på en stensockel
      P.rect(5, 19, 16, 5, STEN[2]); P.rect(5, 19, 16, 1, STEN[0]); P.rect(5, 23, 16, 1, STEN[3]);
      P.rect(12, 4, 3, 15, 0x5e5658); P.rect(12, 4, 1, 15, 0x8a8278); P.ellips(13, 3, 2, 2, 0x5e5658); P.px(13, 3, 0xd8d0c0); P.rect(8, 7, 11, 2, 0x5e5658); P.rect(8, 7, 11, 1, 0x8a8278);
      for (const [x, y] of [[6, 13], [7, 14], [8, 15], [9, 16], [10, 17], [11, 17], [15, 17], [16, 17], [17, 16], [18, 15], [19, 14], [20, 13]]) P.rect(x, y, 2, 2, 0x5e5658);
      P.rect(5, 11, 2, 3, 0x8a8278); P.rect(21, 11, 2, 3, 0x5e5658);
    }
  });
}
function gran() {
  return rita(24, 38, (P) => {
    P.skugga(12, 36, 8, 1, 0.28); stam(P, 11, 30, 3, 6);
    for (const [y, r] of [[30, 11], [23, 9], [16, 7], [9, 5]]) for (let j = 0; j < 9; j++) { const w = Math.round(r * (1 - j / 10)); for (let x = -w; x <= w; x++) { const l = -x / r + (A().hash(x, y - j, 3) - 0.5) * 0.7, t = j === 0 ? 4 : l > 0.55 ? 1 : l > -0.25 ? 2 : 3; P.px(12 + x, y - j + ((x + 40) % 3 === 0 && j === 0 ? 1 : 0), MORKGRON[t]); } }
    P.px(12, 0, MORKGRON[0]);
  });
}
function kaktus() {
  return rita(22, 32, (P) => {
    const G = [0xa8dc80, 0x6cb45a, 0x448a4c, 0x2e6a3c]; P.skugga(11, 30, 8, 1, 0.28);
    const pel = (x, y, w, h) => { P.rect(x, y + 1, w, h - 1, G[1]); P.rect(x + 1, y, w - 2, 1, G[0]); P.rect(x, y + 1, 1, h - 1, G[0]); P.rect(x + w - 1, y + 1, 1, h - 1, G[3]); P.rect(x + w - 2, y + 1, 1, h - 1, G[2]); for (let j = 2; j < h; j += 3) P.px(x + (w >> 1), y + j, 0xfff8ec); };
    pel(8, 3, 6, 27); pel(2, 9, 4, 10); P.rect(4, 17, 5, 3, G[1]); P.rect(4, 19, 5, 1, G[3]); pel(16, 6, 4, 9); P.rect(13, 13, 5, 3, G[1]); P.rect(13, 15, 5, 1, G[3]);
    P.rect(9, 1, 3, 2, 0xf6a0c0); P.px(10, 1, 0xfff0a0);
  });
}
function palm() {
  return rita(28, 38, (P) => {
    P.skugga(14, 36, 8, 1, 0.28);
    for (let y = 12; y < 36; y++) { const x = 13 + Math.round(Math.sin((y - 12) / 9) * 2); P.rect(x, y, 3, 1, y % 3 ? TRA[1] : TRA[3]); P.px(x, y, TRA[0]); P.px(x + 2, y, TRA[3]); }
    const G = [0xc2e86a, 0x86c04a, 0x4c8e3a, 0x306a34];
    for (const [ex, ey, b] of [[2, 14, 1], [26, 14, 2], [1, 6, 0], [27, 6, 1], [7, 1, 0], [21, 1, 1], [8, 18, 2], [20, 19, 3]]) for (let i = 0; i <= 14; i++) { const u = i / 14, x = Math.round(14 + (ex - 14) * u), y = Math.round(11 + (ey - 11) * u - Math.sin(u * Math.PI) * 3); P.px(x, y, G[Math.max(0, b - 1)]); P.px(x, y + 1, G[b]); if (i % 2 && i > 3) P.px(x, y + 2, G[Math.min(3, b + 1)]); }
    P.rect(12, 12, 2, 2, 0xa46a3a); P.rect(15, 13, 2, 2, 0x7c4a2a); P.px(12, 12, 0xe8b878);
  });
}
export function dack(P, cx, cy) { P.ellips(cx, cy, 6, 3, 0x443e3c); P.ellips(cx, cy - 1, 6, 3, 0x5e5658); P.ellips(cx, cy - 1, 3, 1, 0x2a2224); P.px(cx - 4, cy - 2, 0x8a8278); P.px(cx - 3, cy - 3, 0x8a8278); }
function dackstapel() {
  return rita(18, 25, (P) => { P.skugga(9, 23, 7, 1, 0.28); for (let i = 0; i < 4; i++) { const y = 19 - i * 4, c = i % 2 ? [0xff9a84, 0xe8604c, 0xc23e3a] : [0xfff8ec, 0xf0e4cc, 0xd8c8ac]; P.ellips(9, y, 7, 3, c[1]); P.rect(2, y - 3, 15, 3, c[1]); P.rect(2, y - 3, 2, 4, c[0]); P.rect(15, y - 3, 2, 4, c[2]); P.rect(4, y + 2, 11, 1, c[2]); } P.ellips(9, 4, 7, 3, 0xf4dccc); P.ellips(9, 4, 4, 1, 0x443e3c); });
}
export function stenar(P, x, y) { P.ellips(x + 6, y + 6, 6, 4, STEN[3]); P.ellips(x + 5, y + 5, 5, 3, STEN[2]); P.ellips(x + 4, y + 4, 3, 1, STEN[1]); P.ellips(x + 13, y + 8, 3, 2, STEN[3]); P.ellips(x + 12, y + 7, 2, 1, STEN[1]); }
function cypress() {
  return rita(18, 40, (P) => { P.skugga(9, 38, 7, 1, 0.28); krona(P, [[9, 19, 6, 15], [9, 26, 7, 8]], MORKGRON, 41); P.rect(3, 32, 12, 6, 0xf0ece4); P.rect(3, 32, 12, 1, 0xffffff); P.rect(12, 33, 3, 5, 0xc8c0b4); P.rect(2, 31, 14, 2, 0xfff8ec); P.rect(2, 32, 14, 1, 0xd8a030); });
}
function kulbuske() {
  return rita(22, 36, (P) => { P.skugga(11, 34, 7, 1, 0.28); P.rect(10, 14, 2, 14, TRA[2]); P.rect(10, 14, 1, 14, TRA[0]); krona(P, [[11, 7, 7, 7]], MORKGRON, 51); krona(P, [[11, 20, 5, 4]], MORKGRON, 52); P.rect(5, 26, 12, 8, 0x5a90dc); P.rect(5, 26, 3, 8, 0x9cc8f4); P.rect(14, 26, 3, 8, 0x3d6cb8); P.rect(4, 25, 14, 2, 0xf6d050); P.rect(4, 25, 14, 1, 0xfff0a0); });
}
function roshack() {
  return rita(26, 18, (P) => { P.skugga(13, 16, 11, 1, 0.28); for (let y = 4; y < 16; y++) for (let x = 2; x < 24; x++) P.px(x, y, MORKGRON[4]); krona(P, [[8, 9, 7, 7], [18, 9, 7, 7]], MORKGRON, 61); for (const [x, y] of [[5, 5], [11, 9], [17, 5], [21, 10], [6, 12], [14, 13]]) { P.rect(x, y, 3, 2, 0xe8604c); P.rect(x, y, 2, 1, 0xffb4c0); P.px(x + 1, y + 2, 0xa82a3a); } });
}
const NATUR = [
  [() => lovtrad(0), () => lovtrad(1), () => lovtrad(3), () => buske(0), hobal, () => buske(1)],
  [stadstrad, stadstrad, blomlada, papperskorg, stadstrad, blomlada],
  [gran, () => hamnsak(0), () => buske(0), () => hamnsak(1), gran, () => hamnsak(2)],
  [kaktus, palm, dackstapel, () => rita(20, 16, (P) => { P.skugga(9, 11, 8, 2, 0.28); stenar(P, 1, 2); }), kaktus, dackstapel],
  [cypress, kulbuske, roshack, cypress, kulbuske, roshack],
];
export const natur = (plats, i) => NATUR[plats][i % NATUR[plats].length]();

// ---------- mark: små saker som ligger på gräset ----------
export function markdekor(P, x, y, typ, r) {
  if (typ === 1) return;
  if (typ === 3) { if (r < 0.45) { for (let i = 0; i < 9; i++) P.px(x + i, y + (i > 2 && i < 6 ? 0 : 1), 0xc8a062); for (let i = 1; i < 7; i++) P.px(x + i, y + (i > 2 && i < 5 ? 1 : 2), 0xf2dca0); } else if (r < 0.7) { P.rect(x, y, 3, 2, 0xa07c48); P.px(x, y, 0xe8d8b8); P.px(x + 1, y, 0xc8b090); } else if (r < 0.85) { for (const [a, b] of [[0, 2], [1, 1], [2, 0], [2, 2], [3, 1], [4, 2], [4, 0]]) P.px(x + a, y + b, 0xa89040); } return; }
  if (r < 0.4) { const G = [0xa8d65a, 0x4c8a36, 0x386c2e]; for (const [a, b, c] of [[0, 1, 1], [0, 2, 1], [1, 3, 2], [2, 0, 0], [2, 1, 1], [2, 2, 1], [2, 3, 2], [4, 1, 0], [4, 2, 1], [3, 3, 2], [6, 2, 1], [5, 3, 2]]) P.px(x + a, y + b, G[c]); }
  else if (r < 0.75) { const f = r < 0.52 ? 0xfff8ec : r < 0.64 ? 0xf6a0c0 : 0xf6d050; for (const [a, b] of [[1, 1], [7, 3], [3, 6]]) { P.px(x + a - 1, y + b, f); P.px(x + a + 1, y + b, f); P.px(x + a, y + b - 1, f); P.px(x + a, y + b + 1, f); P.px(x + a, y + b, f === 0xf6d050 ? 0xd07428 : 0xf6d050); P.px(x + a, y + b + 2, 0x4c8a36); } }
  else if (r < 0.85) { P.rect(x, y + 1, 4, 2, 0x8a8278); P.rect(x + 1, y, 2, 1, 0xd8d0c0); P.px(x, y + 1, 0xb0a898); P.px(x + 5, y + 2, 0xb0a898); }
}

// ---------- material ----------
export function plank(P, x, y, w, h, t = TRA, steg = 4) {
  const hash = A().hash;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const rad = Math.floor(j / steg), k = j % steg, v = hash(rad, Math.floor((i + rad * 11) / 22), 7); P.px(x + i, y + j, k === steg - 1 ? t[3] : (i + rad * 11) % 22 === 0 ? t[3] : k === 0 ? A().mix(t[0], t[1], 0.4) : v < 0.33 ? t[1] : v < 0.66 ? A().mix(t[1], t[0], 0.3) : A().mix(t[1], t[2], 0.35)); }
}
export function takpannor(P, x, y, w, h, t = [0xf08a70, 0xd86048, 0xb04234, 0x7a2c2c], dx = 0) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const rad = Math.floor(j / 3), k = j % 3, u = (i + dx + (rad % 2) * 3) % 6; P.px(x + i, y + j, k === 2 ? t[3] : u === 5 ? t[2] : k === 0 ? (u < 3 ? t[0] : t[1]) : t[1]); }
}
export function tegel(P, x, y, w, h, t) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const rad = Math.floor(j / 3), k = j % 3, u = (i + (rad % 2) * 3) % 6; P.px(x + i, y + j, k === 2 || u === 5 ? t[2] : A().hash(Math.floor((i + (rad % 2) * 3) / 6), rad, 9) < 0.35 ? t[0] : t[1]); }
}
// ett fönster med karm, spröjs och reflex; ljus = varmt inifrån; lada = blomlåda under
export function fonster(P, x, y, w, h, o = {}) {
  P.rect(x, y, w, h, o.karm || 0xfff8ec); P.rect(x, y + h - 1, w, 1, 0xb8a88c); P.rect(x + w - 1, y, 1, h, 0xd8c8ac);
  for (let j = 1; j < h - 1; j++) for (let i = 1; i < w - 1; i++) P.px(x + i, y + j, o.ljus ? (j < 2 ? 0xf6a04a : (i + j) % 7 < 2 ? 0xfff8b0 : 0xffd860) : j < 2 ? 0x4a86b4 : (i + j) % 7 < 2 ? 0xe0f6ff : 0x8cccec);
  if (w > 7) P.rect(x + (w >> 1), y + 1, 1, h - 2, o.karm || 0xfff8ec); if (h > 7) P.rect(x + 1, y + (h >> 1), w - 2, 1, o.karm || 0xfff8ec);
  if (o.lada) { P.rect(x - 1, y + h, w + 2, 3, TRA[2]); P.rect(x - 1, y + h, w + 2, 1, TRA[1]); for (let i = 0; i < w + 1; i += 2) { P.px(x - 1 + i, y + h - 1, 0x4f9a44); P.px(x + i, y + h - 1, [0xe8604c, 0xf6d050, 0xf6a0c0][(i >> 1) % 3]); } }
}
export function dorr(P, x, y, w, h, t = [0x9cc8f4, 0x5a90dc, 0x3d6cb8]) {
  P.rect(x - 1, y - 1, w + 2, h + 1, 0xfff8ec); P.rect(x + w, y, 1, h, 0xd8c8ac); P.rect(x, y, w, h, t[1]); P.rect(x, y, 1, h, t[0]); P.rect(x, y, w, 1, t[2]); P.rect(x + w - 1, y, 1, h, t[2]);
  P.rect(x + 2, y + 2, w - 4, 4, 0xffd860); P.rect(x + 2, y + 2, w - 4, 1, 0xf6a04a); P.ram(x + 2, y + 8, w - 4, h - 10, t[2]); P.px(x + w - 2, y + (h >> 1) + 1, 0xfff0a0); P.rect(x - 1, y + h - 1, w + 2, 1, STEN[3]);
}
// en markis: våder i två färger med ljus överkant, skugga nertill och en tungad kant
export function markis(P, x, y, w, h, a = [0xff9a84, 0xe8604c, 0xb83838], b = [0xffffff, 0xfff8ec, 0xd8c8ac], bred = 4) {
  for (let i = 0; i < w; i++) { const n = Math.floor(i / bred), c = n % 2 ? b : a, k = i % bred; for (let j = 0; j < h; j++) P.px(x + i, y + j, j === 0 ? c[0] : j >= h - 2 ? c[2] : c[1]); if (k > 0 && k < bred - 1) P.px(x + i, y + h, c[2]); }
}
export function kruka(P, x, y, blom) {
  P.rect(x, y + 7, 7, 6, 0xc8503e); P.rect(x, y + 7, 2, 6, 0xf08a70); P.rect(x + 5, y + 8, 2, 5, 0x8c2e2a); P.rect(x - 1, y + 6, 9, 2, 0xd86048); P.rect(x - 1, y + 6, 9, 1, 0xf4a48c);
  krona(P, [[x + 3, y + 3, 5, 4]], GRON, x + y, 1); if (blom) for (const [a, b] of [[0, 2], [3, 0], [6, 3]]) { P.px(x + a, y + b, blom); P.px(x + a + 1, y + b, 0xfff8ec); }
}
export function slangvinda(P, cx, cy) { P.ellips(cx, cy, 4, 4, 0x284a88); P.ellips(cx, cy, 3, 3, 0x5a90dc); P.ellips(cx, cy, 2, 2, 0x3d6cb8); P.px(cx, cy, 0xfff0a0); P.px(cx - 2, cy - 2, 0xb8d8ff); P.px(cx - 1, cy - 3, 0xb8d8ff); P.rect(cx + 3, cy + 2, 1, 5, 0x3d6cb8); }
export function dunk(P, x, y, f) { P.rect(x, y + 2, 6, 7, f[1]); P.rect(x, y + 2, 1, 7, f[0]); P.rect(x + 5, y + 2, 1, 7, f[2]); P.rect(x, y + 8, 6, 1, f[2]); P.rect(x + 2, y, 3, 2, 0xfff8ec); P.rect(x + 1, y + 4, 4, 3, 0xfff8ec); P.px(x + 2, y + 5, f[2]); }
export const FF = { bla: [0x9cc8f4, 0x5a90dc, 0x3d6cb8], rod: [0xff9a84, 0xe8604c, 0xb83838], gul: [0xfff0a0, 0xf6d050, 0xc8862a], gron: [0xb8e08a, 0x7cc05a, 0x448a4c], lila: [0xe0b8f0, 0xa874d0, 0x7a4ca8], ora: [0xffc890, 0xf6a04a, 0xc06420] };
