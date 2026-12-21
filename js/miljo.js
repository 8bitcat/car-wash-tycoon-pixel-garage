// Car Wash Tycoon – livet runt hallarna i Drömgården-stilen: kassakiosken längst bak med kassören, väntrummet med
// stolar, kaffe- och snacksautomat och tv, förarna som går mellan kassan, väntrummet och upphämtningen, lekplatsen med
// barnen, korvkiosken vid gatan och folket som promenerar på trottoarerna.
// En bildpunkt överallt, ljuset uppifrån vänster, sel-out-kontur på det som står på marken, varma färger.
import { PAL, rect, px, bild, skugga } from './skarm.js';
import { figur, utseende } from './figurer.js';
import { ikon } from './grafik.js';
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
    const P = A().Pix(24, 44);
    P.skugga(12, 41, 12, 3, 0.25);
    // ön: kantsten och plattor
    P.rect(0, 4, 24, 38, 0xd8d0c0); P.rect(0, 4, 24, 1, 0xf0ece4); P.rect(0, 41, 24, 1, 0x8a8278);
    for (let y = 6; y < 40; y += 6) P.rect(1, y, 22, 1, 0xc8c0b0);
    // golvet i kiosken och sidoväggarna med fönster mot banorna
    P.rect(2, 12, 20, 14, 0xb0a898);
    for (const x of [1, 21]) { P.rect(x, 10, 2, 18, 0xfff8ec); P.rect(x, 14, 2, 8, 0x7ccbe6); P.px(x, 14, 0xc4ecf8); }
    // bakväggen med en prislista och markisen överst
    P.rect(1, 6, 22, 6, 0xfff8ec); P.rect(1, 11, 22, 1, 0xd8c8ac);
    P.rect(6, 7, 12, 4, 0x2f80b0); P.rect(7, 8, 6, 1, 0xfff0a0); P.rect(7, 10, 9, 1, 0xc4ecf8);
    P.rect(0, 0, 24, 6, 0xe8604c); for (let x = 0; x < 24; x += 6) P.rect(x, 0, 3, 6, 0xfff8ec);
    P.rect(0, 5, 24, 1, 0xc23e3a); P.rect(0, 0, 24, 1, 0xff9a84);
    P.kontur();
    return P.canvas();
  });
}
// disken framför kassören (ritas efter henne, så att den döljer benen)
function kioskDisk() {
  return minns('kioskdisk', () => {
    const P = A().Pix(24, 10);
    P.rect(1, 0, 22, 9, 0xfff8ec); P.rect(1, 0, 22, 2, 0xc98e52); P.rect(1, 0, 22, 1, 0xe8b878);
    P.rect(1, 8, 22, 1, 0xd8c8ac); P.rect(4, 3, 7, 4, 0x443e3c); P.rect(5, 4, 5, 1, 0x62c86a);   // kassaapparaten
    P.rect(14, 3, 6, 4, 0xf6d050); P.rect(14, 3, 6, 1, 0xfff0a0);                               // en hög med kvitton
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
  const fy = L.disk + 4;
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
  lista.push({ y: fy + 1, rita: () => { const [sx, sy] = tillSkarm(KIOSK.x, L.disk + 2); bild(kioskDisk(), sx, sy); } });
}

// ---------- väntrummet ----------
const TRA = [0xe8b878, 0xc98e52, 0xa46a3a, 0x7c4a2a];
export function vantrumBild(n) {
  return minns('vr' + n, () => {
    const v = VR(), W = v.w, Hh = v.h, P = A().Pix(W, Hh), hash = A().hash;
    if (!n) {
      // ingen väntsal än: en stenlagd gård med en bänk och en krukväxt
      for (let y = 30; y < Hh - 2; y++) for (let x = 2; x < W - 2; x++) { const kant = (x - 2) % 8 === 0 || (y - 30) % 8 === 0; P.px(x, y, kant ? 0xc0b8a8 : hash(x >> 3, y >> 3, 3) < 0.5 ? 0xd8d0c0 : 0xd0c8b8); }
      P.rect(11, 56, 36, 5, TRA[2]); P.rect(11, 56, 36, 1, TRA[0]); P.rect(11, 62, 36, 4, TRA[1]); P.rect(11, 62, 36, 1, TRA[0]);
      for (const x of [12, 44]) P.rect(x, 66, 2, 3, TRA[3]);
      P.rect(3, 86, 7, 6, 0xc8503e); P.ellips(6, 83, 4, 3, 0x67a63e); P.px(5, 82, 0xa8d65a);
      P.kontur();
      return P.canvas();
    }
    // golvet: varma trägolvsplankor
    for (let y = 10; y < Hh - 4; y++) for (let x = 3; x < W - 3; x++) {
      const rad = (y - 10) >> 2, fog = (y - 10) % 4 === 3 || (x + rad * 11) % 19 === 0;
      P.px(x, y, fog ? 0xb07a48 : rad % 2 ? 0xe0b070 : 0xd8a868);
    }
    // mattan under stolarna
    P.rect(7, 30, 42, 56, 0xc8503e); P.rect(9, 32, 38, 52, 0xe8705a); for (let x = 11; x < 46; x += 4) { P.px(x, 33, 0xfff0a0); P.px(x, 83, 0xfff0a0); }
    // väggarna: bakväggen med en grön list, sidoväggar och en låg framvägg; dörrar uppe (gångvägen) och till höger (upphämtningen)
    P.rect(0, 0, W, 3, 0xf0e4cc); P.rect(0, 0, W, 1, 0xfff8ec);
    P.rect(0, 3, W, 7, 0xfff8ec); P.rect(0, 5, W, 2, 0x7cc05a); P.rect(0, 5, W, 1, 0xb8e08a); P.rect(0, 9, W, 1, 0xd8c8ac);
    P.rect(26, 0, 12, 10, 0xd8a868); P.rect(26, 9, 12, 3, 0x7c4a2a); P.rect(27, 10, 10, 1, 0xa46a3a);     // dörren uppe och dörrmattan
    for (const x of [0, W - 3]) { P.rect(x, 0, 3, Hh, 0xf0e4cc); P.rect(x, 0, 1, Hh, 0xfff8ec); P.rect(x + 2, 10, 1, Hh - 10, 0xd8c8ac); }
    P.rect(W - 3, 22, 3, 18, 0xd8a868); P.rect(W - 3, 22, 3, 1, 0x7c4a2a); P.rect(W - 3, 39, 3, 1, 0x7c4a2a);
    P.rect(0, Hh - 4, W, 2, 0xf0e4cc); P.rect(0, Hh - 4, W, 1, 0xfff8ec); P.rect(0, Hh - 2, W, 2, 0xd8c8ac);
    // stolarna: blå plaststolar med ryggstöd
    for (const [x, y] of STOLAR()) {
      P.rect(x - 5, y - 15, 10, 6, 0x3d6cb8); P.rect(x - 5, y - 15, 10, 1, 0x7aaaee); P.rect(x - 4, y - 14, 8, 1, 0x5a90dc);
      P.rect(x - 5, y - 9, 10, 5, 0x5a90dc); P.rect(x - 5, y - 9, 10, 1, 0xb8d8ff);
      P.rect(x - 4, y - 4, 1, 3, 0x443e3c); P.rect(x + 3, y - 4, 1, 3, 0x443e3c);
    }
    if (n >= 2) {
      // kaffeautomaten: brun med kopphållare och knappar
      P.rect(5, 1, 12, 19, 0x7c4a2a); P.rect(5, 1, 12, 2, 0xa46a3a); P.rect(6, 4, 10, 5, 0x2a1c1e); P.rect(7, 5, 5, 1, 0xf6d050); P.rect(7, 7, 7, 1, 0xff9a84);
      for (let i = 0; i < 3; i++) P.rect(13, 10 + i * 2, 2, 1, [0xe8604c, 0x7cc05a, 0xf6d050][i]);
      P.rect(7, 12, 5, 6, 0x443e3c); P.rect(8, 16, 3, 2, 0x645e58); P.rect(5, 19, 12, 1, 0x56321e);
    }
    if (n >= 3) {
      // snacksautomaten: blå med glasfront och tre hyllor med godis
      P.rect(41, 1, 12, 19, 0x3d6cb8); P.rect(41, 1, 12, 2, 0x7aaaee); P.rect(42, 4, 8, 12, 0xc4ecf8);
      const f = [0xe8604c, 0xf6d050, 0x7cc05a, 0xa874d0, 0xf6a04a, 0xff9a84];
      for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) P.rect(43 + i * 2 + (r % 2), 5 + r * 4, 2, 2, f[(r * 3 + i) % f.length]);
      P.rect(50, 6, 2, 6, 0x284a88); P.px(50, 7, 0xf6d050); P.rect(42, 17, 8, 2, 0x2a1c1e); P.rect(41, 19, 12, 1, 0x284a88);
    }
    P.rect(46, 92, 7, 6, 0xc8503e); P.ellips(49, 89, 4, 3, 0x67a63e); P.px(48, 88, 0xa8d65a);
    if (n >= 4) { P.rect(18, 2, 9, 7, 0x2a1c1e); P.rect(19, 3, 7, 5, 0x3e9ad0); P.rect(21, 9, 3, 1, 0x645e58); }   // tv:n på väggen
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
    const P = A().Pix(LEK.w, LEK.h), hash = A().hash;
    // mjukt underlag i ljust grönt och ett staket med stolpar
    for (let y = 4; y < LEK.h - 2; y++) for (let x = 2; x < LEK.w - 2; x++) P.px(x, y, hash(x >> 2, y >> 2, 9) < 0.5 ? 0xb8e08a : 0xacd880);
    for (let x = 2; x < LEK.w - 2; x++) { P.px(x, 4, 0xc98e52); P.px(x, LEK.h - 3, 0xc98e52); if (x % 6 === 2) { P.rect(x, 2, 2, 4, 0xa46a3a); P.rect(x, LEK.h - 5, 2, 4, 0xa46a3a); } }
    for (let y = 4; y < LEK.h - 2; y++) { P.px(2, y, 0xc98e52); P.px(LEK.w - 3, y, 0xc98e52); if (y % 6 === 4) { P.rect(1, y, 2, 2, 0xa46a3a); P.rect(LEK.w - 4, y, 2, 2, 0xa46a3a); } }
    // sandlådan
    P.rect(5, 52, 20, 18, 0xa46a3a); P.rect(5, 52, 20, 1, 0xe8b878); P.rect(7, 54, 16, 14, 0xe2c27e);
    for (let i = 0; i < 7; i++) P.px(8 + ((hash(i, 1, 4) * 14) | 0), 55 + ((hash(i, 2, 4) * 12) | 0), i % 2 ? 0xf2dca0 : 0xc8a062);
    P.rect(18, 63, 3, 3, 0xe8604c); P.rect(18, 63, 3, 1, 0xff9a84);                       // en hink i sanden
    // gungan: en ställning med en bom överst
    P.rect(30, 10, 2, 24, 0x645e58); P.rect(50, 10, 2, 24, 0x645e58); P.rect(29, 9, 24, 3, 0xe8604c); P.rect(29, 9, 24, 1, 0xff9a84);
    if (n >= 2) {
      // rutschkanan: stege upp till en plattform och en gul kana ner
      P.rect(5, 12, 4, 30, 0x7c4a2a); for (let y = 14; y < 42; y += 4) P.rect(5, y, 4, 1, 0xc98e52);
      P.rect(9, 8, 12, 9, 0x3d6cb8); P.rect(9, 8, 12, 2, 0x7aaaee);
      P.rect(12, 17, 7, 26, 0xf6d050); P.rect(12, 17, 2, 26, 0xfff0a0); P.rect(17, 17, 2, 26, 0xd8a030);
    }
    if (n >= 3) {
      // studsmattan
      P.ellips(41, 58, 10, 7, 0x3d6cb8); P.ellips(41, 58, 8, 5, 0x443e3c); P.ellips(39, 56, 3, 1, 0x645e58);
    }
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
export function korvBild(n) {
  return minns('korv' + n, () => {
    const P = A().Pix(KORV.w, KORV.h);
    P.skugga(22, 41, 20, 3, 0.3);
    if (n === 1) {
      // korvvagnen: en vagn med grill och ett randigt parasoll
      P.rect(8, 26, 28, 12, 0xd8d0c0); P.rect(8, 26, 28, 2, 0xf0ece4); P.rect(8, 37, 28, 1, 0x8a8278);
      P.rect(11, 29, 22, 3, 0x443e3c); for (let i = 0; i < 4; i++) P.rect(13 + i * 5, 30, 3, 1, 0xc8503e);
      P.ellips(13, 39, 3, 3, 0x443e3c); P.ellips(31, 39, 3, 3, 0x443e3c);
      P.rect(21, 12, 2, 14, 0x8a8278);
      P.ellips(22, 11, 16, 8, 0xe8604c); for (let a = 0; a < 8; a += 2) { const x0 = 22 + Math.round(Math.cos(a * Math.PI / 4) * 14), y0 = 11 + Math.round(Math.sin(a * Math.PI / 4) * 7); P.linje(22, 11, x0, y0, 0xfff8ec); }
      P.ellips(20, 9, 4, 2, 0xff9a84);
    } else {
      // kiosken: ett litet hus med gul-röd markis, en skylt med en korv och en disk
      P.rect(4, 10, 36, 26, 0xfff4dc); P.rect(4, 10, 36, 1, 0xfff8ec); P.rect(39, 10, 1, 26, 0xd8c8ac);
      P.rect(2, 4, 40, 7, 0xf6d050); for (let x = 2; x < 42; x += 6) P.rect(x, 4, 3, 7, 0xe8604c); P.rect(2, 10, 40, 1, 0xc23e3a);
      P.rect(10, 14, 24, 10, 0x7c4a2a); P.rect(11, 15, 22, 8, 0x443e3c);
      P.rect(13, 18, 12, 3, 0xe8b878); P.rect(14, 17, 10, 2, 0xc8503e); P.px(15, 17, 0xff9a84); P.rect(16, 19, 6, 1, 0xf6d050);   // korv i bröd på skylten
      P.rect(4, 28, 36, 8, 0xc98e52); P.rect(4, 28, 36, 1, 0xe8b878);
      if (n >= 3) { P.rect(0, 0, 44, 2, 0x645e58); for (let x = 2; x < 44; x += 5) P.px(x, 2, [0xfff0a0, 0xff9a84, 0xb8d8ff][(x / 5 | 0) % 3]); }
    }
    P.kontur();
    return P.canvas();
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
    const fy = KORV.y + (n === 1 ? 26 : 29);
    lista.push({ y: fy, rita: () => {
      const [sx, sy] = tillSkarm(KORV.disk - 8 + (n === 1 ? -6 : 0), fy - 26), vand = vidKiosk ? 0 : Math.floor(t / 2) % 3;
      bild(figur(KORVSALJ, vand === 1 ? 2 : 0, 0), sx, sy, vand === 2);
      if (Math.floor(t * 3) % 3 === 0) { const [gx, gy] = tillSkarm(KORV.x + 17 + (Math.floor(t) % 3) * 4, KORV.y + 26); px(gx, gy - (Math.floor(t * 6) % 3), 'rgba(255,248,236,0.8)'); }
    } });
    if (n >= 2) lista.push({ y: fy + 1, rita: () => { const [sx, sy] = tillSkarm(KORV.x + 4, KORV.y + 28); rect(sx, sy, 36, 8, '#c98e52'); rect(sx, sy, 36, 1, '#e8b878'); rect(sx, sy + 7, 36, 1, '#7c4a2a'); } });
  }
}
export { GANG_X };
