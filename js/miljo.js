// Car Wash Tycoon – livet runt hallarna i Drömgården-stilen: kassakiosken längst bak med kassören, väntrummet med
// stolar, kaffe- och snacksautomat och tv, förarna som går mellan kassan, väntrummet och upphämtningen, lekplatsen med
// barnen, korvkiosken vid gatan och folket som promenerar på trottoarerna.
// En bildpunkt överallt, ljuset uppifrån vänster, sel-out-kontur på det som står på marken, varma färger.
import { PAL, rect, px, bild, skugga } from './skarm.js';
import { figur, utseende } from './figurer.js';
import { ikon } from './grafik.js';
import * as KO from './konst.js';
import { S, omr } from './lager.js';
import { K, L, F } from './fabrik.js';
import { VR, AUTOMAT, STOLAR, GANG_X } from './folk.js';
import { tillSkarm, partikel } from './karta.js';

const A = () => window.ARK;
const cache = new Map();
const minns = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export function rensaMiljo() { cache.clear(); }

// ---------- var sakerna står (kartans bildpunkter) ----------
export const KIOSK = { x: 100, w: 24 };                      // ön mellan banorna vid upphämtningen där kassan står
export const LEK = { x: 4, y: 96, w: 54, h: 80 };
export const KORV = { x: 178, y: 42, w: 44, h: 44, disk: 200 };
const KORV_KO = () => KORV.y + 48;                           // där kunden står vid korvkiosken (fötterna)

// ---------- kassakiosken (det som står still): ön, markisen och väggarna ----------
export function kioskBak() {
  return minns('kioskbak', () => {
    const P = A().Pix(24, 44), T = KO.TRA;
    P.skugga(12, 41, 12, 3, 0.25);
    // ön: kantsten och plattor
    for (let y = 4; y < 42; y++) for (let x = 0; x < 24; x++) { const k = (y - 4) % 6, m = (x + ((y - 4) / 6 | 0) % 2 * 4) % 8; P.px(x, y, y === 41 || x === 23 ? 0x948a7e : y === 4 || x === 0 ? 0xf0e8d8 : k === 5 || m === 7 ? 0xb4aa9a : k === 0 ? 0xe8e0d0 : 0xd8d0c0); }
    // inne i kiosken: panel, prislista och hyllan med doftgranar
    P.rect(2, 7, 20, 20, 0xe8d0a0); for (let x = 5; x < 22; x += 4) P.rect(x, 7, 1, 18, 0xd0b480); P.rect(2, 7, 20, 2, 0xb0946c);
    P.rect(3, 10, 5, 7, 0x2f80b0); P.rect(3, 10, 5, 1, 0x7ccbe6); P.rect(4, 12, 3, 1, 0xfff0a0); P.rect(4, 14, 2, 1, 0xc4ecf8);
    for (const [x, f] of [[17, 0x62ac5e], [20, 0xe8604c]]) { P.px(x, 10, f); P.rect(x - 1, 11, 3, 2, f); P.px(x, 13, T[3]); }
    P.rect(16, 15, 6, 1, T[2]);
    // hörnstolparna och glaset mot banorna
    for (const x of [0, 22]) { P.rect(x, 6, 2, 24, 0xfff8ec); P.rect(x + 1, 6, 1, 24, 0xd8c8ac); P.rect(x, 11, 2, 8, 0x7ccbe6); P.px(x, 11, 0xe0f6ff); P.px(x, 12, 0xc4ecf8); }
    // framsidan: plåt med blå list och en blomlåda på varje sida av skylten
    P.rect(0, 28, 24, 9, 0xfff8ec); P.rect(0, 28, 24, 1, 0xd8c8ac); P.rect(0, 33, 24, 2, 0x4fb3d9); P.rect(0, 33, 24, 1, 0xc4ecf8); P.rect(0, 36, 24, 1, 0xb0a088);
    for (const x of [2, 16]) { P.rect(x, 37, 6, 3, T[1]); P.rect(x, 37, 6, 1, T[0]); P.rect(x, 39, 6, 1, T[3]); P.rect(x, 35, 6, 2, 0x62ac5e); P.px(x + 1, 35, 0xf6a0c0); P.px(x + 4, 35, 0xf6d050); P.px(x + 3, 36, 0xfff8ec); }
    KO.markis(P, 0, 0, 24, 7);
    P.kontur();
    return P.canvas();
  });
}
// disken framför kassören (ritas efter henne, så att den döljer benen)
function kioskDisk() {
  return minns('kioskdisk', () => {
    const P = A().Pix(24, 12), T = KO.TRA;
    P.rect(1, 3, 22, 8, 0xfff8ec); P.rect(1, 3, 22, 2, T[1]); P.rect(1, 3, 22, 1, T[0]); P.rect(1, 5, 22, 1, T[3]); P.rect(1, 10, 22, 1, 0xd8c8ac);
    for (let x = 5; x < 22; x += 5) P.rect(x, 6, 1, 4, 0xe8dcc4);
    P.rect(2, 0, 8, 4, 0x4e4a52); P.rect(2, 0, 8, 1, 0x8a8494); P.rect(3, 1, 4, 2, 0x9ae08a); P.px(8, 1, 0xf6d050); P.px(8, 2, 0xe8604c);        // kassaapparaten
    P.rect(16, 1, 5, 3, 0xf6d050); P.rect(16, 1, 5, 1, 0xfff0a0); P.rect(18, 1, 1, 3, 0xd8a030);                                                     // dricksburken
    P.ellips(12, 8, 1, 1, 0xf6d050); P.px(11, 7, 0xfff0a0);
    P.kontur();
    return P.canvas();
  });
}
const KASSOR = { ...utseende(7, 'kund'), keps: true, troja: 0 };
// kassören vänder sig mot bilen som betalar och håller ut kortläsaren genom fönstret
export function ritaKassa(t, lista, synlig) {
  const y0 = L.disk - 18;
  if (!synlig(y0, y0 + 44)) return;
  let mot = -1, del = 0;
  F.banor.forEach((ba, i) => { const s = ba.st[ba.st.length - 1], b = s && s.bil; if (b && b.vidKassa && !b.vag.length) { mot = i; del = Math.min(1, b.t / 1.1); } });
  const fy = L.disk + 14;
  lista.push({ y: fy, rita: () => {
    const [sx, sy] = tillSkarm(112 - 8, fy - 26);
    const tittar = Math.floor(t / 3.1) % 3;
    const dir = mot >= 0 ? 2 : tittar === 1 ? 2 : 0, spegel = mot === 0 || (mot < 0 && Math.floor(t / 3.1) % 6 === 1);
    bild(figur(KASSOR, dir, 0), sx, sy, spegel);
    if (mot >= 0) {
      // kortläsaren i fönstret: skärmen blir grön och ett kvitto kommer ut
      const tx = mot === 0 ? sx - 5 : sx + 17, ty = sy + 14;
      rect(tx, ty, 5, 6, PAL.kontur); rect(tx + 1, ty + 1, 3, 2, del > 0.6 ? '#62c86a' : '#7ccbe6'); rect(tx + 1, ty + 4, 3, 1, PAL.sten2);
      if (del > 0.6) { rect(tx + 1, ty - 3, 3, 3, PAL.vit); px(tx + 2, ty - 2, PAL.sten2); }
    } else if (Math.floor(t * 2) % 7 === 0) px(sx + 8, sy + 14, PAL.vit);   // räknar sedlar
  } });
  lista.push({ y: fy + 1, rita: () => { const [sx, sy] = tillSkarm(KIOSK.x, L.disk + 1); bild(kioskDisk(), sx, sy); } });
}

// ---------- väntrummet ----------
export function vantrumBild(n) {
  return minns('vr' + n, () => {
    const v = VR(), W = v.w, Hh = v.h, P = A().Pix(W, Hh), hash = A().hash, T = KO.TRA;
    const vaxt = (x, y) => { KO.krona(P, [[x + 4, y + 4, 5, 4]], KO.GRON, 33, 1); P.rect(x + 1, y + 8, 7, 6, 0xd86048); P.rect(x + 1, y + 8, 7, 1, 0xf08a70); P.rect(x + 6, y + 9, 2, 5, 0xa03c30); P.rect(x + 1, y + 10, 5, 1, 0xf4a48c); };
    if (!n) {
      // ingen väntsal än: en stenlagd gård med en bänk och krukväxter
      for (let y = 30; y < Hh - 2; y++) for (let x = 2; x < W - 2; x++) { const kx = (x - 2) % 8, ky = (y - 30) % 8, r = hash(x >> 3, y >> 3, 3); P.px(x, y, kx === 7 || ky === 7 ? 0xb4aa9a : kx === 0 || ky === 0 ? 0xe8e0d0 : r < 0.3 ? 0xccc2b0 : r < 0.65 ? 0xd4cab8 : 0xdad2c2); }
      P.skugga(29, 69, 20, 2, 0.3);
      for (const x of [12, 43]) { P.rect(x, 54, 3, 15, 0x4e4a52); P.rect(x, 54, 1, 15, 0x8a8494); }
      for (const [y, h] of [[54, 3], [58, 3], [63, 3]]) { P.rect(10, y, 38, h, T[1]); P.rect(10, y, 38, 1, T[0]); P.rect(10, y + h - 1, 38, 1, T[3]); }
      vaxt(2, 80); vaxt(W - 13, 80);
      P.kontur();
      return P.canvas();
    }
    // golvet: breda trägolvsplankor med ljus kant och kvistar
    for (let y = 10; y < Hh - 4; y++) for (let x = 3; x < W - 3; x++) {
      const rad = ((y - 10) / 5) | 0, k = (y - 10) % 5, m = (x + rad * 11) % 21, r = hash(rad, ((x + rad * 11) / 21) | 0, 6);
      let c = r < 0.33 ? 0xdca866 : r < 0.66 ? 0xe4b474 : 0xd49c5a;
      if (k === 4 || m === 0) c = 0xa8703c; else if (k === 0) c = 0xf0c88a; else if (hash(x, y, 7) > 0.97) c = 0xc08848;
      if (y < 13) c = A().mix(c, 0x3a2622, 0.28);
      P.px(x, y, c);
    }
    // mattan: röd med mönstrad bård och fransar
    P.rect(6, 31, 44, 56, 0x8c2e2a); P.rect(7, 32, 42, 54, 0xc8503e); P.rect(9, 34, 38, 50, 0xf0c88a); P.rect(10, 35, 36, 48, 0xd86048);
    for (let y = 37; y < 83; y += 6) for (let x = 13 + ((y - 37) / 6 % 2) * 4; x < 45; x += 8) { P.px(x, y - 1, 0xf4a48c); P.px(x - 1, y, 0xf4a48c); P.px(x + 1, y, 0xf4a48c); P.px(x, y, 0xfff0a0); P.px(x, y + 1, 0xb04234); }
    for (let x = 7; x < 49; x += 2) { P.px(x, 30, 0xfff0d0); P.px(x, 87, 0xfff0d0); }
    // väggarna: tapet med grön panel, fönster, sidoväggar och låg framvägg
    P.rect(0, 0, W, 3, 0xf0e4cc); P.rect(0, 0, W, 1, 0xfffdf4); P.rect(0, 2, W, 1, 0xc8b490);
    for (let y = 3; y < 10; y++) for (let x = 0; x < W; x++) P.px(x, y, y > 6 ? (y === 7 ? 0xb8e08a : y === 9 ? 0x4e8a3a : x % 5 === 4 ? 0x62a044 : 0x7cc05a) : x % 4 === 0 ? 0xf6e6cf : 0xfff8ec);
    P.rect(26, 0, 12, 10, T[1]); P.rect(26, 0, 12, 1, T[0]); P.rect(26, 0, 1, 10, T[0]); P.rect(28, 2, 8, 5, 0xc4ecf8); P.rect(28, 2, 3, 2, 0xffffff); P.px(36, 8, 0xf6d050);
    P.rect(26, 10, 12, 3, 0x5a6a48); P.rect(27, 10, 10, 1, 0x8aa06a); for (let x = 28; x < 37; x += 2) P.px(x, 11, 0x46543a);       // dörrmattan
    for (const x of [0, W - 3]) for (let y = 3; y < Hh; y++) for (let i = 0; i < 3; i++) P.px(x + i, y, y % 9 === 8 ? 0xd8c8ac : i === 0 ? 0xfffdf4 : i === 2 ? 0xd0bc98 : 0xf0e4cc);
    P.rect(W - 3, 22, 3, 18, 0xdca866); P.rect(W - 3, 22, 3, 1, T[3]); P.rect(W - 3, 39, 3, 1, T[3]);
    P.rect(0, Hh - 4, W, 4, 0xf0e4cc); P.rect(0, Hh - 4, W, 1, 0xfffdf4); P.rect(0, Hh - 2, W, 1, 0xd8c8ac); P.rect(0, Hh - 1, W, 1, 0xb0946c); for (let x = 9; x < W; x += 10) P.rect(x, Hh - 3, 1, 2, 0xd8c8ac);
    // stolarna: blå skalstolar med blanka ben
    for (const [x, y] of STOLAR()) {
      P.rect(x - 4, y - 2, 9, 1, 0x8c3e30);
      P.rect(x - 5, y - 15, 10, 7, 0x3d6cb8); P.rect(x - 4, y - 16, 8, 1, 0x7aaaee); P.rect(x - 5, y - 15, 1, 6, 0x7aaaee); P.rect(x - 3, y - 14, 6, 4, 0x5a90dc); P.rect(x - 3, y - 14, 5, 1, 0x9cc8f4);
      P.rect(x - 5, y - 9, 10, 5, 0x5a90dc); P.rect(x - 5, y - 9, 10, 1, 0xb8d8ff); P.rect(x - 4, y - 8, 4, 1, 0x7aaaee); P.rect(x - 5, y - 5, 10, 1, 0x284a88);
      for (const lx of [x - 4, x + 3]) { P.px(lx, y - 4, 0xd8d0c0); P.rect(lx, y - 3, 1, 2, 0x645e58); }
    }
    if (n >= 2) {
      // kaffeautomaten: varm träfront, kaffekopp på skylten, knappar och kopphållare
      P.rect(5, 1, 12, 19, T[3]); P.rect(5, 1, 12, 1, T[0]); P.rect(5, 1, 1, 18, T[1]); P.rect(16, 2, 1, 18, T[4]);
      P.rect(6, 3, 10, 6, 0x2a1c1e); P.rect(8, 5, 5, 3, 0xfff8ec); P.px(13, 6, 0xfff8ec); P.rect(8, 5, 5, 1, 0x96643c); P.px(9, 3, 0xd8c8ac); P.px(11, 4, 0xd8c8ac);
      for (let i = 0; i < 3; i++) P.rect(13, 10 + i * 2, 2, 1, [0xe8604c, 0x7cc05a, 0xf6d050][i]);
      P.rect(7, 11, 5, 7, 0x382c34); P.rect(8, 11, 3, 1, 0x8a8494); P.rect(7, 17, 5, 1, 0x8a8494); P.rect(5, 19, 12, 1, 0x3a2012);
    }
    if (n >= 3) {
      // snacksautomaten: blå med glasfront och tre hyllor med godis
      P.rect(41, 1, 12, 19, 0x3d6cb8); P.rect(41, 1, 12, 1, 0x9cc8f4); P.rect(41, 1, 1, 18, 0x7aaaee); P.rect(52, 2, 1, 18, 0x284a88); P.rect(43, 2, 7, 1, 0xfff0a0);
      P.rect(42, 4, 8, 12, 0xe0f6ff);
      const f = [0xe8604c, 0xf6d050, 0x7cc05a, 0xa874d0, 0xf6a04a, 0xff9a84];
      for (let r = 0; r < 3; r++) { for (let i = 0; i < 3; i++) { P.rect(43 + i * 2 + (r % 2), 5 + r * 4, 1, 2, f[(r * 3 + i) % f.length]); } P.rect(42, 7 + r * 4, 8, 1, 0x7a9ab8); }
      P.px(48, 4, 0xffffff); P.px(47, 5, 0xffffff);
      P.rect(50, 5, 2, 7, 0x284a88); P.px(50, 6, 0xf6d050); P.px(50, 8, 0xfff8ec); P.px(50, 10, 0xfff8ec); P.rect(42, 17, 8, 2, 0x2a1c1e); P.rect(43, 17, 6, 1, 0x4e4a52); P.rect(41, 19, 12, 1, 0x1c3666);
    }
    vaxt(W - 14, 88);
    // tidningsbordet nere till vänster
    P.rect(6, 92, 14, 6, T[1]); P.rect(6, 92, 14, 1, T[0]); P.rect(6, 97, 14, 1, T[3]); P.rect(7, 98, 2, 4, T[3]); P.rect(17, 98, 2, 4, T[3]); P.rect(8, 93, 4, 3, 0xe8604c); P.rect(8, 93, 4, 1, 0xfff8ec); P.rect(13, 94, 4, 2, 0x7ccbe6); P.px(13, 94, 0xffffff);
    if (n >= 4) { P.rect(18, 2, 9, 7, 0x2a1c1e); P.rect(18, 2, 9, 1, 0x645e58); P.rect(19, 3, 7, 5, 0x3e9ad0); P.rect(21, 9, 3, 1, 0x645e58); }   // tv:n på väggen
    else { P.rect(19, 3, 5, 4, T[2]); P.rect(20, 4, 3, 2, 0x7ccbe6); P.px(21, 5, 0x62ac5e); }                                                      // en tavla
    P.kontur();
    return P.canvas();
  });
}
// det som rör sig i väntrummet: automaternas lampor, tv:n och kaffet som rinner
export function ritaVantrum(t, lista, synlig) {
  const v = VR(), n = omr('kafe');
  if (n < 2 || !synlig(v.y, v.y + v.h)) return;
  const handlar = (vad) => F.folk.some((p) => p.fas === 'handlar' && p.automat === vad);
  lista.push({ y: v.y + 21, rita: () => {
    const [sx, sy] = tillSkarm(v.x, v.y);
    px(sx + 14, sy + 10, Math.floor(t * 2) % 2 ? '#62c86a' : '#2e6a3c');
    if (handlar('kaffe')) { rect(sx + 9, sy + 15, 1, 2, '#7c4a2a'); rect(sx + 8, sy + 16, 3, 2, PAL.vit); if (Math.floor(t * 4) % 2) px(sx + 9, sy + 13, 'rgba(255,248,236,0.8)'); }
    if (n >= 3) {
      px(sx + 51, sy + 13, Math.floor(t * 1.5) % 2 ? '#f6d050' : '#a87020');
      if (handlar('snacks')) { const f = Math.floor(t * 6) % 4; rect(sx + 44, sy + 6 + f * 3, 2, 2, PAL.rod1); }
    }
    if (n >= 4) {
      // tv:n: en bild som byter färg och en liten figur som springer över skärmen
      const sc = ['#3e9ad0', '#62c86a', '#f6a04a', '#a874d0'][Math.floor(t / 2) % 4];
      rect(sx + 19, sy + 3, 7, 5, sc); px(sx + 19 + Math.floor(t * 5) % 7, sy + 6, PAL.vit); px(sx + 19, sy + 3, '#c4ecf8');
    }
  } });
}
// förarna: går, sitter, handlar och dricker kaffe
export function ritaForare(t, lista, synlig) {
  for (const p of F.folk) {
    if (!synlig(p.y - 30, p.y + 4)) continue;
    lista.push({ y: p.y, rita: () => {
      const [sx, sy] = tillSkarm(Math.round(p.x - 8), Math.round(p.y - 26)), look = utseende(p.fro, 'kund');
      let dir = 0, spegel = false, nr = 0;
      if (p.gar) { dir = Math.abs(p.dx) > Math.abs(p.dy) ? 2 : p.dy > 0 ? 0 : 1; spegel = dir === 2 && p.dx < 0; nr = 1 + (Math.floor(t * 8 + p.id) % 2); }
      else if (p.fas === 'handlar') dir = 1;
      else if (p.fas === 'framme') { dir = 2; spegel = false; }
      else if (p.fas === 'sitter' && p.plats && p.plats.typ === 'sitt') nr = 3;
      else if (Math.floor(t / 2.3 + p.id) % 5 === 0) { dir = 2; spegel = p.id % 2 === 0; }   // står och tittar sig omkring
      if (nr !== 3) skugga(sx + 8, sy + 25, 5, 2);
      bild(figur(look, dir, nr), sx, sy, spegel);
      // kaffekoppen och snacksen i handen
      if (dir === 0 && (p.kaffe === true || p.snacks === true)) {
        const hy = sy + (nr === 3 ? 19 : 16);
        if (p.kaffe === true) { rect(sx + 12, hy, 3, 3, PAL.vit); px(sx + 12, hy + 2, PAL.vit2); if (Math.floor(t * 3 + p.id) % 3 === 0) px(sx + 13, hy - 2, 'rgba(255,248,236,0.8)'); }
        else { rect(sx + 1, hy, 3, 2, PAL.rod1); px(sx + 1, hy, PAL.gul0); }
      }
      // väntar vid upphämtningen: vinkar när bilen kommer
      if (p.fas === 'framme') px(sx + 13, sy + 12 - (Math.floor(t * 6) % 2), PAL.vit);
    } });
  }
}

// ---------- lekplatsen ----------
export function lekBild(n) {
  return minns('lek' + n, () => {
    const P = A().Pix(LEK.w, LEK.h), hash = A().hash, T = KO.TRA, W = LEK.w, Hh = LEK.h;
    // gräset med klippta ränder, gummimattor under gungan och kanan
    for (let y = 4; y < Hh - 2; y++) for (let x = 2; x < W - 2; x++) { const r = hash(x, y, 9); P.px(x, y, r < 0.03 ? 0xd4f0a4 : r > 0.97 ? 0x8cc060 : ((x + y) >> 3) % 2 ? 0xb4de86 : 0xa6d478); }
    const matta = (x, y, w, h, c) => { P.rect(x, y, w, h, c[2]); P.rect(x, y, w, h - 1, c[1]); P.rect(x, y, w, 1, c[0]); for (let j = 2; j < h - 1; j += 3) for (let i = 2 + (j % 2); i < w - 1; i += 4) P.px(x + i, y + j, c[2]); };
    matta(32, 20, 18, 22, [0xf8d8a0, 0xe8b878, 0xc8945a]);
    if (n >= 2) matta(9, 38, 14, 10, [0x9cc8f4, 0x7aaaee, 0x5a90dc]);
    // staketet: plankor i glada färger med runda toppar
    const FG = [[0xff9a84, 0xe8604c], [0xfff0a0, 0xf6d050], [0x9cc8f4, 0x5a90dc], [0xb8e08a, 0x7cc05a]];
    for (const y of [0, Hh - 8]) { P.rect(1, y + 3, W - 2, 1, T[0]); P.rect(1, y + 4, W - 2, 1, T[2]); for (let x = 1, i = 0; x < W - 3; x += 5, i++) { const f = FG[i % 4]; P.rect(x, y + 1, 3, 6, f[1]); P.rect(x, y + 1, 1, 6, f[0]); P.px(x + 1, y, f[0]); } }
    for (let y = 7, i = 0; y < Hh - 9; y += 5, i++) for (const x of [0, W - 3]) { const f = FG[(i + 1) % 4]; P.rect(x, y, 3, 4, f[1]); P.rect(x, y, 3, 1, f[0]); P.rect(x + 1, y + 4, 1, 1, T[2]); }
    // sandlådan med träkant, sandslott, hink och spade
    P.rect(5, 52, 20, 19, T[2]); P.rect(5, 52, 20, 2, T[0]); P.rect(5, 52, 1, 18, T[0]); P.rect(5, 70, 20, 1, T[4]); P.rect(7, 54, 16, 15, 0xecd092); P.rect(7, 54, 16, 1, 0xc8a062);
    for (let i = 0; i < 16; i++) P.px(8 + ((hash(i, 1, 4) * 14) | 0), 56 + ((hash(i, 2, 4) * 12) | 0), i % 2 ? 0xfbeabc : 0xd0a868);
    P.rect(19, 57, 3, 4, 0xd8b070); P.rect(19, 57, 1, 4, 0xfbeabc); P.px(19, 56, 0xfbeabc); P.px(21, 56, 0xd8b070);
    P.rect(18, 64, 4, 3, 0xe8604c); P.rect(18, 64, 4, 1, 0xff9a84); P.px(19, 63, 0x8a8278); P.px(20, 63, 0x8a8278);
    // gungan: en ställning med snedben och en bom överst
    for (const x of [30, 50]) { P.linje(x + 1, 11, x - 1, 34, 0x3d6cb8); P.linje(x + 1, 11, x + 2, 34, 0x3d6cb8); P.linje(x, 11, x - 2, 34, 0x9cc8f4); }
    P.rect(29, 9, 24, 3, 0xe8604c); P.rect(29, 9, 24, 1, 0xff9a84); P.rect(29, 11, 24, 1, 0xb83838); for (const x of [37, 45]) P.px(x, 11, 0xfff0a0);
    if (n >= 2) {
      // rutschkanan: stege, torn med tak och en gul kana med höga kanter
      P.rect(5, 12, 5, 30, T[3]); P.rect(5, 12, 1, 30, T[0]); P.rect(9, 12, 1, 30, T[2]); for (let y = 14; y < 42; y += 4) { P.rect(6, y, 3, 1, T[0]); P.rect(6, y + 1, 3, 1, T[2]); }
      P.rect(9, 9, 13, 8, 0x3d6cb8); P.rect(9, 9, 13, 1, 0x9cc8f4); for (let x = 11; x < 22; x += 3) P.rect(x, 10, 1, 6, 0x7aaaee); P.rect(9, 16, 13, 1, 0x284a88);
      P.rect(11, 17, 9, 26, 0xd8a030); P.rect(12, 17, 7, 26, 0xf6d050); P.rect(11, 17, 1, 26, 0xfff0a0); P.rect(14, 17, 2, 25, 0xfff0a0); P.rect(11, 42, 9, 1, 0xa87020);
    }
    if (n >= 3) {
      // studsmattan med blå kantskydd och fjädrar
      P.ellips(41, 61, 11, 7, 0x6a9a48); P.ellips(41, 58, 11, 7, 0x284a88); P.ellips(41, 57, 11, 7, 0x5a90dc); P.ellips(40, 56, 9, 5, 0x9cc8f4); P.ellips(41, 57, 8, 5, 0x382c34); P.ellips(39, 55, 4, 2, 0x5e5658);
    } else { P.ellips(41, 60, 7, 4, 0x7cb04c); KO.krona(P, [[41, 56, 7, 5]], KO.GRON, 44, 1); P.px(38, 54, 0xf6a0c0); P.px(43, 57, 0xf6a0c0); P.px(44, 53, 0xfff8ec); }
    P.kontur();
    return P.canvas();
  });
}
const BARN = [17, 23, 41, 59].map((f) => ({ ...utseende(f, 'kund'), barn: true, keps: false }));
function barnet(i, x, y, dir, nr, spegel = false, hopp = 0) {
  const [sx, sy] = tillSkarm(Math.round(x - 8), Math.round(y - 26));
  skugga(sx + 8, sy + 25 + hopp, 4, 1);
  bild(figur(BARN[i], dir, nr), sx, sy, spegel);
}
export function ritaLek(t, lista, synlig) {
  const n = omr('lek');
  if (!n || !synlig(LEK.y, LEK.y + LEK.h)) return;
  const X = LEK.x, Y = LEK.y;
  // gungan: barnet åker fram och tillbaka, kedjorna följer med
  const sv = Math.sin(t * 2.4), gy = Y + 33 + Math.round(sv * 4);
  lista.push({ y: gy, rita: () => {
    const [bx, by] = tillSkarm(X + 41, Y + 11), [, ey] = tillSkarm(0, gy - 12);
    for (const dx of [-4, 4]) for (let y = by; y < ey; y += 2) px(bx + dx, y, PAL.sten3);
    barnet(0, X + 41, gy, sv > 0 ? 0 : 1, 3);
    const [, sy] = tillSkarm(0, gy - 4); rect(bx - 5, sy, 11, 2, PAL.tra2);
  } });
  // sandlådan: ett barn som gräver, och sanden yr ibland
  lista.push({ y: Y + 66, rita: () => {
    barnet(1, X + 13, Y + 66, 0, 3);
    if (Math.floor(t * 3) % 4 === 0) { const [sx, sy] = tillSkarm(X + 17, Y + 60); px(sx, sy - (Math.floor(t * 6) % 3), '#e2c27e'); px(sx + 2, sy, '#c8a062'); }
  } });
  if (n >= 2) {
    // rutschkanan: upp för stegen, ner för kanan sittande, och tillbaka runt
    const T = 7, a = (t % T) / T;
    let x, y, dir = 1, nr = 1 + (Math.floor(t * 8) % 2), hopp = 0;
    if (a < 0.4) { x = X + 7; y = Y + 44 - (a / 0.4) * 28; }
    else if (a < 0.5) { x = X + 7 + ((a - 0.4) / 0.1) * 8; y = Y + 16; dir = 2; }
    else if (a < 0.62) { x = X + 15; y = Y + 18 + ((a - 0.5) / 0.12) * 26; dir = 0; nr = 3; }
    else { const b = (a - 0.62) / 0.38; x = X + 15 - b * 8; y = Y + 46 - Math.sin(b * Math.PI) * 2; dir = 2; }
    lista.push({ y, rita: () => barnet(2, x, y, dir, nr, dir === 2 && a > 0.62, hopp) });
  }
  if (n >= 3) {
    // studsmattan: barnet studsar och skuggan står kvar
    const h = Math.round(Math.abs(Math.sin(t * 3.2)) * 8);
    lista.push({ y: Y + 60, rita: () => barnet(3, X + 41, Y + 60 - h, 0, h > 5 ? 2 : 0, false, h) });
  }
}

// ---------- korvkiosken vid gatan ----------
function korvFram(n) {
  return minns('korvfram' + n, () => {
    const P = A().Pix(KORV.w, KORV.h), T = KO.TRA;
    const flaska = (x, y, f) => { P.rect(x, y + 1, 2, 4, f[1]); P.px(x, y + 1, f[0]); P.px(x, y, f[2]); };
    if (n === 1) {
      // korvvagnen: grill med korvar, röd list och ekerhjul
      P.rect(5, 27, 27, 11, 0xf0ece4); P.rect(5, 27, 27, 1, 0xffffff); P.rect(31, 28, 1, 10, 0xb0a898); P.rect(5, 32, 27, 2, 0xe8604c); P.rect(5, 32, 27, 1, 0xff9a84); P.rect(5, 37, 27, 1, 0x8a8278);
      P.rect(7, 28, 15, 3, 0x382c34); for (let i = 0; i < 4; i++) { P.rect(8 + i * 3.5, 28, 3, 2, 0xc8503e); P.px(8 + i * 3.5, 28, 0xff9a84); }
      flaska(24, 24, KO.FF.rod); flaska(27, 24, KO.FF.gul);
      for (const x of [11, 26]) { P.ellips(x, 38, 4, 4, 0x443e3c); P.ellips(x, 38, 2, 2, 0xd8d0c0); P.px(x, 38, 0xe8604c); }
      P.rect(32, 30, 5, 1, T[2]); P.rect(32, 29, 5, 1, T[0]);
    } else {
      // disken med korvar på fat, ketchup och senap, och markisen med korven på taket
      P.rect(3, 29, 38, 11, 0xfff4dc); P.rect(2, 28, 40, 3, T[1]); P.rect(2, 28, 40, 1, T[0]); P.rect(2, 30, 40, 1, T[3]); P.rect(3, 34, 38, 3, 0xe8604c); P.rect(3, 34, 38, 1, 0xff9a84); P.rect(3, 39, 38, 1, 0xb0946c);
      for (let x = 6; x < 40; x += 6) P.rect(x, 35, 3, 1, 0xf6d050);
      P.rect(5, 26, 9, 2, 0xe8b878); P.rect(5, 25, 9, 1, 0xc8503e); P.px(6, 25, 0xff9a84); P.px(9, 25, 0xf6d050); P.px(12, 25, 0xf6d050);
      flaska(32, 23, KO.FF.rod); flaska(35, 23, KO.FF.gul); flaska(38, 23, KO.FF.gron);
      KO.markis(P, 1, 5, 42, 8, [0xff9a84, 0xe8604c, 0xb83838], [0xfff0a0, 0xf6d050, 0xd8a030], 5);
      P.rect(12, 3, 20, 5, 0xe8b878); P.rect(13, 3, 18, 1, 0xf8dca8); P.rect(12, 7, 20, 1, 0xa46a3a); P.rect(10, 1, 24, 4, 0xc8503e); P.rect(11, 0, 22, 1, 0xff9a84); P.rect(11, 4, 22, 1, 0x8c2e2a); for (let x = 12; x < 32; x++) P.px(x, 2 + ((x >> 1) % 2), 0xf6d050);
      if (n >= 3) for (let x = 2, i = 0; x < 43; x += 5, i++) { P.px(x, 13, 0x645e58); P.rect(x, 14, 1, 1, [0xfff0a0, 0xff9a84, 0xb8d8ff, 0xb8f0a0][i % 4]); }
    }
    P.kontur();
    return P.canvas();
  });
}
export function korvBild(n) {
  return minns('korv' + n, () => {
    const P = A().Pix(KORV.w, KORV.h), T = KO.TRA;
    P.skugga(22, 41, 20, 2, 0.3);
    if (n === 1) {
      // parasollet bakom vagnen
      P.rect(34, 12, 2, 28, T[2]); P.rect(34, 12, 1, 28, T[0]); P.rect(31, 39, 8, 2, 0x645e58);
      for (let y = 0; y < 12; y++) { const b = Math.round(Math.sqrt(1 - ((11 - y) / 12) ** 2) * 14); for (let x = -b; x <= b; x++) { const del = Math.floor(((x / Math.max(1, b)) + 1) * 3.49); P.px(29 + x + (x > 14 ? 0 : 0), y + 1, del % 2 ? (y < 4 ? 0xffffff : x > b * 0.5 ? 0xd8c8ac : 0xfff8ec) : y < 4 ? 0xff9a84 : x > b * 0.5 ? 0xb83838 : 0xe8604c); } }
      P.rect(29, 0, 1, 1, 0xf6d050);
    } else {
      // kioskens rum: trävägg, hylla med läsk och en grytbrits i lampljus
      P.rect(3, 10, 38, 30, 0x96643c); for (let x = 3; x < 41; x++) for (let y = 13; y < 28; y++) P.px(x, y, x % 6 === 5 ? 0x7c4a2a : y < 15 ? 0x7c4a2a : 0xb87c48);
      P.rect(3, 10, 2, 30, 0xfff4dc); P.rect(39, 10, 2, 30, 0xd8c8ac);
      for (const y of [19, 25]) { P.rect(6, y, 32, 1, T[0]); P.rect(6, y + 1, 32, 1, T[4]); }
      for (let i = 0; i < 9; i++) { const f = [KO.FF.rod, KO.FF.gron, KO.FF.gul, KO.FF.bla][i % 4]; if (i < 3 || i > 5) { P.rect(7 + i * 3.5, 15, 2, 4, f[1]); P.px(7 + i * 3.5, 15, f[0]); } }
    }
    P.kontur();
    const c = P.canvas();
    c.getContext('2d').drawImage(korvFram(n), 0, 0);
    return c;
  });
}
const KORVSALJ = { ...utseende(91, 'kund'), keps: true, troja: 2 };
// gångtrafikanterna: på trottoaren vid gatan överst och vid utfarten längst ner; vid korvkiosken stannar en del och handlar
const GANG = [];
let gangNasta = 1, korvH = null;
export const korvHandelse = (f) => { korvH = f; };
function nyGangare() {
  const nere = Math.random() < 0.35, hoger = Math.random() < 0.5;
  const y = nere ? L.utfart + 33 : 38;
  GANG.push({ x: hoger ? -10 : K.W + 10, y, mal: hoger ? K.W + 12 : -12, nere, fas: 'gar', t: 0, look: utseende(Math.floor(Math.random() * 1e6), 'kund'), fart: 16 + Math.random() * 10, hund: Math.random() < 0.15 });
}
export function ritaGatan(t, dt, lista, synlig) {
  const n = omr('korv');
  gangNasta -= dt;
  if (gangNasta <= 0) { gangNasta = (n ? 2.2 : 3.5) + Math.random() * 3; if (GANG.length < 7) nyGangare(); }
  const vidKiosk = GANG.some((p) => p.fas === 'tillKorv' || p.fas === 'kop');
  for (let i = GANG.length - 1; i >= 0; i--) {
    const p = GANG[i];
    p.t += dt;
    let mx = p.mal, my = p.y, fart = p.fart;
    if (p.fas === 'gar' && n && !p.nere && !p.kopt && !vidKiosk && Math.abs(p.x - KORV.disk) < 1.5) {
      if (Math.random() < 0.35 + 0.15 * n) p.fas = 'tillKorv'; else p.kopt = 'nej';
    }
    if (p.fas === 'tillKorv') { mx = KORV.disk; my = KORV_KO(); }
    if (p.fas === 'kop') { mx = p.x; my = p.y; if (p.t > 1.8) { p.fas = 'fran'; p.kopt = true; korvH?.(KORV.disk, KORV.y + 30); } }
    if (p.fas === 'fran') { mx = KORV.disk; my = 38; }
    if (p.fas === 'gar' && p.y !== (p.nere ? L.utfart + 33 : 38)) p.y = p.nere ? L.utfart + 33 : 38;
    const dx = mx - p.x, dy = my - p.y, d = Math.hypot(dx, dy), v = fart * dt;
    p.gar = d > 0.5;
    if (p.gar) { p.dx = dx / d; p.dy = dy / d; if (d <= v) { p.x = mx; p.y = my; } else { p.x += dx / d * v; p.y += dy / d * v; } }
    else if (p.fas === 'tillKorv') { p.fas = 'kop'; p.t = 0; }
    else if (p.fas === 'fran') p.fas = 'gar';
    if (p.fas === 'gar' && Math.abs(p.x - p.mal) < 1) { GANG.splice(i, 1); continue; }
    if (!synlig(p.y - 30, p.y + 4)) continue;
    lista.push({ y: p.y, rita: () => {
      const [sx, sy] = tillSkarm(Math.round(p.x - 8), Math.round(p.y - 26));
      const dir = !p.gar ? 1 : Math.abs(p.dx) > Math.abs(p.dy) ? 2 : p.dy > 0 ? 0 : 1, spegel = dir === 2 && p.dx < 0;
      skugga(sx + 8, sy + 25, 5, 2);
      bild(figur(p.look, dir, p.gar ? 1 + (Math.floor(t * 7 + i) % 2) : 0), sx, sy, spegel);
      if (p.kopt === true && dir !== 1) { const hx = spegel ? sx + 1 : sx + 11; rect(hx, sy + 16, 4, 2, '#e8b878'); rect(hx, sy + 15, 4, 1, '#c8503e'); }
      if (p.hund) {
        // en liten hund i koppel bakom husse eller matte
        const hx = sx + (spegel ? 14 : -6), hy = sy + 20, steg = Math.floor(t * 8) % 2;
        rect(hx, hy, 6, 3, '#c98e52'); rect(hx + (spegel ? 0 : 4), hy - 2, 3, 3, '#c98e52'); px(hx + (spegel ? 0 : 5), hy - 1, PAL.kontur);
        px(hx + 1, hy + 3 - steg, '#7c4a2a'); px(hx + 4, hy + 2 + steg, '#7c4a2a'); px(hx + (spegel ? 5 : 0), hy - 1, '#a46a3a');
      }
    } });
  }
  // korvförsäljaren: står bakom disken och vänder korvarna, och det ångar från grillen
  if (n && synlig(KORV.y, KORV.y + KORV.h)) {
    const fy = KORV.y + 36;
    lista.push({ y: fy, rita: () => {
      const [sx, sy] = tillSkarm(KORV.disk - 8 + (n === 1 ? -6 : 0), fy - 26), vand = vidKiosk ? 0 : Math.floor(t / 2) % 3;
      bild(figur(KORVSALJ, vand === 1 ? 2 : 0, 0), sx, sy, vand === 2);
      if (Math.floor(t * 3) % 3 === 0) { const [gx, gy] = tillSkarm(KORV.x + 17 + (Math.floor(t) % 3) * 4, KORV.y + 23); px(gx, gy - (Math.floor(t * 6) % 3), 'rgba(255,248,236,0.8)'); }
    } });
    lista.push({ y: fy + 1, rita: () => { const [sx, sy] = tillSkarm(KORV.x, KORV.y); bild(korvFram(n), sx, sy); } });
  }
}
export { GANG_X };
