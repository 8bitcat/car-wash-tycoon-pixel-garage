// Car Wash Tycoon – fabriken uppifrån i Drömgården-stilen: gräset, gatorna, hallarna med väggar och golv, rödljusen,
// bilarna med lera, skum, vatten och glans, gubbarna som skrubbar för hand och maskinerna som tar över.
// En bildpunkt överallt, ljuset uppifrån vänster, sel-out-kontur på allt som står på marken, varma färger.
// Det som står still ritas en gång till en egen bild (cache); bilar, gubbar, maskiner, ljus och partiklar varje bildruta.
import { g, V, PAL, rect, px, bild, skriv, textW, zon, pek, stapel, skugga } from './skarm.js';
import { bilOvan, bil } from './bilar.js';
import { figur, utseende, FOLK } from './figurer.js';
import { ikon } from './grafik.js';
import { BILAR, HALLAR, OMR, LINJER, LINJEID, DEPA_NAMN } from './data.js';
import { S, bastaKop, stjarnFolk, lerdagNu, saltdagNu, forman, rusningKvar, rusningOm, rusningOppen, ager, banor, folk, maskin, omr, omrKost, hallKost, hallDag, nastaHall, flaskhals, hallSek, folkKost, maskinKost } from './lager.js';
import { K, L, F, layout, ljusLage, hjalp } from './fabrik.js';
import { T, tal } from './sprak.js';
import { stamBesokt } from './stam.js';
import { KIOSK, LEK, KORV, kioskBak, vantrumBild, lekBild, korvBild, ritaKassa, ritaVantrum, ritaForare, ritaLek, ritaGatan, korvHandelse, rensaMiljo } from './miljo.js';
import { VR, GANG_X, hamtY } from './folk.js';
import { SL, BL, BAT, LIN } from './stor.js';

const A = () => window.ARK;
const cache = new Map();
const duk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };
const minns = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export function rensaCache() { cache.clear(); rensaMiljo(); statisk.nyckel = ''; }
const H2 = (s) => parseInt(s.slice(1), 16);

// ---------- kameran ----------
export const KAM = { y: 0, y0: null, top: 0, bot: 0, ox: 0, mal: null };
// fönstret på skärmen där kartan syns
export function vy(top, bot) { KAM.top = top; KAM.bot = bot; KAM.ox = Math.floor((V.W - K.W) / 2); }
const maxKam = () => Math.max(0, L.H - (KAM.bot - KAM.top));
export const tillSkarm = (x, y) => [KAM.ox + x, KAM.top + y - Math.round(KAM.y)];
export function visaRad(y) { KAM.mal = Math.max(0, Math.min(maxKam(), y - (KAM.bot - KAM.top) * 0.35)); }
function styrKamera(dt, las) {
  const inne = pek.y0 >= KAM.top && pek.y0 < KAM.bot;
  if (!las && pek.ner && pek.drag && inne) {
    if (KAM.y0 == null) KAM.y0 = KAM.y;
    KAM.y = KAM.y0 + (pek.y0 - pek.y); KAM.mal = null; pek.rullar = true;
  } else if (!pek.ner) KAM.y0 = null;
  if (KAM.mal != null) { KAM.y += (KAM.mal - KAM.y) * Math.min(1, dt * 6); if (Math.abs(KAM.mal - KAM.y) < 0.5) KAM.mal = null; }
  KAM.y = Math.max(0, Math.min(maxKam(), KAM.y));
}

// ---------- marken ----------
// gräset: fyra varianter av en 16 × 16-ruta (strån, tuvor, klöver, småsten), slumpade per ruta som i Drömgården
const GRAS = [0xa8d65a, 0x86c04a, 0x67a63e, 0x4c8a36, 0x386c2e];
const add = (c, dr, dg, db) => { const k = (v) => Math.max(0, Math.min(255, v | 0)); return (k(((c >> 16) & 255) + dr) << 16) | (k(((c >> 8) & 255) + dg) << 8) | k((c & 255) + db); };
function grasRuta(P, ox, oy, v, bas = GRAS[1]) {
  const hash = A().hash, mix = A().mix, set = (x, y, c) => { if (x >= 0 && y >= 0 && x < 16 && y < 16) P.px(ox + x, oy + y, c); };
  const GL = add(bas, 8, 10, 6), GD = add(bas, -9, -10, -5), GM = mix(bas, GRAS[2], 0.5), GT = GRAS[0], GS = GRAS[2], GY = mix(bas, 0xf6d050, 0.28), GC = add(bas, -10, -4, 8);
  P.rect(ox, oy, 16, 16, bas);
  const h = (i, j, k) => hash(i + v * 31, j + v * 17, k);
  for (let i = 0; i < 3; i++) {
    const cx = 2 + ((h(i, 1, 41) * 12) | 0), cy = 2 + ((h(i, 2, 43) * 12) | 0), c = i === 0 ? GY : i === 1 ? GC : mix(bas, GRAS[2], 0.22);
    for (let y = -1; y <= 1; y++) for (let x = -2; x <= 2; x++) if (Math.abs(x) + Math.abs(y) * 1.6 < 2.2 + h(cx + x, cy + y, 45) * 0.9) set(cx + x, cy + y, c);
  }
  for (let cy = 0; cy < 4; cy++) for (let cx = 0; cx < 4; cx++) {
    const x = cx * 4 + ((h(cx, cy, 1) * 4) | 0), y = cy * 4 + ((h(cx, cy, 2) * 4) | 0);
    switch ((h(cx, cy, 3) * 8) | 0) {
      case 0: set(x, y, GL); set(x, y + 1, GM); break;
      case 1: set(x - 1, y, GL); set(x + 1, y, GT); set(x, y + 1, GM); break;
      case 3: set(x, y - 1, GT); set(x, y, GL); set(x, y + 1, GS); break;
      case 4: set(x, y, GD); set(x + 1, y, GD); break;
      case 5: set(x, y, GT); break;
      default: set(x, y, GD); set(x, y - 1, GL);
    }
  }
  const ex = 3 + ((h(9, 1, 55) * 10) | 0), ey = 3 + ((h(9, 2, 57) * 10) | 0);
  if (v === 1) { set(ex, ey, GS); set(ex + 1, ey, GT); set(ex - 1, ey, GS); set(ex, ey - 1, GS); set(ex, ey + 1, GRAS[3]); }
  if (v === 2) { set(ex, ey, 0xfff8ec); set(ex + 1, ey + 1, GS); }
  if (v === 3) { set(ex, ey, 0xfff0a0); set(ex, ey + 1, GS); }
}
// platsens mark: gräs på landet, stenlagt i stan, gräs vid hamnen, sand vid rallybanan och ljust gräs på Lyxgatan
const MARKBAS = [GRAS[1], 0xc8c0b0, GRAS[1], 0xe2c27e, 0x94cc58];
// snö på marken en saltdag (rapporten ns3): två–tre mjuka drivor per ruta i gräddvitt med kall skugga nertill
let snoMark = false;
function snoRuta(P, ox, oy, rx, ry) {
  const hash = A().hash;
  for (let i = 0; i < 3; i++) {
    if (i === 2 && hash(rx, ry, 61) < 0.5) break;
    const cx = 2 + ((hash(rx + i, ry, 62) * 12) | 0), cy = 2 + ((hash(rx, ry + i, 63) * 12) | 0), rw = 2 + ((hash(rx, ry, 64 + i) * 3) | 0);
    for (let y = -2; y <= 2; y++) for (let x = -rw; x <= rw; x++) {
      if ((x * x) / (rw * rw + 0.5) + (y * y) / 5 > 1) continue;
      const px = cx + x, py = cy + y;
      if (px < 0 || py < 0 || px > 15 || py > 15) continue;
      P.px(ox + px, oy + py, y === 2 || (y === 1 && Math.abs(x) === rw) ? 0xd8e0e4 : y === -2 ? 0xffffff : 0xfff8ec);
    }
  }
}
function markRuta(P, ox, oy, typ, rx, ry) {
  markRuta0(P, ox, oy, typ, rx, ry);
  if (snoMark) snoRuta(P, ox, oy, rx, ry);
}
function markRuta0(P, ox, oy, typ, rx, ry) {
  const hash = A().hash, v = (hash(rx, ry, 7) * 4) | 0;
  if (typ === 1) {        // gatsten
    P.rect(ox, oy, 16, 16, 0xc8c0b0);
    for (let y = 0; y < 16; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < 16; x += 4) { P.rect(ox + x, oy + y, 3, 3, hash(rx * 4 + x, ry * 4 + y, 3) < 0.5 ? 0xd8d0c0 : 0xc0b8a8); P.px(ox + x, oy + y, 0xe4dccc); }
    return;
  }
  if (typ === 3) {        // sand
    P.rect(ox, oy, 16, 16, 0xe2c27e);
    for (let i = 0; i < 6; i++) { const x = (hash(rx, ry, i) * 15) | 0, y = (hash(ry, rx, i + 9) * 15) | 0; P.px(ox + x, oy + y, i % 2 ? 0xf2dca0 : 0xc8a062); }
    return;
  }
  grasRuta(P, ox, oy, v, MARKBAS[typ]);
}
// asfalt med glesa ljusa korn, en trottoar och vägmarkering
const ASF = [0x8a8278, 0x6e6862, 0x5e5852, 0x4e4844];
function asfalt(P, x, y, w, h, fro = 0) {
  const hash = A().hash;
  P.rect(x, y, w, h, ASF[1]);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = hash(x + i, y + j, 11 + fro); if (r < 0.035) P.px(x + i, y + j, ASF[0]); else if (r > 0.97) P.px(x + i, y + j, ASF[2]); }
}
function trottoar(P, x, y, w, h) {
  P.rect(x, y, w, h, 0xd8d0c0);
  for (let i = x; i < x + w; i += 8) P.rect(i, y, 1, h, 0xb0a898);
  P.rect(x, y + h - 1, w, 1, 0xb0a898);
}

// ---------- träd, buskar och lyktstolpar (sprites med sel-out) ----------
function trad(v) {
  return minns('trad' + v, () => {
    const P = A().Pix(24, 30), G = GRAS;
    P.skugga(12, 27, 9, 3, 0.3);
    P.rect(10, 18, 4, 9, 0x7c4a2a); P.rect(10, 18, 1, 9, 0xa46a3a);
    const kr = [[12, 11, 10, 9], [7, 14, 5, 4], [17, 14, 5, 4]];
    for (const [cx, cy, rx, ry] of kr) P.ellips(cx, cy, rx, ry, G[3]);
    for (const [cx, cy, rx, ry] of kr) P.ellips(cx - 1, cy - 1, rx - 1, ry - 1, G[2]);
    P.ellips(10, 8, 5, 4, G[1]); P.ellips(9, 7, 2, 2, G[0]);
    if (v === 1) for (const [x, y] of [[8, 12], [15, 9], [13, 15], [6, 15]]) { P.px(x, y, 0xe8604c); P.px(x, y - 1, 0xff9a84); }
    P.kontur();
    return P.canvas();
  });
}
function buske() {
  return minns('buske', () => {
    const P = A().Pix(16, 12);
    P.skugga(8, 10, 7, 2, 0.3);
    P.ellips(8, 6, 7, 4, GRAS[3]); P.ellips(7, 5, 5, 3, GRAS[2]); P.ellips(6, 4, 2, 1, GRAS[1]);
    P.px(4, 6, 0xfff0a0); P.px(11, 5, 0xff9a84);
    P.kontur();
    return P.canvas();
  });
}
function lykta() {
  return minns('lykta', () => {
    const P = A().Pix(8, 26);
    P.skugga(4, 24, 3, 1, 0.3);
    P.rect(3, 6, 2, 18, 0x645e58); P.px(3, 6, 0x8a8278);
    P.rect(1, 2, 6, 5, 0x443e3c); P.rect(2, 3, 4, 3, 0xfff0a0); P.px(2, 3, 0xfff8ec);
    P.kontur();
    return P.canvas();
  });
}

// ---------- hallen (det som står still) ----------
export const HX0 = 48, HX1 = 176, VAGG = 12;
const ACCENT = { tvatt: ['#7ccbe6', '#4fb3d9', '#2f80b0'], skolj: ['#a8e4f0', '#6cc4e4', '#3e9ad0'], tork: ['#fff0a0', '#f6d050', '#d8a030'],
  puts: ['#e0b8f0', '#a874d0', '#7a4ca8'], vax: ['#ffc890', '#f6a04a', '#d07428'], inne: ['#b8e08a', '#7cc05a', '#4f9a44'] };
function hallBild(id, bana2, lyx) {
  return minns(`hall_${id}_${bana2}_${lyx}`, () => {
    const W = HX1 - HX0, Hh = K.HALL_H, P = A().Pix(W, Hh), hash = A().hash, ac = ACCENT[id].map(H2);
    const vit = [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb8a88c];
    // golvet: kakel med fogar (lyx: rutigt svartvitt), en mörkare bana med gula hjulskenor och golvbrunn
    const gy0 = VAGG, gy1 = Hh - 4;
    for (let y = gy0; y < gy1; y++) for (let x = 4; x < W - 4; x++) {
      const tx = (x - 4) >> 3, ty = (y - gy0) >> 3, fog = (x - 4) % 8 === 0 || (y - gy0) % 8 === 0;
      let c = lyx ? ((tx + ty) % 2 ? 0x3e384a : 0xf0e4cc) : ((tx + ty) % 2 ? 0xd8dcd4 : 0xccd4d0);
      if (fog) c = lyx ? 0x5a5268 : 0xb4bcb8;
      if (!fog && hash(x, y, 4) < 0.04) c = add(c, 10, 10, 10);
      P.px(x, y, c);
    }
    for (const b of bana2 ? [0, 1] : [0]) {
      const lx = K.BANA[b] - HX0;
      P.rect(lx - 13, gy0, 26, gy1 - gy0, lyx ? 0x5a5268 : 0xa8aca4);
      for (let y = gy0; y < gy1; y++) if ((y + 1) % 6 === 0) P.rect(lx - 13, y, 26, 1, lyx ? 0x4e4658 : 0x9a9e96);
      P.rect(lx - 12, gy0, 2, gy1 - gy0, 0xf6d050); P.rect(lx + 10, gy0, 2, gy1 - gy0, 0xf6d050);
      P.rect(lx - 12, gy0, 1, gy1 - gy0, 0xfff0a0); P.rect(lx + 10, gy0, 1, gy1 - gy0, 0xfff0a0);
      const by = gy0 + ((gy1 - gy0) >> 1) - 2;
      P.rect(lx - 5, by, 10, 5, 0x443e3c); for (let i = 0; i < 5; i++) P.rect(lx - 4 + i * 2, by + 1, 1, 3, 0x8a8278);
      // våta fläckar
      for (let i = 0; i < 5; i++) { const x = lx - 9 + ((hash(i, b, 21) * 18) | 0), y = gy0 + 4 + ((hash(b, i, 23) * (gy1 - gy0 - 8)) | 0); P.px(x, y, 0xa8e4f0); P.px(x + 1, y, 0xd8f2ff); }
    }
    if (!bana2) {
      // utan bana 2: förråd på högra sidan (hyllor, hinkar och däck)
      const sx = K.BANA[1] - HX0 - 18;
      P.rect(sx, gy0, 40, 8, 0xa46a3a); P.rect(sx, gy0, 40, 1, 0xc98e52); P.rect(sx, gy0 + 7, 40, 1, 0x7c4a2a);
      for (let i = 0; i < 4; i++) { P.rect(sx + 3 + i * 9, gy0 + 2, 6, 4, [0x5a90dc, 0xe8604c, 0xf6d050, 0x7cc05a][i]); P.px(sx + 3 + i * 9, gy0 + 2, 0xfff8ec); }
      for (let i = 0; i < 3; i++) { P.ellips(sx + 8 + i * 12, gy1 - 8, 4, 4, 0x443e3c); P.ellips(sx + 8 + i * 12, gy1 - 8, 1, 1, 0x8a8278); }
      P.rect(sx + 30, gy0 + 16, 7, 6, 0x5a90dc); P.rect(sx + 30, gy0 + 16, 7, 1, 0xb8d8ff); P.rect(sx + 31, gy0 + 14, 5, 1, 0x645e58);
    }
    // bakväggen: överkant (ljus) och framsida i vitt med en färgad list, dörrar vid banorna
    P.rect(0, 0, W, 3, vit[1]); P.rect(0, 0, W, 1, vit[0]);
    P.rect(0, 3, W, VAGG - 3, vit[0]);
    P.rect(0, 5, W, 2, ac[1]); P.rect(0, 5, W, 1, ac[0]); P.rect(0, VAGG - 1, W, 1, vit[2]);
    if (lyx) { P.rect(0, 8, W, 1, 0xff5cc0); for (let x = 2; x < W; x += 6) P.px(x, 8, 0xffc0e8); }
    for (const b of [0, 1]) {
      const lx = K.BANA[b] - HX0, oppen = b === 0 || bana2;
      if (oppen) {
        // öppning: rullporten är uppe, en gul-svart kant under balken
        P.rect(lx - 14, 3, 28, VAGG - 3, 0x645e58);
        P.rect(lx - 14, 3, 28, 2, vit[2]);
        for (let x = 0; x < 28; x++) P.px(lx - 14 + x, 5, (x >> 1) % 2 ? 0x2a1c1e : 0xf6d050);
        P.rect(lx - 14, 6, 28, VAGG - 6, 0x8a8278); P.rect(lx - 14, VAGG - 1, 28, 1, 0xa8aca4);
      } else {
        // stängd rullport (bana 2 är inte öppnad)
        P.rect(lx - 14, 3, 28, VAGG - 3, 0xb0a898);
        for (let y = 4; y < VAGG; y += 2) P.rect(lx - 14, y, 28, 1, 0x8a8278);
        P.rect(lx - 2, VAGG - 3, 4, 1, 0x645e58);
      }
    }
    // sidoväggarna och den låga framväggen
    for (const x of [0, W - 4]) { P.rect(x, 0, 4, Hh, vit[1]); P.rect(x, 0, 1, Hh, vit[0]); P.rect(x + 3, VAGG, 1, Hh - VAGG, vit[2]); }
    P.rect(0, Hh - 4, W, 2, vit[1]); P.rect(0, Hh - 4, W, 1, vit[0]); P.rect(0, Hh - 2, W, 2, vit[2]);
    for (const b of bana2 ? [0, 1] : [0]) { const lx = K.BANA[b] - HX0; P.rect(lx - 14, Hh - 4, 28, 4, 0xa8aca4); }
    // kranen på bakväggen vid varje bana (tvättarna hämtar vatten i hinken här)
    if (id === 'tvatt') for (const b of bana2 ? [0, 1] : [0]) {
      const kx = b ? W - 14 : 14;
      P.rect(kx - 1, 3, 2, 7, 0x8a8278); P.px(kx - 1, 3, 0xd8d0c0); P.rect(kx - 3, 8, 6, 2, 0xb0a898); P.rect(kx - 3, 8, 6, 1, 0xe8e4dc);
      P.rect(kx - 1, 10, 2, 2, 0x645e58); P.rect(kx + 2, 6, 2, 2, 0xe8604c);
      P.rect(kx - 4, VAGG, 8, 3, 0xb4bcb8);
    }
    // väggprydnader: en slangvinda och en hink i hörnet
    P.rect(6, VAGG + 1, 6, 6, 0x3d6cb8); P.ellips(9, VAGG + 4, 2, 2, 0x5a90dc); P.px(8, VAGG + 3, 0xb8d8ff);
    P.rect(7, Hh - 12, 6, 6, 0xe8604c); P.rect(7, Hh - 12, 6, 1, 0xff9a84); P.rect(8, Hh - 13, 4, 1, 0x645e58);
    P.kontur();
    return P.canvas();
  });
}
// byggplatsen för nästa hall: grus, staket och en skylt
function byggplats(id) {
  return minns('bygg_' + id, () => {
    const W = HX1 - HX0, Hh = K.HALL_H, P = A().Pix(W, Hh), hash = A().hash;
    for (let y = 2; y < Hh - 2; y++) for (let x = 2; x < W - 2; x++) { const r = hash(x, y, 31); P.px(x, y, r < 0.1 ? 0xb98450 : r > 0.93 ? 0xe2c27e : 0xd8a868); }
    // högar med sand och plankor
    P.ellips(26, 22, 10, 6, 0xe2c27e); P.ellips(24, 20, 6, 3, 0xf2dca0);
    P.rect(W - 46, Hh - 22, 30, 4, 0xc98e52); P.rect(W - 46, Hh - 22, 30, 1, 0xe8b878); P.rect(W - 44, Hh - 18, 30, 4, 0xa46a3a);
    // staket runt om (öppning vid banan)
    const lx = K.BANA[0] - HX0;
    for (let x = 0; x < W; x++) {
      if (x > lx - 16 && x < lx + 16) continue;
      for (const y of [1, Hh - 6]) { P.px(x, y + 2, 0xc98e52); P.px(x, y + 3, 0xa46a3a); if (x % 8 === 0) { P.rect(x, y, 2, 6, 0xa46a3a); P.px(x, y, 0xe8b878); } }
    }
    for (let y = 1; y < Hh - 1; y++) for (const x of [0, W - 2]) { P.px(x, y, 0xa46a3a); if (y % 8 === 0) P.rect(x, y, 2, 2, 0xe8b878); }
    P.kontur();
    return P.canvas();
  });
}
// kassan: en liten kiosk med markis och en kassörska i fönstret
function kiosk() {
  return minns('kiosk', () => {
    const P = A().Pix(30, 34);
    P.skugga(15, 31, 13, 3, 0.3);
    P.rect(2, 10, 26, 20, 0xfff8ec); P.rect(2, 10, 1, 20, 0xfff8ec); P.rect(27, 10, 1, 20, 0xd8c8ac);
    P.rect(6, 14, 18, 9, 0x6cc4e4); P.rect(6, 14, 18, 1, 0xa8e4f0); P.rect(6, 22, 18, 2, 0xa46a3a);
    P.rect(0, 2, 30, 8, 0xe8604c); for (let x = 0; x < 30; x += 6) P.rect(x, 2, 3, 8, 0xfff8ec);
    P.rect(0, 9, 30, 1, 0xc23e3a); P.rect(0, 2, 30, 1, 0xff9a84);
    P.rect(4, 26, 22, 4, 0xd8c8ac);
    P.kontur();
    const c = P.canvas(), x = c.getContext('2d');
    x.drawImage(figur(utseende(7, 'kund'), 0, 0), 7, 7, 16, 16, 7, 9, 16, 16);
    return c;
  });
}
// områdena: kaféet, reklamskylten och personalrummet
function omrBild(k, niva) {
  return minns(`omr_${k}_${niva}`, () => {
    const P = A().Pix(44, 44);
    if (!niva) {        // tom tomt med en «till salu»-skylt
      for (let x = 2; x < 42; x += 4) { P.rect(x, 38, 2, 4, 0xa46a3a); P.px(x, 38, 0xe8b878); }
      P.rect(2, 39, 40, 1, 0xc98e52);
      P.rect(20, 18, 2, 20, 0x7c4a2a); P.rect(12, 10, 18, 11, 0xc98e52); P.rect(12, 10, 18, 1, 0xe8b878); P.rect(12, 20, 18, 1, 0x7c4a2a);
      P.kontur(); return P.canvas();
    }
    P.skugga(22, 41, 20, 3, 0.3);
    if (k === 'skylt') {
      P.rect(8, 22, 3, 19, 0x7c4a2a); P.rect(33, 22, 3, 19, 0x7c4a2a);
      P.rect(2, 4, 40, 20, 0x3d6cb8); P.rect(3, 5, 38, 18, 0x5a90dc); P.rect(3, 5, 38, 1, 0xb8d8ff);
      P.ellips(14, 14, 5, 5, 0xfff8ec); P.ellips(13, 13, 2, 2, 0xb8d8ff);
      P.rect(22, 9, 16, 3, 0xfff0a0); P.rect(22, 14, 12, 2, 0xfff8ec); P.rect(22, 18, 14, 2, 0xfff8ec);
      for (let i = 0; i < Math.min(niva, 4); i++) P.px(5 + i * 3, 21, 0xf6d050);
    } else if (k === 'kafe') {
      P.rect(4, 16, 36, 24, 0xe8b878); P.rect(4, 16, 36, 1, 0xfff4dc);
      for (let y = 18; y < 40; y += 3) P.rect(4, y, 36, 1, 0xc98e52);
      P.rect(2, 6, 40, 10, 0x7cc05a); for (let x = 2; x < 42; x += 8) P.rect(x, 6, 4, 10, 0xfff8ec);
      P.rect(2, 15, 40, 1, 0x4f9a44);
      P.rect(9, 22, 12, 9, 0x6cc4e4); P.rect(9, 22, 12, 1, 0xa8e4f0); P.rect(26, 24, 8, 16, 0x7c4a2a); P.px(32, 32, 0xf6d050);
      P.ellips(12, 38, 3, 2, 0xfff8ec);
    } else {            // personalrummet: ett litet hus med tegeltak
      P.rect(5, 18, 34, 22, 0xfff4dc); P.rect(38, 18, 1, 22, 0xd8c8ac);
      for (let i = 0; i < 9; i++) P.rect(3 + i, 18 - i, 38 - i * 2, 1, i % 3 === 0 ? 0xa03a32 : 0xc8503e);
      P.rect(3, 18, 38, 1, 0x762a2a);
      P.rect(10, 24, 10, 8, 0x6cc4e4); P.rect(10, 24, 10, 1, 0xa8e4f0); P.rect(15, 24, 1, 8, 0xfff8ec);
      P.rect(25, 26, 8, 14, 0xa46a3a); P.px(31, 33, 0xf6d050);
      P.rect(30, 6, 4, 6, 0xa03a32);
    }
    P.kontur();
    return P.canvas();
  });
}

// ---------- hela kartan som står still ----------
const statisk = { c: null, nyckel: '' };
function ritaStatisk() {
  const nyckel = `${L.nyckel}|${['kafe', 'skylt', 'rast', 'lek', 'korv', 'kalk', 'bat', ...LINJEID].map(omr).join('')}|${ager('lyxbox') ? 1 : 0}|${S.plats}|${saltdagNu() ? 1 : 0}`;
  if (statisk.nyckel === nyckel) return statisk.c;
  statisk.nyckel = nyckel; snoMark = saltdagNu();
  const W = K.W, Hm = L.H, P = A().Pix(W, Hm), typ = S.plats, b2 = banor() > 1, lyx = ager('lyxbox');
  for (let y = 0; y < Hm; y += 16) for (let x = 0; x < W; x += 16) markRuta(P, x, y, typ, x >> 4, y >> 4);
  if (typ === 2) {
    // hamnen: vatten längs vänsterkanten, och en träbrygga under lekplatsen och väntrummet
    const vr = VR(), brygga = (y) => (y >= LEK.y - 4 && y < LEK.y + LEK.h + 4) || (y >= vr.y - 4 && y < vr.y + vr.h + 2);
    for (let y = 0; y < Hm; y++) for (let x = 0; x < 30; x++) {
      if (brygga(y)) { P.px(x, y, (y >> 2) % 2 ? 0xc98e52 : 0xb87e46); if ((y & 3) === 3 || (x + (y >> 2) * 7) % 23 === 0) P.px(x, y, 0x7c4a2a); continue; }
      const v = A().hash(x, y, 5); P.px(x, y, x > 26 ? 0xf2dca0 : v < 0.04 ? 0xa8e4f0 : 0x3e9ad0);
    }
  }
  // gatan överst och utfarten längst ner
  trottoar(P, 0, 0, W, 6); asfalt(P, 0, 6, W, 28); trottoar(P, 0, 34, W, 6);
  for (let x = 4; x < W; x += 16) P.rect(x, 19, 8, 2, 0xfff8ec);
  trottoar(P, 0, L.utfart - 6, W, 6); asfalt(P, 0, L.utfart, W, 28, 3); trottoar(P, 0, L.utfart + 28, W, 6);
  for (let x = 4; x < W; x += 16) P.rect(x, L.utfart + 13, 8, 2, 0xfff8ec);
  // infarten, kassan och ytan framför Tvätthallen
  asfalt(P, K.BANA[0] - 16, 34, 32, L.h0 - 34, 5);
  if (b2) asfalt(P, K.BANA[0] - 16, L.lamna - 46, K.BANA[1] - K.BANA[0] + 32, L.h0 - L.lamna + 46, 6);
  for (let y = 40; y < L.lamna - 30; y += 10) P.rect(K.BANA[0] - 1, y, 2, 5, 0xfff8ec);
  // avlämningen: en gul ruta där föraren kliver ur, och stopplinjen
  for (const b of b2 ? [0, 1] : [0]) { P.ram(K.BANA[b] - 14, L.lamna - 22, 28, 44, 0xf6d050); P.ram(K.BANA[b] - 13, L.lamna - 21, 26, 42, 0xd8a030); P.rect(K.BANA[b] - 14, L.lamna + 22, 28, 2, 0xfff8ec); }
  // gångvägen: från kassan längs vänsterkanten ner till väntrummet
  const gang = (x, y, w, h) => { P.rect(x, y, w, h, 0xd8d0c0); for (let yy = y; yy < y + h; yy += 6) P.rect(x, yy, w, 1, 0xc0b8a8); P.rect(x, y, 1, h, 0xe4dccc); P.rect(x + w - 1, y, 1, h, 0xb0a898); };
  gang(GANG_X - 6, L.h0 - 9, 12, L.kassa - L.h0 + 13);
  P.rect(GANG_X - 6, L.h0 - 9, K.BANA[0] - 16 - GANG_X + 6, 8, 0xd8d0c0); P.rect(GANG_X - 6, L.h0 - 9, K.BANA[0] - 16 - GANG_X + 6, 1, 0xe4dccc);
  P.rect(52, L.lamna + 4, 8, L.h0 - L.lamna - 12, 0xd8d0c0);
  // gårdarna mellan hallarna och banorna
  L.rader.forEach((r, i) => {
    const y = r.y + K.HALL_H, h = K.BLOCK - K.HALL_H;
    P.rect(HX0 - 4, y, HX1 - HX0 + 8, h, 0xd8d0c0);
    for (let yy = y; yy < y + h; yy += 8) for (let xx = HX0 - 4 + ((yy >> 3) % 2) * 4; xx < HX1 + 4; xx += 8) { P.rect(xx, yy, 7, 7, 0xd0c8b8); P.px(xx, yy, 0xe4dccc); }
    for (const b of b2 ? [0, 1] : [0]) {
      asfalt(P, K.BANA[b] - 16, y, 32, h, 7 + i);
      P.rect(K.BANA[b] - 14, y + h - 3, 28, 2, 0xfff8ec);           // stopplinjen före nästa hall
    }
    if (!r.byggd) return;
  });
  // upphämtningen längst ner: plattor, banorna och en gul ruta där bilen väntar på föraren
  P.rect(HX0 - 4, L.kassa, HX1 - HX0 + 8, K.KASSA_H - 6, 0xd8d0c0);
  for (let yy = L.kassa; yy < L.kassa + K.KASSA_H - 6; yy += 8) for (let xx = HX0 - 4 + ((yy >> 3) % 2) * 4; xx < HX1 + 4; xx += 8) { P.rect(xx, yy, 7, 7, 0xd0c8b8); P.px(xx, yy, 0xe4dccc); }
  for (const b of b2 ? [0, 1] : [0]) {
    asfalt(P, K.BANA[b] - 16, L.kassa, 32, K.KASSA_H, 9);
    const hy = hamtY() - 2;
    P.ram(K.BANA[b] - 14, hy - 22, 28, 46, 0xf6d050); P.ram(K.BANA[b] - 13, hy - 21, 26, 44, 0xd8a030);
  }
  // parkeringen till höger om kassan: två rutor med en parkerad personalbil
  if (!b2) for (let i = 0; i < 3; i++) P.rect(132 + i * 22, L.kassa + 30, 1, 40, 0xfff8ec);
  for (const b of b2 ? [0, 1] : [0]) asfalt(P, K.BANA[b] - 16, L.h0 - 12, 32, 12, 10);
  for (const rr of L.linjer) if (rr.byggd) storMark(P, rr.k, rr.y);
  batMark(P);
  // hallarna och byggplatsen
  const c = P.canvas(), x = c.getContext('2d');
  x.imageSmoothingEnabled = false;
  for (const r of L.rader) x.drawImage(r.byggd ? hallBild(r.id, b2, lyx) : byggplats(r.id), HX0, r.y);
  x.drawImage(kioskBak(), KIOSK.x, L.disk - 18);
  x.drawImage(vantrumBild(omr('kafe')), VR().x, VR().y);
  if (!b2) x.drawImage(bilOvan(1, 'ner').c, 133, L.kassa + 32);
  // träd, buskar och lyktor längs kanterna (sidan där det finns plats)
  const hash = A().hash;
  for (let y = 44; y < Hm - 50; y += 30) {
    const v = hash(y, 3, 1);
    // vänster: bakom gångvägen, inte vid skylten, lekplatsen eller väntrummet
    if (typ !== 2 && y > LEK.y + LEK.h - 10 && y < L.kassa - 28 && !(y > L.h0 - 34 && y < L.h0 + 4)) x.drawImage(v < 0.6 ? trad(v < 0.2 ? 1 : 0) : buske(), 2 + ((hash(y, 1, 2) * 4) | 0), y);
    // höger: inte vid korvkiosken eller personalrummet
    if (y + 10 > KALK.y + 48 && y + 10 < L.utfart - 30 && !(y + 10 > L.h0 + 50 && y + 10 < L.h0 + 124)) x.drawImage(v < 0.5 ? trad(0) : buske(), W - 30 + ((hash(y, 2, 2) * 6) | 0), y + 10);
  }
  for (const yy of [44, L.utfart - 30]) x.drawImage(lykta(), K.BANA[0] + 20, yy);
  // områdena
  x.drawImage(omrBild('skylt', omr('skylt')), 2, 42);
  x.drawImage(omrBild('rast', omr('rast')), W - 46, L.h0 + 74);
  x.drawImage(omr('lek') ? lekBild(omr('lek')) : omrBild('lek', 0), LEK.x, LEK.y);
  x.drawImage(omr('korv') ? korvBild(omr('korv')) : omrBild('korv', 0), KORV.x, KORV.y);
  for (const rr of L.linjer) x.drawImage(rr.byggd ? storHall(rr.k, omr(rr.k)) : storPlats(), SL.x0, rr.y + 8);
  x.drawImage(omr('kalk') ? kalkKontor() : omrBild('kalk', 0), KALK.x, KALK.y);
  if (S.plats === 2) x.drawImage(batBrygga(omr('bat')), BL.x0, L.bat);
  statisk.c = c;
  return c;
}
// områdenas tryckytor och lappar: [x, y, bredd, höjd] (4 in från kanten: 430-skärmen visar 215 av 224)
export const OMR_PLATS = () => ({ skylt: [4, 42, 44, 44], korv: [KORV.x - 1, KORV.y, 44, 44], lek: [LEK.x, LEK.y, omr('lek') ? LEK.w : 44, omr('lek') ? LEK.h : 44], kafe: [VR().x, VR().y, VR().w, VR().h], rast: [K.W - 47, L.h0 + 74, 44, 44], kalk: [KALK.x, KALK.y, 44, 44], ...Object.fromEntries(L.linjer.map((rr) => [rr.k, [SL.x0, rr.y + 8, SL.x1 - SL.x0, 76]])), ...(S.plats === 2 ? { bat: [BL.x0, L.bat + 2, BL.x1 - BL.x0, 60] } : {}) });

// ---------- lera, skum, vatten och glans på bilen ----------
// en mask per bil och nivå (0–6): leran är fläckar i jordtoner, skummet vita bubblor, vattnet blå glimtar
function overlag(modell, rikt, typ, niva) {
  return minns(`ol${modell}${rikt}${typ}${niva}`, () => {
    const b = bilOvan(modell, rikt), P = A().Pix(b.w, b.h), hash = A().hash, t = niva / 6;
    for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
      const m = b.mask[y * b.w + x];
      if (m !== 1 && m !== 2) continue;
      if (typ === 'lera') {
        // stora fläckar (4 × 4-block med mjuka kanter), mest nertill där hjulen stänker
        const r = hash(x >> 2, y >> 2, 3) * 0.75 + hash(x >> 1, y >> 1, 4) * 0.25 - (y / b.h) * 0.3 + 0.1;
        if (r < t * 0.8) {
          const kant = hash((x - 1) >> 2, y >> 2, 3) * 0.75 + hash((x - 1) >> 1, y >> 1, 4) * 0.25 - (y / b.h) * 0.3 + 0.1 >= t * 0.8;
          P.px(x, y, kant ? 0xb98450 : hash(x >> 2, y >> 2, 5) < 0.4 ? 0x74482c : 0x96643c);
        }
      } else if (typ === 'salt') {
        // vägsalt (rapporten ns3): ett fint vitt damm i små korn, tätast längs kanterna och nertill där det stänker
        const kant = !b.mask[y * b.w + x - 1] || !b.mask[y * b.w + x + 1] || !b.mask[(y - 1) * b.w + x] || !b.mask[(y + 1) * b.w + x];
        const r = hash(x >> 1, y >> 1, 13) * 0.6 + hash(x, y, 14) * 0.4 - (kant ? 0.25 : 0) - (y / b.h) * 0.15 + 0.1;
        if (r < t * 0.75) P.px(x, y, hash(x, y, 15) < 0.3 ? 0xc8c4bc : hash(x, y, 16) < 0.5 ? 0xe8e4dc : 0xfff8ec);
      } else if (typ === 'vat') {
        if (hash(x, y, 8) < t * 0.07) P.px(x, y, 0xa8e4f0);
      }
    }
    if (typ === 'skum') {
      const n = Math.round(t * 14);
      for (let i = 0; i < n; i++) {
        const cx = 2 + hash(i, modell, 9) * (b.w - 4), cy = 2 + hash(modell, i, 10) * (b.h - 4), r = 1 + ((hash(i, i, 11) * 2.5) | 0);
        P.ellips(Math.round(cx), Math.round(cy), r, r, 0xfff8ec); P.px(Math.round(cx) - 1, Math.round(cy) - 1, 0xffffff);
        if (r > 1) P.px(Math.round(cx) + 1, Math.round(cy) + r, 0xd8c8ac);
      }
      // klipp skummet till bilens form
      for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) if (!b.mask[y * b.w + x]) P.d[y * b.w + x] = -1;
    }
    return P.canvas();
  });
}
const steg6 = (v) => Math.max(0, Math.min(6, Math.round(v * 6)));
function ritaBil(b, t) {
  const sp = bilOvan(b.modell, b.rikt, b.guld ? 'guld' : null), [sx, sy] = tillSkarm(Math.round(b.x - sp.w / 2), Math.round(b.y - sp.h / 2));
  skugga(sx + sp.w / 2, sy + sp.h - 2, Math.round(sp.w / 2) + 1, 3);
  bild(sp.c, sx, sy);
  if (b.lera > 0.02) bild(overlag(b.modell, b.rikt, b.salt ? 'salt' : 'lera', steg6(b.lera / 0.8)), sx, sy);
  if (b.skum > 0.05) bild(overlag(b.modell, b.rikt, 'skum', steg6(b.skum)), sx, sy);
  if (b.vat > 0.05) bild(overlag(b.modell, b.rikt, 'vat', steg6(b.vat)), sx, sy);
  // stamkunden (rapporten ns4): ett litet hjärta som guppar över bilen
  if (b.stam != null && stamBesokt(b.stam) && !b.onskan) bild(ikon('hjarta'), Math.round(sx + sp.w / 2 - 6), sy - 12 - (Math.floor(t * 2) % 2));
  if (b.guld) {
    // guldbilen blänker hela tiden: ett vitt kors som vandrar över taket
    const a = (t * 0.9 + b.id * 0.31) % 1;
    if (a < 0.4) { const gx = sx + 3 + Math.round(a / 0.4 * (sp.w - 6)), gy = sy + 3 + Math.round((sp.h - 10) * (0.3 + 0.4 * (b.id % 2))), s = a < 0.1 || a > 0.3 ? 1 : 2; rect(gx - s, gy, s * 2 + 1, 1, PAL.vit); rect(gx, gy - s, 1, s * 2 + 1, PAL.vit); }
  }
  if (b.glans > 0.3) {
    // glittret: små kors som blinkar
    for (let i = 0; i < 3; i++) {
      const a = (t * 1.6 + i * 0.37 + b.id * 0.13) % 1;
      if (a > 0.5) continue;
      const gx = sx + 3 + ((i * 7 + b.id * 5) % (sp.w - 6)), gy = sy + 3 + ((i * 13 + b.id * 3) % (sp.h - 8)), s = a < 0.25 ? 1 : 2;
      rect(gx - s, gy, s * 2 + 1, 1, PAL.vit); rect(gx, gy - s, 1, s * 2 + 1, PAL.vit);
    }
  }
  return { sx, sy, w: sp.w, h: sp.h };
}

// ---------- gubbarna ----------
const ARB = new Map();          // nyckel hall:k → { x, y, t }
// en nyanställd kommer gående in från kartans vänsterkant i stället för att dyka upp i hallen
const NYA = new Set();
export function nyAnstalld(hall, k = folk(hall).length - 1) { NYA.add(`${hall}:${k}`); }
const VERKTYG = {
  tvatt: (x, y, t) => { rect(x, y, 4, 3, PAL.gul1); px(x, y, PAL.gul0); },
  skolj: (x, y) => { rect(x, y, 4, 2, '#3d6cb8'); px(x + 4, y, '#b8d8ff'); },
  tork: (x, y, t) => { rect(x, y, 5, 4, PAL.vit); rect(x, y + 3, 5, 1, PAL.vit2); },
  puts: (x, y) => { rect(x, y, 4, 3, PAL.rod1); px(x, y, PAL.rod0); },
  vax: (x, y) => { rect(x, y, 4, 4, PAL.ora1); rect(x, y, 4, 1, PAL.gul0); },
  inne: (x, y) => { rect(x - 2, y + 2, 5, 4, PAL.rod2); px(x - 2, y + 2, PAL.rod0); rect(x + 2, y, 1, 3, PAL.sten3); },
};
const PARTIKEL = { tvatt: 'bubbla', skolj: 'droppe', tork: 'luft', puts: 'glitter', vax: 'glitter', inne: 'damm' };
function look(namn) { const k = namn.toLowerCase(); if (FOLK[k]) return FOLK[k]; let h = 0; for (const c of namn) h = (h * 31 + c.charCodeAt(0)) | 0; return utseende(h, 'personal'); }
// var tvättaren står vid kranen (fötterna) och var högtryckstvättens vagn står, per bana
const KRAN = (rad, bana) => [bana ? HX1 - 14 : HX0 + 14, rad.y + VAGG + 14];
const VAGN = (rad, bana) => [bana ? HX1 - 13 : HX0 + 13, rad.y + K.HALL_H - 10];
// hinken: röd plasthink med handtag; vattnet syns överst (fyll 0–1) och skummet när den står vid bilen
function hinken(x, y, fyll, skum) {
  const n = fyll > 0.15 ? (skum ? 2 : 1) : 0;
  bild(minns('hink' + n, () => {
    const P = A().Pix(8, 9);
    P.rect(2, 1, 4, 1, 0x8a8278); P.px(1, 2, 0x8a8278); P.px(6, 2, 0x8a8278);                     // handtaget
    P.rect(1, 3, 6, 5, 0xe8604c); P.rect(1, 3, 2, 5, 0xff9a84); P.rect(5, 4, 2, 4, 0xc23e3a); P.rect(2, 7, 4, 1, 0xc23e3a);
    if (n) { P.rect(2, 3, 4, 1, 0x6cc4e4); P.px(2, 3, 0xa8e4f0); }
    if (n === 2) { P.px(2, 2, 0xfff8ec); P.px(4, 2, 0xfff8ec); P.px(5, 3, 0xfff8ec); }
    P.kontur();
    return P.canvas();
  }), x - 1, y - 2);
}
// vattenstrålen från lansen (eller slangen) till bilens sida: streckad i två blå toner som rör sig, med ett stänk där den träffar
function strale(x0, x1, y, t, f0 = '#a8e4f0', f1 = PAL.vit) {
  const steg = x1 > x0 ? 1 : -1, n = Math.abs(x1 - x0), o = Math.floor(t * 40);
  for (let i = 0; i <= n; i++) { const x = x0 + i * steg; if ((i + o) % 3) px(x, y + (i > n - 3 ? ((i + o) % 2) - 0 : 0), (i + o) % 3 === 1 ? f0 : f1); }
  for (let j = -2; j <= 2; j++) if ((o + j) % 2) px(x1 - steg, y + j, j ? f0 : f1);
}
// en uppsättning personal per hall: med två banor går de till bilen som tvättas, och är båda banorna igång delar de
// upp sig (första och tredje i bana 1, andra i bana 2). I Tvätthallen har tvättarna hink och svamp och går till kranen
// och hämtar vatten när hinken är tom; med högtryckstvätten sprutar de två första på bilen med en lans.
function gubbar(rad, bilar, t, dt, lista) {
  const egna = folk(rad.id), namn = [...egna, ...stjarnFolk(rad.id)], igang = bilar.map((b) => !!(b && b.fas === 'jobb'));
  const m = maskin(rad.id);
  namn.forEach((n, k) => {
    const bana = igang[0] && igang[1] ? k % 2 : igang[1] ? 1 : 0, bil = bilar[bana], bx = K.BANA[bana];
    const nyckel = `${rad.id}:${k}`;
    let a = ARB.get(nyckel);
    if (!a) { a = NYA.delete(nyckel) ? { x: -12, y: rad.y + K.HALL_H + 18 } : { x: bx + (k === 1 ? 22 : -22), y: rad.y + 28 + k * 10 }; a.vatten = 0.3 + Math.random() * 0.7; a.hamtar = 0; ARB.set(nyckel, a); }
    let mx, my, dir = 0, spegel = false;
    const jobb = bil && bil.fas === 'jobb';
    const sprutar = (rad.id === 'tvatt' && m === 1 && k < 2) || (rad.id === 'skolj' && m === 0 && k < 2);
    const hink = rad.id === 'tvatt' && m <= 1 && !sprutar;
    if (jobb) {
      const sp = bilOvan(bil.modell, 'ner'), halv = sp.h / 2, sv = Math.sin(t * 0.9 + k * 2.1);
      if (k === 0) { mx = bx - 17; my = bil.y + sv * (halv - 8) + 8; dir = 2; }
      else if (k === 1) { mx = bx + 17; my = bil.y - sv * (halv - 8) + 8; dir = 2; spegel = true; }
      else if (k === 2) { mx = bx + Math.sin(t * 1.3) * 5; my = bil.y - halv + 1; dir = 0; }
      else { mx = bx - Math.sin(t * 1.1) * 5; my = bil.y + halv + 10; dir = 1; }               // den fjärde (stjärnpersonal) bakom bilen
      if (sprutar) { mx += k === 0 ? -5 : 5; }                                                    // lansen håller dem en bit ifrån bilen
    } else {
      mx = bx + (k === 1 ? 20 : k === 3 ? 20 : -20); my = rad.y + 30 + (k >= 2 ? 24 : 0);
    }
    // hinken: töms medan tvättaren skrubbar, sedan går hen till kranen, fyller den och går tillbaka
    if (hink) {
      if (jobb && !a.hamtar) { a.vatten -= dt / 8; if (a.vatten <= 0) a.hamtar = 1; }
      const [kx, ky] = KRAN(rad, bana);
      if (a.hamtar === 1) { mx = kx; my = ky; if (Math.hypot(a.x - kx, a.y - ky) < 1.5) { a.hamtar = 2; a.ht = 1.6; } }
      else if (a.hamtar === 2) { mx = kx; my = ky; a.ht -= dt; if (a.ht <= 0) { a.vatten = 1; a.hamtar = 3; } }
      else if (a.hamtar === 3 && (!jobb || Math.hypot(a.x - mx, a.y - my) < 3)) a.hamtar = 0;
    } else a.hamtar = 0;
    const skrubbar = jobb && !a.hamtar;
    const dx = mx - a.x, dy = my - a.y, d = Math.hypot(dx, dy), fart = 34 * dt;
    const gar = d > 1.5;
    if (gar) { a.x += dx / d * Math.min(d, fart); a.y += dy / d * Math.min(d, fart); if (!skrubbar) { dir = Math.abs(dx) > Math.abs(dy) ? 2 : dy > 0 ? 0 : 1; spegel = dx < 0; } }
    if (a.hamtar === 2) { dir = 1; spegel = false; }
    const bildNr = gar ? 1 + (Math.floor(t * 8) % 2) : skrubbar ? Math.floor(t * 4) % 2 : 0;
    // hinken på golvet bredvid (ritas före gubben)
    if (hink && !a.hamtar) {
      const hx = Math.round(a.x + (k === 1 ? 6 : -12)), hy = Math.round(a.y - 6);
      lista.push({ y: a.y - 1, rita: () => { const [sx, sy] = tillSkarm(hx, hy); hinken(sx, sy, a.vatten, true); } });
    }
    if (a.hamtar === 2) {
      // vid kranen: hinken står under pipen och fylls, vattnet rinner
      const [kx, ky] = KRAN(rad, bana);
      lista.push({ y: ky - 20, rita: () => {
        const [sx, sy] = tillSkarm(kx - 3, rad.y + VAGG + 2);
        for (let y = sy - 1; y < sy + 3; y++) px(sx + 3, y, (y + Math.floor(t * 20)) % 2 ? '#6cc4e4' : '#c4ecf8');
        hinken(sx, sy + 3, 1 - a.ht / 1.6, false);
      } });
    }
    // högtryckstvättens slang: från vagnen vid väggen till lansen, med en båge som hänger
    if (sprutar && rad.id === 'tvatt') {
      const [vx, vy] = VAGN(rad, bana);
      lista.push({ y: rad.y + VAGG + 2, rita: () => {
        const [x0, y0] = tillSkarm(vx, vy - 4), [x1, y1] = tillSkarm(Math.round(a.x + (spegel ? -2 : 2)), Math.round(a.y - 8));
        for (let i = 0; i <= 14; i++) { const u = i / 14, x = Math.round(x0 + (x1 - x0) * u), y = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * 6); px(x, y, i % 4 ? '#284a88' : '#3d6cb8'); }
      } });
    }
    lista.push({ y: a.y, rita: () => {
      const [sx, sy] = tillSkarm(Math.round(a.x - 8), Math.round(a.y - 26));
      skugga(sx + 8, sy + 25, 6, 2);
      bild(figur(look(n), dir, bildNr), sx, sy, spegel);
      if (k >= egna.length) bild(ikon('stjarna'), sx + 2, sy - 11 + (Math.floor(t * 2) % 2));      // stjärnpersonalen har en stjärna över huvudet
      if (hink && (a.hamtar === 1 || a.hamtar === 3)) hinken(spegel ? sx - 2 : sx + 11, sy + 16, a.hamtar === 3 ? 1 : 0, false);   // bär hinken
      if (sprutar && skrubbar) {
        // lansen och strålen mot bilens sida
        const sp = bilOvan(bil.modell, 'ner'), hy = sy + 16, hx = spegel ? sx - 4 : sx + 13;
        rect(hx, hy, 6, 1, PAL.sten3); rect(spegel ? hx + 4 : hx, hy + 1, 2, 2, PAL.kontur); px(spegel ? hx : hx + 5, hy, PAL.gul1);
        const [kant] = tillSkarm(bx + (spegel ? sp.w / 2 - 2 : -sp.w / 2 + 2), 0);
        strale(spegel ? hx - 1 : hx + 6, Math.round(kant), hy, t + k * 0.3, rad.id === 'skolj' ? '#6cc4e4' : '#a8e4f0');
        if (Math.random() < dt * 14) partikel(Math.random() < 0.5 ? 'droppe' : 'bubbla', bx + (spegel ? sp.w / 2 - 3 : -sp.w / 2 + 3), a.y - 10 + (Math.random() - 0.5) * 4);
      } else if (skrubbar) {
        const hx = spegel ? sx - 1 : dir === 2 ? sx + 13 : sx + 6, hy = sy + 15 + (Math.floor(t * 6) % 2);
        (VERKTYG[rad.id] || VERKTYG.tvatt)(hx, hy, t);
        if (Math.random() < dt * 5) partikel(PARTIKEL[rad.id], a.x + (spegel ? -8 : dir === 2 ? 8 : 0), a.y - 12);
        if (hink && Math.random() < dt * 1.5) golvSkum(rad.id, bana, a.x + (spegel ? -6 : 6), a.y - 4, 2);
      }
    } });
  });
}

// ---------- skummet på golvet: pölar som växer där det skrubbas och borstas, och sakta försvinner ----------
const GOLV = new Map();
function golvSkum(hall, bana, x, y, r = 3) {
  const k = hall + ':' + bana, l = GOLV.get(k) || [];
  if (l.length > 18) l.shift();
  l.push({ x: Math.round(x), y: Math.round(y), r, liv: 1 });
  GOLV.set(k, l);
}
function ritaGolvSkum(rad, dt, lista) {
  for (let b = 0; b < 2; b++) {
    const l = GOLV.get(rad.id + ':' + b);
    if (!l || !l.length) continue;
    for (let i = l.length - 1; i >= 0; i--) { l[i].liv -= dt / 9; if (l[i].liv <= 0) l.splice(i, 1); }
    lista.push({ y: rad.y + VAGG, rita: () => {
      for (const s2 of l) {
        const r = Math.max(1, Math.round(s2.r * Math.min(1, s2.liv * 1.6))), [cx, cy] = tillSkarm(s2.x, s2.y);
        for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(Math.max(0, r * r - j * j * 2.2))); if (w > 0) rect(cx - w, cy + j, w * 2 + 1, 1, j > 0 ? '#c4ecf8' : PAL.vit); }
        if (r > 1) px(cx - 1, cy - 1, '#ffffff');
      }
    } });
  }
}

// förmannen: står mellan banorna nedanför sin hall med gul hjälm och skrivplatta, och tittar på bana 1 och bana 2 i tur och ordning
function formannen(rad, t, lista) {
  const fm = forman(rad.id), x = 112, y = rad.y + K.HALL_H + 24;
  const fas = Math.floor((t + rad.y * 0.07) / 2.6) % 3, dir = fas === 1 ? 2 : 0, spegel = fas === 2;
  lista.push({ y, rita: () => {
    const [sx, sy] = tillSkarm(x - 8, y - 26);
    skugga(sx + 8, sy + 25, 6, 2);
    bild(figur({ ...look(fm), hjalm: true }, fas === 2 ? 2 : dir, 0), sx, sy, spegel);
    // skrivplattan i händerna: brun platta med ett papper, och pennan rör sig ibland
    const px0 = dir === 0 && !spegel ? sx + 9 : spegel ? sx + 1 : sx + 11, py0 = sy + 13;
    rect(px0, py0, 5, 6, PAL.kontur); rect(px0 + 1, py0 + 1, 3, 4, PAL.vit); rect(px0 + 1, py0, 3, 1, PAL.tra2);
    if (Math.floor(t * 3) % 4 === 0) px(px0 + 2, py0 + 2 + (Math.floor(t * 6) % 2), PAL.ink);
  } });
}

// ---------- maskinerna ----------
const BAGE = { tvatt: ['#e8604c', '#c23e3a'], skolj: ['#5a90dc', '#3d6cb8'], tork: ['#f6d050', '#d8a030'], puts: ['#a874d0', '#7a4ca8'], vax: ['#f6a04a', '#d07428'], inne: ['#7cc05a', '#4f9a44'] };
// högtryckstvättens vagn: en röd maskin på hjul med slangvinda och en mätare, som skakar när den går
function tryckVagn(rad, bana, bil, t, lista) {
  const [vx, vy] = VAGN(rad, bana), igang = bil && bil.fas === 'jobb';
  lista.push({ y: vy, rita: () => {
    const [sx, sy] = tillSkarm(vx - 7, vy - 11), s2 = igang ? Math.floor(t * 20) % 2 : 0;
    skugga(sx + 7, sy + 12, 6, 2);
    bild(minns('vagn' + (igang ? 1 : 0), () => {
      const P = A().Pix(14, 13);
      P.rect(2, 10, 3, 2, 0x443e3c); P.rect(9, 10, 3, 2, 0x443e3c);                                       // hjulen
      P.rect(1, 1, 12, 9, 0xe8604c); P.rect(1, 1, 12, 2, 0xff9a84); P.rect(1, 1, 1, 9, 0xff9a84); P.rect(12, 2, 1, 8, 0xc23e3a); P.rect(2, 9, 10, 1, 0xc23e3a);
      P.rect(3, 4, 4, 4, 0x3d6cb8); P.rect(3, 4, 4, 1, 0x7aaaee); P.px(5, 6, 0x284a88);                     // slangvindan
      P.rect(8, 4, 3, 3, 0xfff8ec); P.px(9, 5, igang ? 0xc23e3a : 0x8a8278);                               // mätaren
      P.kontur();
      return P.canvas();
    }), sx, sy + s2);
    if (igang && Math.floor(t * 3) % 2) px(sx + 12, sy, 'rgba(255,248,236,0.7)');
  } });
}
// en roterande borste uppifrån: en rund borste i två färger som snurrar, med nav i mitten (8 lägen, ritas en gång)
function borstBild(f0, f1, fas) {
  return minns(`borst${f0}${fas}`, () => {
    const P = A().Pix(17, 17), c0 = H2(f0), c1 = H2(f1);
    for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) {
      const dx = x - 7, dy = y - 7, r = Math.hypot(dx, dy);
      if (r > 7.2) continue;
      const v = (Math.atan2(dy, dx) / (Math.PI * 2) + 1 + fas / 16) % 1, seg = Math.floor(v * 8) % 2;
      P.px(x + 1, y + 1, r < 2 ? 0xb0a898 : seg ? c0 : c1);
    }
    P.px(7, 7, 0xe8e4dc); P.px(5, 4, 0xfff8ec); P.px(4, 5, 0xfff8ec);
    P.kontur();
    return P.canvas();
  });
}
// rullborsten över taket: borst i ränder som rullar
function rulleBild(f0, f1, fas) {
  return minns(`rulle${f0}${fas}`, () => {
    const P = A().Pix(34, 7), c0 = H2(f0), c1 = H2(f1);
    for (let y = 0; y < 7; y++) for (let x = 0; x < 34; x++) P.px(x, y, (y + fas) % 3 === 0 ? c1 : y === 0 ? 0xfff8ec : c0);
    P.rect(0, 2, 2, 3, 0x645e58); P.rect(32, 2, 2, 3, 0x645e58);
    P.kontur();
    return P.canvas();
  });
}
// borstarna i Tvätthallen (nivå 2) och borsttunneln (nivå 3): stora borstar på båda sidor och en rulle över taket,
// massor av skum som yr, pölar på golvet, och i tunneln dessutom regnbågsskum som rinner ner från bågarna
const BORST = { 2: ['#5a90dc', '#e8604c'], 3: ['#a874d0', '#f6d050'] };
function borstMaskin(rad, bana, bil, t, lista, niva) {
  const bx = K.BANA[bana], jobb = bil && bil.fas === 'jobb', [f0, f1] = BORST[niva];
  const sp = bil ? bilOvan(bil.modell, 'ner') : null;
  const gy = jobb ? Math.round(bil.y - sp.h / 2 + 6 + (sp.h - 12) * (0.5 + 0.5 * Math.sin(t * 1.4))) : rad.y + 24;
  const ry = jobb ? Math.round(bil.y - sp.h / 2 + 4 + (sp.h - 8) * (0.5 - 0.5 * Math.sin(t * 1.1))) : rad.y + 40;
  const fas = Math.floor(t * (jobb ? 24 : 3)) % 16;
  // skenorna längs banan (under bilen)
  lista.push({ y: rad.y + VAGG + 1, rita: () => {
    const [x0, y0] = tillSkarm(bx - 25, rad.y + VAGG), [x1] = tillSkarm(bx + 23, 0);
    rect(x0, y0, 2, K.HALL_H - VAGG - 4, PAL.sten3); rect(x1, y0, 2, K.HALL_H - VAGG - 4, PAL.sten3);
    rect(x0, y0, 1, K.HALL_H - VAGG - 4, PAL.sten1); rect(x1, y0, 1, K.HALL_H - VAGG - 4, PAL.sten1);
  } });
  lista.push({ y: 9999, rita: () => {
    // tunneln: tre bågar över banan med munstycken, och regnbågsskummet som rinner ner på bilen
    if (niva >= 3) for (const yy of [rad.y + 17]) {
      const [x0, y0] = tillSkarm(bx - 26, yy);
      rect(x0, y0, 52, 4, PAL.kontur); rect(x0 + 1, y0 + 1, 50, 1, PAL.sten1); rect(x0 + 1, y0 + 2, 50, 1, PAL.sten2);
      for (let i = 0; i < 6; i++) px(x0 + 8 + i * 7, y0 + 3, PAL.sten0);
      if (jobb) for (let i = 0; i < 2; i++) partikel('regnbage', bx - 14 + Math.random() * 28, yy + 4);
    }
    // sidoborstarna (i tunneln två par, som går åt var sitt håll)
    const par = [gy];
    for (const yy of par) for (const sd of [-1, 1]) {
      const [cx, cy] = tillSkarm(bx + sd * 17 - 8, yy - 8);
      skugga(cx + 7, cy + 13, 6, 2);
      bild(borstBild(f0, f1, sd > 0 ? fas : 15 - fas), cx, cy);
      if (jobb && Math.random() < 0.3) partikel('skumklick', bx + sd * 11, yy + (Math.random() - 0.5) * 8);
    }
    // bommen som håller sidoborstarna
    const [bx0, by0] = tillSkarm(bx - 28, gy - 3);
    bild(minns('bom', () => { const P = A().Pix(56, 5); for (let x = 1; x < 55; x++) { P.px(x, 1, 0xb0a898); P.px(x, 2, (x >> 1) % 2 ? 0xf6d050 : 0x645e58); P.px(x, 3, 0x8a8278); } P.kontur(); return P.canvas(); }), bx0, by0);
    // rullborsten över taket
    const [rx, ryy] = tillSkarm(bx - 17, ry - 3);
    rect(rx - 2, ryy - 1, 2, 9, PAL.sten3); rect(rx + 34, ryy - 1, 2, 9, PAL.sten3);
    bild(rulleBild(f0, f1, fas % 3), rx, ryy);
    if (jobb) {
      if (Math.random() < 0.4) partikel('skumklick', bx - 12 + Math.random() * 24, ry + 2);
      if (Math.random() < 0.25) golvSkum(rad.id, bana, bx + (Math.random() < 0.5 ? -1 : 1) * (14 + Math.random() * 9), rad.y + VAGG + 6 + Math.random() * (K.HALL_H - VAGG - 14), 2 + Math.floor(Math.random() * 3));
    }
    // plastgardinerna i dörrarna (tunneln)
    if (niva >= 3) for (const yy of [rad.y + 6, rad.y + K.HALL_H - 6]) {
      const [x0, y0] = tillSkarm(bx - 13, yy);
      for (let i = 0; i < 13; i++) rect(x0 + i * 2, y0, 2, 6 + ((i + Math.floor(t * 3)) % 2), [PAL.rod1, PAL.bla2, PAL.gul1][i % 3]);
    }
  } });
}
function maskiner(rad, bana, bil, t, lista) {
  const niva = maskin(rad.id);
  if (!niva) return;
  if (rad.id === 'tvatt' && niva === 1) return tryckVagn(rad, bana, bil, t, lista);
  if (rad.id === 'tvatt') return borstMaskin(rad, bana, bil, t, lista, niva);
  const bx = K.BANA[bana], jobb = bil && bil.fas === 'jobb', [f0, f1] = BAGE[rad.id];
  const sp = bil ? bilOvan(bil.modell, 'ner') : null;
  const gy = jobb ? Math.round(bil.y - sp.h / 2 + 4 + (sp.h - 8) * (0.5 + 0.5 * Math.sin(t * 1.6))) : rad.y + 18;
  lista.push({ y: 9999, rita: () => {
    // nivå 3: plastgardiner i dörrarna (tunneln)
    if (niva >= 3) for (const yy of [rad.y + 6, rad.y + K.HALL_H - 6]) {
      const [x0, y0] = tillSkarm(bx - 13, yy);
      for (let i = 0; i < 13; i++) rect(x0 + i * 2, y0, 2, 6 + ((i + Math.floor(t * 3)) % 2), [PAL.rod1, PAL.bla2, PAL.gul1][i % 3]);
    }
    // rullborstar längs sidorna (nivå 2 och 3)
    if (niva >= 2) for (const s of [-1, 1]) {
      const [cx, cy] = tillSkarm(bx + s * 16, gy + 4);
      rect(cx - 4, cy - 4, 9, 9, PAL.kontur); rect(cx - 3, cy - 3, 7, 7, f0);
      const v = Math.floor(t * (jobb ? 14 : 2)) % 4;
      for (let i = 0; i < 4; i++) { const ax = [0, 2, 0, -2][(i + v) % 4], ay = [-2, 0, 2, 0][(i + v) % 4]; px(cx + ax, cy + ay, i % 2 ? PAL.vit : f1); }
      px(cx, cy, PAL.kontur);
    }
    // bågen: två stolpar och en balk som åker längs bilen
    const [x0, y0] = tillSkarm(bx - 18, gy);
    rect(x0, y0 - 2, 4, 8, PAL.kontur); rect(x0 + 32, y0 - 2, 4, 8, PAL.kontur);
    rect(x0 + 1, y0 - 1, 2, 6, PAL.sten1); rect(x0 + 33, y0 - 1, 2, 6, PAL.sten1);
    rect(x0, y0 - 4, 36, 7, PAL.kontur); rect(x0 + 1, y0 - 3, 34, 2, PAL.sten0); rect(x0 + 1, y0 - 1, 34, 3, f0); rect(x0 + 1, y0 + 1, 34, 1, f1);
    for (let i = 0; i < 5; i++) px(x0 + 5 + i * 6, y0 + 3, jobb && (Math.floor(t * 10) + i) % 2 ? PAL.gul0 : PAL.sten2);
    if (niva >= 3) { px(x0 + 2, y0 - 3, Math.floor(t * 4) % 2 ? PAL.gul0 : PAL.ora1); px(x0 + 33, y0 - 3, Math.floor(t * 4) % 2 ? PAL.ora1 : PAL.gul0); }
    if (jobb && Math.random() < 0.5) partikel(PARTIKEL[rad.id], bx - 12 + Math.random() * 24, gy + 4);
  } });
}

// ---------- kalkyleraren (Carl 21 dec: «flaskhalstipset, då får man anställa en kalkylerare») ----------
// Ett litet kontor till höger under korvkiosken: hon sitter vid skrivbordet och räknar på miniräknaren, och då och då
// går hon ner längs hallarnas högra sida till flaskhalsen med sitt block och pekar på den.
const KALK = { x: K.W - 47, y: 98 };
const KALK_GANG = HX1 + 8;                      // gången mellan hallarna och träden
function kalkKontor() {
  return minns('kalkkontor', () => {
    const P = A().Pix(44, 44);
    P.skugga(22, 41, 20, 3, 0.3);
    // golvet i trä och bakväggen med fönster och en tavla med staplar
    for (let y = 14; y < 40; y++) P.rect(3, y, 38, 1, (y >> 2) % 2 ? 0xe8b878 : 0xdcaa6c);
    P.rect(2, 2, 40, 12, 0xfff8ec); P.rect(2, 2, 40, 2, 0xf0e4cc); P.rect(2, 13, 40, 1, 0xd8c8ac);
    P.rect(5, 5, 9, 6, 0x7ccbe6); P.rect(5, 5, 9, 1, 0xc4ecf8); P.rect(9, 5, 1, 6, 0xfff8ec);
    P.rect(18, 4, 20, 9, 0xfff8ec); P.ram(18, 4, 20, 9, 0x8a8278);
    [[21, 3], [25, 5], [29, 2], [33, 6]].forEach(([x, h], i) => P.rect(x, 11 - h, 3, h, [0x7cc05a, 0xf6d050, 0xe8604c, 0x5a90dc][i]));
    // sidoväggar och en krukväxt och en pärm-hylla
    for (const x of [2, 40]) { P.rect(x, 2, 2, 38, 0xf0e4cc); P.rect(x, 2, 1, 38, 0xfff8ec); }
    P.rect(5, 30, 6, 6, 0xc8503e); P.ellips(8, 27, 4, 3, 0x67a63e); P.px(7, 26, 0xa8d65a);
    P.rect(33, 16, 6, 12, 0xa46a3a); for (let i = 0; i < 3; i++) P.rect(34, 17 + i * 4, 4, 3, [0x5a90dc, 0xe8604c, 0x7cc05a][i]);
    // stolen bakom bordet
    P.rect(17, 18, 10, 4, 0x3d6cb8); P.rect(17, 18, 10, 1, 0x5a90dc);
    P.kontur();
    return P.canvas();
  });
}
// skrivbordet (ritas efter henne, så att det döljer benen): papper, miniräknare och en kaffekopp
function kalkBord() {
  return minns('kalkbord', () => {
    const P = A().Pix(26, 9);
    P.rect(0, 0, 26, 7, 0xc98e52); P.rect(0, 0, 26, 1, 0xe8b878); P.rect(0, 6, 26, 2, 0xa46a3a);
    P.rect(3, 1, 7, 4, 0xfff8ec); P.rect(4, 2, 5, 1, 0xb0a898); P.rect(4, 3, 4, 1, 0xb0a898);
    P.rect(13, 1, 5, 5, 0x5e5658); P.rect(14, 2, 3, 1, 0x9ad67e); P.px(14, 4, 0xd8d0c0); P.px(16, 4, 0xd8d0c0);
    P.rect(21, 2, 3, 3, 0xfff8ec); P.px(24, 3, 0xfff8ec); P.px(22, 2, 0x7c4a2a);
    P.kontur();
    return P.canvas();
  });
}
const KALKYLERARE = { ...utseende(31, 'kund'), troja: 2 };
const KA = { x: KALK.x + 22, y: KALK.y + 30, fas: 'sitter', t: 0, mal: null };
// rapporten nm4: när hon anställs åker kameran till kontoret, hon reser sig direkt, går till flaskhalsen och säger vilken
// hall som bestämmer takten, och kameran följer henne dit (tills spelaren själv drar i kartan)
export function kalkAnstalld() { Object.assign(KA, { x: KALK.x + 22, y: KALK.y + 30, fas: 'sitter', t: 7.8, moment: true }); visaRad(KALK.y + 20); }
function ritaKalk(t, dt, lista, synlig) {
  if (!omr('kalk')) return;
  const fl = S.tvattade > 0 ? flaskhals() : null, rad = fl && L.rader.find((r) => r.id === fl);
  const hem = [KALK.x + 22, KALK.y + 30];
  KA.t += dt;
  // vägen ner till flaskhalsen: ut ur kontoret, längs gången till hallens högra vägg
  const ga = (pts, fart) => {
    const m = pts[0]; if (!m) return true;
    const dx = m[0] - KA.x, dy = m[1] - KA.y, d = Math.hypot(dx, dy), v = fart * dt;
    KA.dx = dx; KA.dy = dy;
    if (d <= v) { KA.x = m[0]; KA.y = m[1]; pts.shift(); return !pts.length; }
    KA.x += dx / d * v; KA.y += dy / d * v; return false;
  };
  if (KA.fas === 'sitter' && KA.t > 9 && rad) { KA.fas = 'gar'; KA.vag = [[KALK.x + 22, KALK.y + 44], [KALK_GANG, KALK.y + 46], [KALK_GANG, rad.y + 52]]; KA.hall = rad.id; }
  else if (KA.fas === 'gar') { if (!rad || rad.id !== KA.hall) { KA.fas = 'hem'; KA.vag = [[KALK_GANG, KALK.y + 46], [KALK.x + 22, KALK.y + 44], hem]; } else if (ga(KA.vag, KA.moment ? 64 : 28)) { KA.fas = 'pekar'; KA.t = 0; } }
  else if (KA.fas === 'pekar' && KA.t > (KA.moment ? 6 : 4.5)) { KA.moment = false; KA.fas = 'hem'; KA.vag = [[KALK_GANG, KALK.y + 46], [KALK.x + 22, KALK.y + 44], hem]; }
  else if (KA.fas === 'hem' && ga(KA.vag, 28)) { KA.fas = 'sitter'; KA.t = 0; }
  if (KA.moment) {
    if (pek.ner || (KA.fas === 'sitter' && !rad)) KA.moment = false;          // ingen flaskhals än, eller spelaren tar över
    else if (KA.fas === 'gar' || KA.fas === 'pekar') visaRad(KA.y - 10);
  }
  if (!synlig(Math.min(KA.y, KALK.y) - 30, Math.max(KA.y, KALK.y + 44) + 10)) return;
  const sitter = KA.fas === 'sitter';
  lista.push({ y: sitter ? KALK.y + 30 : KA.y, rita: () => {
    const [sx, sy] = tillSkarm(Math.round(KA.x - 8), Math.round(KA.y - 26));
    if (sitter) {
      bild(figur(KALKYLERARE, 0, 3), sx, sy);
      if (Math.floor(t * 5) % 4 !== 0) px(sx + 9, sy + 16 + (Math.floor(t * 5) % 2), '#f4c098');   // fingrarna på miniräknaren
      return;
    }
    skugga(sx + 8, sy + 25, 6, 2);
    const gar = KA.fas !== 'pekar', dir = !gar ? 2 : Math.abs(KA.dx || 0) > Math.abs(KA.dy || 0) ? 2 : (KA.dy || 0) > 0 ? 0 : 1;
    const spegel = !gar || (dir === 2 && (KA.dx || 0) < 0);
    bild(figur(KALKYLERARE, dir, gar ? 1 + (Math.floor(t * 8) % 2) : 0), sx, sy, spegel);
    // blocket i handen, och vid hallen en pratbubbla med klockan (den här hallen tar längst tid)
    rect(spegel ? sx + 1 : sx + 11, sy + 14, 4, 5, PAL.kontur); rect(spegel ? sx + 2 : sx + 12, sy + 15, 2, 3, PAL.vit);
    if (KA.fas === 'pekar' && KA.moment && rad) {
      // första gången: en pratbubbla med hallens namn i stället för klockan
      const s = T(['The {0} sets the pace', '{0} bestämmer takten'], T(HALLAR.find((h) => h.id === rad.id).namn)) + '!', w = textW(s) + 8, bx = Math.max(2, Math.min(V.W - w - 2, sx + 12 - w)), by = sy + 30;
      // under fötterna, i gången mellan hallarna, så att den inte hamnar under hallens lappar
      rect(bx, by, w, 13, PAL.kontur); rect(bx + 1, by + 1, w - 2, 11, PAL.vit); rect(sx + 7, by - 2, 3, 2, PAL.kontur);
      skriv(s, bx + 4, by + 3, { color: PAL.rod2 });
    } else if (KA.fas === 'pekar') pratbubbla(sx + 8, sy - 1, 'klocka', t);
  } });
  lista.push({ y: KALK.y + 31, rita: () => { const [sx, sy] = tillSkarm(KALK.x + 9, KALK.y + 26); bild(kalkBord(), sx, sy); } });
}

// ---------- Båttvätten i Hamnen (Carl 21 dec: «alla») ----------
// En kanal tvärs över kartan under Storlinjen. Bryggan längs kanalens överkant har tvättarna; nivå 2 har en sprutbåge.
function batMark(P) {
  if (S.plats !== 2) return;
  const Y0 = L.bat, hash = A().hash;
  P.rect(0, Y0, K.W, 10, 0xc0b8a8); P.rect(0, Y0, K.W, 1, 0xd8d0c0); P.rect(0, Y0 + 9, K.W, 1, 0x8a8278);    // kajen överst
  for (let y = Y0 + 10; y < Y0 + 64; y++) for (let x = 0; x < K.W; x++) { const v = hash(x >> 1, y, 9); P.px(x, y, v < 0.04 ? 0xa8e4f0 : y < Y0 + 13 ? 0x2f80b0 : 0x3e9ad0); }
  for (let x = 0; x < K.W; x += 9) { const y = Y0 + 20 + ((hash(x, 2, 7) * 36) | 0); P.rect(x, y, 4, 1, 0x6cc4e4); P.px(x + 1, y, 0xc4ecf8); }
  P.rect(0, Y0 + 64, K.W, 8, 0xc0b8a8); P.rect(0, Y0 + 64, K.W, 1, 0x8a8278); P.rect(0, Y0 + 65, K.W, 1, 0xd8d0c0);    // kajen nederst
  for (let x = 4; x < K.W; x += 16) { P.rect(x, Y0 + 3, 3, 3, 0x5e5658); P.px(x, Y0 + 3, 0x8a8278); }                 // pollare
}
function batBrygga(n) {
  return minns('batbrygga' + n, () => {
    const W = BL.x1 - BL.x0, P = A().Pix(W, 18), hash = A().hash;
    if (!n) {
      // en gammal trasig brygga: bara stolpar kvar
      for (let x = 6; x < W; x += 14) { P.rect(x, 10, 3, 7, 0x7c4a2a); P.px(x, 10, 0xa46a3a); }
      P.rect(6, 10, 30, 2, 0xa46a3a); P.rect(6, 10, 30, 1, 0xc98e52);
      P.kontur(); return P.canvas();
    }
    for (let x = 0; x < W; x++) for (let y = 4; y < 14; y++) P.px(x, y, (x >> 3) % 2 ? 0xc98e52 : 0xb87e46);
    for (let x = 0; x < W; x += 8) P.rect(x, 4, 1, 10, 0x7c4a2a);
    P.rect(0, 4, W, 1, 0xe8b878); P.rect(0, 13, W, 1, 0x7c4a2a);
    for (let x = 4; x < W; x += 24) { P.rect(x, 14, 3, 4, 0x7c4a2a); }
    // hinkar, en slangvinda och en livboj
    P.rect(8, 5, 5, 5, 0xf6d050); P.rect(8, 5, 5, 1, 0xfff0a0); P.rect(W - 16, 5, 7, 6, 0x3d6cb8); P.ellips(W - 13, 8, 2, 2, 0x5a90dc);
    P.ellips(30, 8, 4, 3, 0xe8604c); P.ellips(30, 8, 2, 1, 0xb87e46); P.px(27, 8, 0xfff8ec); P.px(33, 8, 0xfff8ec);
    if (hash(1, 2, 3) < 2) P.rect(W - 30, 6, 8, 4, 0xa46a3a);
    P.kontur();
    return P.canvas();
  });
}
const BAT_FOLK = [{ namn: 'Sjöberg', k: 0 }, { namn: 'Ylva', k: 1 }];
const BAT_ARB = new Map();
function ritaBat(t, dt, lista, synlig) {
  const n = omr('bat'), Y0 = L.bat;
  if (S.plats !== 2 || !n || !synlig(Y0 - 30, Y0 + 72)) return;
  const b = F.bat.find((x) => x.fas === 'jobb'), p = b ? b.arbete : 0;
  lista.push({ y: Y0 + 14, rita: () => ritaLjus(BL.ljusX - 9, Y0 - 4, BAT.ljus(), t) });
  // båtarna guppar på vågorna och lämnar ett kölvatten när de åker
  for (const f of F.bat) {
    if (f.x + f.l / 2 < -4 || f.x - f.l / 2 > K.W + 4) continue;
    const gupp = Math.round(Math.sin(t * 2.2 + f.l) * 1);
    if (f.fas !== 'jobb' && f.fas !== 'vantar' && Math.random() < dt * 8) partikel('droppe', f.x - f.l / 2, f.y + (Math.random() - 0.5) * 8);
    lista.push({ y: f.y + 10, rita: () => {
      const [sx, sy] = tillSkarm(Math.round(f.x - f.l / 2 - 2), f.y + 9);
      for (let i = 0; i < 3; i++) rect(sx + ((Math.floor(t * 6) + i * 7) % (f.l + 4)), sy + (i % 2), 3, 1, '#c4ecf8');   // vågor mot skrovet
      const rr = ritaBil({ ...f, y: f.y + gupp }, t);
      if (f.fas === 'jobb') stapel(rr.sx + Math.round(rr.w / 2) - 14, rr.sy - 5, 28, 3, f.arbete, PAL.filt1, PAL.kontur);
    } });
  }
  // sprutbågen (nivå 2) vid bryggans slut
  if (n >= 2) {
    const ax = BL.x1 - 10, skoljer = b && p >= 0.55 && p < 0.85;
    if (skoljer) for (let i = 0; i < 2; i++) partikel('droppe', ax + (Math.random() - 0.5) * 4, Y0 + 24 + Math.random() * 28);
    lista.push({ y: Y0 + 66, rita: () => {
      const [sx, sy] = tillSkarm(ax, Y0 + 8);
      rect(sx - 2, sy - 2, 5, 58, PAL.kontur); rect(sx - 1, sy - 1, 3, 56, '#3d6cb8'); rect(sx - 1, sy - 1, 1, 56, '#7ccbe6');
      for (let y = 8; y < 52; y += 6) if (skoljer && (y + Math.floor(t * 20)) % 12 < 6) { px(sx - 3, sy + y, PAL.vit); px(sx + 3, sy + y, PAL.vit); }
    } });
  }
  // tvättarna på bryggan med långa borstar ner mot båten
  for (const { namn, k } of BAT_FOLK) {
    let a = BAT_ARB.get(k);
    if (!a) { a = { x: BL.x0 + 30 + k * 40, y: Y0 + 12 }; BAT_ARB.set(k, a); }
    const fram = b ? b.x + b.l / 2 - 4 : 0, bak = b ? b.x - b.l / 2 + 4 : 0;
    const jobbar = !!(b && p < 0.88);
    const halv = (fram - bak) / 2, mx = jobbar ? bak + k * halv + 2 + (halv - 4) * (0.5 + 0.5 * Math.sin(t * (0.6 + k * 0.3) + k * 2.5)) : BL.x0 + 20 + k * 60;   // en tar aktern, en fören
    const dx = mx - a.x, gar = Math.abs(dx) > 1.5;
    if (gar) a.x += Math.sign(dx) * Math.min(Math.abs(dx), 30 * dt);
    const dir = gar ? 2 : 0, spegel = dx < 0, bildNr = gar ? 1 + (Math.floor(t * 8) % 2) : jobbar ? Math.floor(t * 4) % 2 : 0;
    if (jobbar && !gar && Math.random() < dt * 6) partikel(p < 0.55 ? 'skumklick' : 'bubbla', a.x, Y0 + 30);
    lista.push({ y: a.y, rita: () => {
      const [sx, sy] = tillSkarm(Math.round(a.x - 8), Math.round(a.y - 26));
      skugga(sx + 8, sy + 25, 6, 2);
      bild(figur(look(namn), dir, bildNr), sx, sy, spegel && gar);
      if (jobbar && !gar && b) {
        const hx = sx + 8 + (Math.floor(t * 6) % 2), bot = tillSkarm(0, b.y - 4)[1];
        rect(hx, sy + 16, 1, bot - sy - 16, '#a46a3a'); rect(hx - 3, bot - 1, 7, 3, PAL.kontur); rect(hx - 2, bot, 5, 2, '#f6d050');
      }
    } });
  }
}

// ---------- Storlinjen: bussar, lastbilar och spårvagnar (Carl 21 dec) ----------
// Vägen tvärs över kartan under utfarten, med räls från nivå 3. Hallen står mitt på (x 44–180, y +8 … +84) med
// bakvägg överst, öppna portar i båda ändarna och en låg framvägg; fordonen kör igenom i y = stor + 48.
const TEMA = (k) => (LINJER.find((l) => l.k === k) || LINJER[0]).tema;
// linjernas färger (list på bakväggen): bussen orange, lastbilen röd, spårvagnen gul, tåget grönt, hangaren blå
const LIN_AC = { buss: [0xffc890, 0xf6a04a, 0xd07428], last: [0xff9a84, 0xe8604c, 0xc23e3a], sparv: [0xfff0a0, 0xf6d050, 0xd8a030], tag: [0x9ad67e, 0x62ac5e, 0x448a4c], flyg: [0x9cc8f4, 0x5a90dc, 0x3d6cb8] };
function storMark(P, k, Y0) {
  const tm = TEMA(k);
  if (k === 'tag') {
    // järnvägen: grå makadam med prickar under rälsen
    const hash = A().hash;
    for (let y = Y0 + 36; y < Y0 + 60; y++) for (let x = 0; x < K.W; x++) { const v = hash(x, y, 41); P.px(x, y, v < 0.2 ? 0x8a8278 : v > 0.85 ? 0xc8c0b0 : 0xa8a090); }
    P.rect(0, Y0 + 35, K.W, 1, 0x8a8278); P.rect(0, Y0 + 60, K.W, 1, 0x645e58);
  } else asfalt(P, 0, Y0 + 34, K.W, 28, 11);
  P.rect(0, Y0 + 34, K.W, 1, 0x8a8278); P.rect(0, Y0 + 61, K.W, 1, 0x4e4844);
  // Hamnen (rapporten na1): en träbro med räcken över vattnet vid vänsterkanten, så att fordonen inte står på vattnet
  const bro = S.plats === 2 ? 30 : 0;
  if (bro) {
    for (let y = Y0 + 33; y < Y0 + 63; y++) for (let x = 0; x < bro; x++) P.px(x, y, (x >> 2) % 2 ? 0xc98e52 : 0xb87e46);
    for (let x = 3; x < bro; x += 4) P.rect(x, Y0 + 33, 1, 30, 0x7c4a2a);
    for (const ry of [Y0 + 31, Y0 + 62]) { P.rect(0, ry, bro, 2, 0x7c4a2a); P.rect(0, ry, bro, 1, 0xa46a3a); for (let x = 1; x < bro; x += 7) P.rect(x, ry - 2, 2, 4, 0x7c4a2a); }
  }
  P.rect(SL.ljusX, Y0 + 36, 2, 24, 0xfff8ec);                                  // stopplinjen vid ljuset
  if (!tm.rals) {
    for (let x = 2 + bro; x < SL.ljusX - 6; x += 14) P.rect(x, Y0 + 47, 7, 2, 0xfff8ec);
    for (let x = SL.x1 + 6; x < K.W; x += 14) P.rect(x, Y0 + 47, 7, 2, 0xfff8ec);
  }
  if (tm.rals) {
    // rälsen: syllar i trä (tåget: mörkare och tätare) och två skenor
    for (let x = 0; x < K.W; x += k === 'tag' ? 5 : 6) { P.rect(x, Y0 + 41, 3, 15, k === 'tag' ? 0x5e4a3a : 0x7c4a2a); P.px(x, Y0 + 41, k === 'tag' ? 0x7c6450 : 0xa46a3a); }
    for (const ry of [Y0 + 43, Y0 + 52]) { P.rect(0, ry, K.W, 2, 0x8a8278); P.rect(0, ry, K.W, 1, 0xe8e4dc); }
  }
}
function storHall(k, n) {
  return minns('storhall' + k + n, () => {
    const W = SL.x1 - SL.x0, Hh = 76, P = A().Pix(W, Hh), hash = A().hash, tm = TEMA(k);
    // hangaren: plåtväggar i grått, blå list och ett flygplan på skylten
    const hangar = !!tm.hangar;
    const vit = hangar ? [0xe8e4dc, 0xd8d0c0, 0xb0a898, 0x8a8278] : [0xfff8ec, 0xf0e4cc, 0xd8c8ac, 0xb8a88c], ac = LIN_AC[k] || LIN_AC.buss;
    const gy0 = 10, gy1 = Hh - 4, ly0 = 26, ly1 = 54;                         // golvet och körbanan (lokala y)
    for (let y = gy0; y < gy1; y++) for (let x = 4; x < W - 4; x++) {
      const fog = (x - 4) % 8 === 0 || (y - gy0) % 8 === 0, tx = (x - 4) >> 3, ty = (y - gy0) >> 3;
      let c = hangar ? 0xb8b4ac : (tx + ty) % 2 ? 0xd8dcd4 : 0xccd4d0;
      if (fog) c = hangar ? ((x - 4) % 16 === 0 || (y - gy0) % 16 === 0 ? 0x9a968e : c) : 0xb4bcb8;
      if (!fog && hash(x, y, 4) < 0.04) c = add(c, 10, 10, 10);
      P.px(x, y, c);
    }
    // körbanan: mörkare betong med ränder, gula kantlinjer och golvbrunnar
    P.rect(0, ly0, W, ly1 - ly0, hangar ? 0x8a8680 : 0xa8aca4);
    for (let x = 0; x < W; x++) if ((x + 1) % 6 === 0) P.rect(x, ly0, 1, ly1 - ly0, 0x9a9e96);
    for (const y of [ly0 + 1, ly1 - 3]) { P.rect(0, y, W, 2, 0xf6d050); P.rect(0, y, W, 1, 0xfff0a0); }
    for (const bx of [34, 68, 102]) { P.rect(bx - 5, ly0 + 12, 10, 5, 0x443e3c); for (let i = 0; i < 5; i++) P.rect(bx - 4 + i * 2, ly0 + 13, 1, 3, 0x8a8278); }
    for (let i = 0; i < 9; i++) { const x = 6 + ((hash(i, 3, 21) * (W - 12)) | 0), y = ly0 + 4 + ((hash(3, i, 23) * 20) | 0); P.px(x, y, 0xa8e4f0); P.px(x + 1, y, 0xd8f2ff); }
    if (tm.rals) for (const ry of [35, 44]) { P.rect(0, ry, W, 2, 0x8a8278); P.rect(0, ry, W, 1, 0xe8e4dc); }
    // borstportalens skenor längs golvet
    if (tm.portal || n >= 2) for (const ry of [gy0 + 4, gy1 - 5]) { P.rect(6, ry, W - 12, 2, 0x8a8278); P.rect(6, ry, W - 12, 1, 0xd8d0c0); }
    // bakväggen: ljus överkant, vit framsida med orange list, fönster och en skylt med en buss
    P.rect(0, 0, W, 3, vit[1]); P.rect(0, 0, W, 1, vit[0]);
    P.rect(0, 3, W, gy0 - 3, vit[0]); P.rect(0, 5, W, 2, ac[1]); P.rect(0, 5, W, 1, ac[0]); P.rect(0, gy0 - 1, W, 1, vit[2]);
    if (hangar) for (let x = 1; x < W; x += 3) P.rect(x, 3, 1, gy0 - 4, vit[2]);          // korrugerad plåt
    for (const wx of [12, 30, 96, 114]) { P.rect(wx, 3, 8, 2, 0x7ccbe6); P.px(wx, 3, 0xc4ecf8); }
    P.rect(W / 2 - 14, 2, 28, 7, 0x2f80b0); P.rect(W / 2 - 14, 2, 28, 1, 0x4fb3d9);
    if (hangar) {
      P.rect(W / 2 - 9, 5, 18, 1, 0xfff8ec); P.rect(W / 2 - 2, 3, 3, 5, 0xfff8ec); P.rect(W / 2 - 8, 4, 2, 3, 0xfff8ec); P.px(W / 2 + 8, 5, 0xfff0a0);
    } else if (k === 'last') {
      // en lastbil med släp
      P.rect(W / 2 - 10, 4, 12, 3, 0xfff8ec); P.rect(W / 2 + 3, 4, 6, 3, 0xe8604c); P.rect(W / 2 + 7, 4, 2, 1, 0xc4ecf8);
      for (const hx of [-8, -4, 5]) P.px(W / 2 + hx, 7, 0x2a1c1e);
    } else if (k === 'sparv') {
      // en gul spårvagn med strömavtagare
      P.rect(W / 2 - 10, 4, 20, 3, 0xf6d050); for (let i = 0; i < 4; i++) P.rect(W / 2 - 8 + i * 5, 4, 3, 1, 0xc4ecf8);
      P.px(W / 2 - 1, 3, 0xd8d0c0); P.px(W / 2, 2, 0xd8d0c0); P.px(W / 2 + 1, 3, 0xd8d0c0);
    } else if (k === 'tag') {
      // ett grönt tåg på räls
      P.rect(W / 2 - 11, 4, 10, 3, 0x62ac5e); P.rect(W / 2, 4, 10, 3, 0x62ac5e); P.rect(W / 2 + 8, 4, 3, 2, 0xc4ecf8);
      for (let i = 0; i < 3; i++) { P.rect(W / 2 - 10 + i * 3, 4, 2, 1, 0xc4ecf8); P.rect(W / 2 + 1 + i * 3, 4, 2, 1, 0xc4ecf8); }
      P.rect(W / 2 - 12, 8, 24, 1, 0xd8d0c0);
    } else {
      P.rect(W / 2 - 9, 4, 18, 3, 0xe8604c); P.rect(W / 2 - 8, 4, 3, 1, 0xc4ecf8); P.rect(W / 2 - 4, 4, 3, 1, 0xc4ecf8); P.rect(W / 2, 4, 3, 1, 0xc4ecf8); P.rect(W / 2 + 4, 4, 4, 2, 0xc4ecf8);
      P.px(W / 2 - 6, 7, 0x2a1c1e); P.px(W / 2 + 5, 7, 0x2a1c1e);
    }
    // hangaren: en gul mittlinje för flygplanet och varningsrutor vid portarna
    if (hangar) { for (let x = 6; x < W - 6; x += 10) P.rect(x, (ly0 + ly1) / 2 - 1, 6, 2, 0xf6d050); for (const x of [6, W - 14]) for (let i = 0; i < 4; i++) P.rect(x + i * 2, gy0 + 2, 1, 6, i % 2 ? 0x2a1c1e : 0xf6d050); }
    // sidoväggarna med portar (gul-svart kant) och den låga framväggen
    for (const x of [0, W - 4]) {
      P.rect(x, 0, 4, ly0 - 4, vit[1]); P.rect(x, ly1 + 4, 4, Hh - ly1 - 4, vit[1]); P.rect(x, 0, 1, ly0 - 4, vit[0]); P.rect(x, ly1 + 4, 1, Hh - ly1 - 4, vit[0]);
      for (let y = ly0 - 4; y < ly0; y++) P.rect(x, y, 4, 1, (y >> 1) % 2 ? 0x2a1c1e : 0xf6d050);
      for (let y = ly1; y < ly1 + 4; y++) P.rect(x, y, 4, 1, (y >> 1) % 2 ? 0x2a1c1e : 0xf6d050);
    }
    P.rect(4, Hh - 4, W - 8, 2, vit[1]); P.rect(4, Hh - 4, W - 8, 1, vit[0]); P.rect(4, Hh - 2, W - 8, 2, vit[2]);
    // prylar: fat med schampo, en slangvinda och hinkar
    for (let i = 0; i < 3; i++) { const fx = 8 + i * 7; P.rect(fx, gy0 + 7, 6, 7, [0x5a90dc, 0x7cc05a, 0xe8604c][i]); P.rect(fx, gy0 + 7, 6, 1, 0xfff8ec); P.rect(fx + 1, gy0 + 6, 4, 1, 0x645e58); }
    P.rect(W - 18, gy0 + 6, 8, 8, 0x3d6cb8); P.ellips(W - 14, gy0 + 10, 3, 3, 0x5a90dc); P.px(W - 15, gy0 + 9, 0xb8d8ff);
    P.rect(W - 26, gy1 - 10, 6, 6, 0xf6d050); P.rect(W - 26, gy1 - 10, 6, 1, 0xfff0a0); P.rect(W - 25, gy1 - 11, 4, 1, 0x645e58);
    P.kontur();
    return P.canvas();
  });
}
// innan Storlinjen är köpt: en byggplats med staket, grushögar och en väg som slutar vid staketet
function storPlats() {
  return minns('storplats', () => {
    const W = SL.x1 - SL.x0, Hh = 76, P = A().Pix(W, Hh), hash = A().hash;
    for (let y = 2; y < Hh - 2; y++) for (let x = 2; x < W - 2; x++) { const rr = hash(x, y, 33); P.px(x, y, rr < 0.1 ? 0xb98450 : rr > 0.93 ? 0xe2c27e : 0xd8a868); }
    P.ellips(22, 22, 12, 6, 0xe2c27e); P.ellips(20, 20, 7, 3, 0xf2dca0);
    P.ellips(W - 26, Hh - 22, 10, 5, 0xa8a090); P.ellips(W - 28, Hh - 24, 6, 2, 0xd8d0c0);
    for (let i = 0; i < 4; i++) { P.rect(W - 60 + i * 2, 14 + i * 3, 28, 3, i % 2 ? 0xa46a3a : 0xc98e52); P.rect(W - 60 + i * 2, 14 + i * 3, 28, 1, 0xe8b878); }
    for (let x = 0; x < W; x++) for (const y of [1, Hh - 6]) { P.px(x, y + 2, 0xc98e52); P.px(x, y + 3, 0xa46a3a); if (x % 8 === 0) { P.rect(x, y, 2, 6, 0xa46a3a); P.px(x, y, 0xe8b878); } }
    for (let y = 1; y < Hh - 1; y++) for (const x of [0, W - 2]) { P.px(x, y, 0xa46a3a); if (y % 8 === 0) P.rect(x, y, 2, 2, 0xe8b878); }
    P.kontur();
    return P.canvas();
  });
}
// en roterande borste uppifrån (portalen): blå borst med ljusa strån som snurrar
function storBorste(fas) {
  return minns('storborste' + fas, () => {
    const P = A().Pix(13, 13);
    P.ellips(6, 6, 6, 6, 0x284a88); P.ellips(6, 6, 5, 5, 0x3d6cb8);
    for (let i = 0; i < 4; i++) { const v = (i / 4 + fas / 12) * Math.PI * 2; for (let rr = 2; rr < 6; rr++) P.px(Math.round(6 + Math.cos(v) * rr), Math.round(6 + Math.sin(v) * rr), 0x9cc8f4); }
    P.ellips(6, 6, 1, 1, 0xd8d0c0);
    P.kontur();
    return P.canvas();
  });
}
// personalen per linje: två skrubbar och den tredje sköljer eller putsar
const STOR_NAMN = { buss: ['Vasa', 'Bosse', 'Tindra'], last: ['Rolf', 'Gun', 'Kenta'], sparv: ['Siv', 'Tage', 'Lill'], tag: ['Gösta', 'Britt', 'Nisse'], flyg: ['Ronja', 'Leif', 'Pia'] };
const STOR_ARB = {};
function ritaStor(t, dt, lista, synlig) { for (const rr of L.linjer) if (rr.byggd) ritaLinje(rr.k, rr.y, t, dt, lista, synlig); }
function ritaLinje(lk, Y0, t, dt, lista, synlig) {
  const n = omr(lk), tm = TEMA(lk), LI = LIN[lk], ARB = STOR_ARB[lk] || (STOR_ARB[lk] = new Map());
  if (!n || !synlig(Y0, Y0 + 92)) return;
  const harPortal = tm.portal || n >= 2, harBage = tm.bage || n >= 2;
  const b = F[lk].find((x) => x.fas === 'jobb'), p = b ? b.arbete : 0;
  // ljuset vid infarten
  lista.push({ y: Y0 + 30, rita: () => ritaLjus(SL.ljusX - 9, Y0 + 16, LI.ljus(), t) });
  // fordonen
  for (const f of F[lk]) {
    if (f.x + f.l / 2 < -4 || f.x - f.l / 2 > K.W + 4) continue;
    lista.push({ y: f.y + 14, rita: () => {
      const rr = ritaBil(f, t);
      if (f.fas === 'jobb') stapel(rr.sx + Math.round(rr.w / 2) - 16, rr.sy - 5, 32, 3, f.arbete, PAL.filt1, PAL.kontur);
    } });
  }
  // borstportalen (nivå 2): åker fram och tillbaka längs fordonet medan det skummas, annars står den vid väggen
  const fram = b ? b.x + b.l / 2 - 4 : 0, bak = b ? b.x - b.l / 2 + 4 : 0;
  const portal = ARB.get('portal') || { x: SL.x0 + 12 };
  ARB.set('portal', portal);
  if (harPortal) {
    const borstar = b && p < 0.55, mal = borstar ? bak + (fram - bak) * (0.5 - 0.5 * Math.cos(t * 0.9)) : SL.x0 + 12;
    portal.x += Math.max(-40 * dt, Math.min(40 * dt, mal - portal.x));
    if (borstar && Math.random() < dt * 10) partikel('skumklick', portal.x + (Math.random() - 0.5) * 6, Y0 + (Math.random() < 0.5 ? 36 : 60));
    lista.push({ y: Y0 + 82, rita: () => {
      const [sx, sy] = tillSkarm(Math.round(portal.x), Y0 + 20);
      const fas = borstar ? Math.floor(t * 18) % 3 : 0;
      for (const by of [14, 40]) bild(storBorste(fas), sx - 6, sy + by - 6);
      rect(sx - 2, sy - 2, 5, 58, PAL.kontur); rect(sx - 1, sy - 1, 3, 56, '#d8d0c0'); rect(sx - 1, sy - 1, 1, 56, '#fff8ec');
      for (const by of [-3, 53]) { rect(sx - 4, sy + by, 9, 5, PAL.kontur); rect(sx - 3, sy + by + 1, 7, 3, '#f6a04a'); rect(sx - 3, sy + by + 1, 7, 1, '#ffc890'); }
      if (borstar) px(sx, sy + 26, PAL.gul1);
    } });
  }
  // sköljbågen (nivå 3): fast vid utgången, sprutar under sköljningen
  if (harBage) {
    const skoljer = b && p >= 0.55 && p < 0.85, ax = SL.x1 - 16;
    if (skoljer) for (let i = 0; i < 2; i++) { partikel('droppe', ax + (Math.random() - 0.5) * 4, Y0 + 36 + Math.random() * 24); if (Math.random() < 0.3) partikel('regnbage', ax, Y0 + 30); }
    lista.push({ y: Y0 + 83, rita: () => {
      const [sx, sy] = tillSkarm(ax, Y0 + 20);
      rect(sx - 2, sy - 2, 5, 58, PAL.kontur); rect(sx - 1, sy - 1, 3, 56, '#3d6cb8'); rect(sx - 1, sy - 1, 1, 56, '#7ccbe6');
      for (let y = 6; y < 52; y += 6) { px(sx - 2, sy + y, '#a8e4f0'); px(sx + 2, sy + y, '#a8e4f0'); if (skoljer && (y + Math.floor(t * 20)) % 12 < 6) { px(sx - 3, sy + y, PAL.vit); px(sx + 3, sy + y, PAL.vit); } }
    } });
  }
  // personalen: två skrubbar med långa borstar (en ovanför och en under fordonet), den tredje sköljer med lans
  // Bussdepån (köpet bussdepa): en fjärde busstvättare som skrubbar på ovansidan i otakt med den första
  const lag = lk === 'buss' && ager('bussdepa') ? [...STOR_NAMN[lk], DEPA_NAMN] : STOR_NAMN[lk];
  for (const [k, namn] of lag.entries()) {
    let a = ARB.get(k);
    if (!a) { a = { x: SL.x0 + 20 + (k % 3) * 40, y: k === 1 ? Y0 + 76 : Y0 + 32 }; ARB.set(k, a); }
    let mx, my, dir = k === 1 ? 1 : 0, spegel = false, jobbar = false, lans = false;
    if (k < 2 || k === 3) {
      my = k === 1 ? Y0 + 76 : Y0 + 32;
      if (b && p < 0.85) { jobbar = true; mx = bak + 4 + (fram - bak - 8) * (0.5 + 0.5 * Math.sin(t * (0.7 + (k % 3) * 0.25) + k * 2 + (k === 3 ? Math.PI : 0))); }
      else mx = k === 0 ? SL.x0 + 30 : k === 3 ? SL.x0 + 8 : SL.x0 + 52;
    } else {
      // utan sköljbåge sköljer hon med lans framför fordonet; med bågen (nivå 3) putsar hon blankt på slutet
      if (!harBage && b && p >= 0.5 && p < 0.88) { mx = fram + 16; my = Y0 + 52; jobbar = true; lans = true; dir = 2; spegel = true; }
      else if (harBage && b && p >= 0.84) { mx = bak + 6 + (fram - bak - 12) * (0.5 + 0.5 * Math.sin(t * 1.4)); my = Y0 + 32; jobbar = true; }
      else { mx = SL.x1 - 26; my = Y0 + 32; }
    }
    const dx = mx - a.x, dy = my - a.y, d = Math.hypot(dx, dy), gar = d > 1.5;
    if (gar) { const v = Math.min(d, 30 * dt); a.x += dx / d * v; a.y += dy / d * v; if (!jobbar || d > 6) { dir = Math.abs(dx) > Math.abs(dy) ? 2 : dy > 0 ? 0 : 1; spegel = dx < 0; } }
    const bildNr = gar ? 1 + (Math.floor(t * 8) % 2) : jobbar ? Math.floor(t * 4) % 2 : 0;
    const skrubbar = jobbar && !lans && b && k !== 2;
    if (k === 2 && jobbar && !lans && Math.random() < dt * 5) partikel('glitter', a.x + (Math.random() - 0.5) * 6, Y0 + 38);
    if (skrubbar && Math.random() < dt * 6) partikel(p < 0.55 ? 'skumklick' : 'bubbla', a.x + (Math.random() - 0.5) * 4, k !== 1 ? Y0 + 38 : Y0 + 58);
    lista.push({ y: a.y, rita: () => {
      const [sx, sy] = tillSkarm(Math.round(a.x - 8), Math.round(a.y - 26));
      skugga(sx + 8, sy + 25, 6, 2);
      // den långa borsten: skaftet från handen till fordonets kant och ett borsthuvud som gnider fram och tillbaka
      if (skrubbar && k === 1) { const hx = sx + 8 + (Math.floor(t * 6) % 2), top = tillSkarm(0, Y0 + 58)[1]; rect(hx, top + 2, 1, sy + 12 - top - 2, '#a46a3a'); rect(hx - 3, top, 7, 3, PAL.kontur); rect(hx - 2, top, 5, 2, '#f6d050'); }
      bild(figur(look(namn), dir, bildNr), sx, sy, spegel);
      if (skrubbar && k !== 1) { const hx = sx + 8 + (Math.floor(t * 6) % 2), bot = tillSkarm(0, Y0 + 38)[1]; rect(hx, sy + 16, 1, bot - sy - 16, '#a46a3a'); rect(hx - 3, bot - 1, 7, 3, PAL.kontur); rect(hx - 2, bot, 5, 2, '#f6d050'); }
      if (lans && !gar) {
        const hy = sy + 16, hx = sx - 4;
        rect(hx, hy, 6, 1, PAL.sten3); rect(hx + 4, hy + 1, 2, 2, PAL.kontur);
        const [kant] = tillSkarm(Math.round(fram + 2), 0);
        strale(hx - 1, Math.round(kant), hy, t, '#6cc4e4');
        if (Math.random() < dt * 12) partikel('droppe', fram + 2, a.y - 10 + (Math.random() - 0.5) * 6);
      }
    } });
  }
}

// ---------- rödljusen ----------
// tre lampor: rött (hallen jobbar), gult (bilen i hallen är snart klar) och grönt (kör in). Den tända lampan lyser
// ut en ljusring runt sig, och gult blinkar.
function ritaLjus(x, y, lage, t = 0) {
  const [sx, sy] = tillSkarm(x, y);
  skugga(sx + 3, sy + 17, 3, 1);
  rect(sx + 2, sy + 10, 2, 8, PAL.sten3);
  rect(sx, sy - 5, 6, 16, PAL.kontur); rect(sx + 1, sy - 4, 4, 14, '#443e3c');
  const rod = lage === 'rod', gul = lage === 'gul' && Math.floor(t * 3) % 3 !== 2, gron = lage === 'gron';
  const lampa = (ly, pa, f0, f1, av) => {
    if (pa) { g.save(); g.globalAlpha = 0.28; rect(sx - 1, ly - 1, 8, 5, f0); g.restore(); }
    rect(sx + 1, ly, 4, 3, pa ? f0 : av); if (pa) { px(sx + 1, ly, f1); px(sx + 2, ly, f1); }
  };
  lampa(sy - 3, rod, PAL.rod1, PAL.rod0, '#5a3a3a');
  lampa(sy + 1, gul, '#f6d050', '#fff0a0', '#5a5040');
  lampa(sy + 5, gron, '#62c86a', '#c8ffb0', '#3a4a3a');
}

// ---------- partiklarna ----------
const PART = [];
export function partikel(typ, x, y, n = 1) {
  for (let i = 0; i < n; i++) {
    const q = { typ, x: x + (Math.random() - 0.5) * 4, y: y + (Math.random() - 0.5) * 4, vx: (Math.random() - 0.5) * 16, vy: -8 - Math.random() * 12, t: 0, d: 0.6 + Math.random() * 0.5 };
    if (typ === 'skumklick') { q.vx = (Math.random() - 0.5) * 26; q.vy = -14 - Math.random() * 14; q.d = 0.8 + Math.random() * 0.6; }
    if (typ === 'regnbage') { q.vx = (Math.random() - 0.5) * 4; q.vy = 30 + Math.random() * 10; q.d = 0.45; q.f = ['#f6a0c0', '#7ccbe6', '#fff0a0'][(Math.random() * 3) | 0]; }
    PART.push(q);
  }
  if (PART.length > 320) PART.splice(0, PART.length - 320);
}
function ritaPartiklar(dt) {
  for (let i = PART.length - 1; i >= 0; i--) {
    const p = PART[i];
    p.t += dt; if (p.t > p.d) { PART.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; if (p.typ === 'droppe' || p.typ === 'skumklick') p.vy += (p.typ === 'droppe' ? 60 : 30) * dt;
    const [sx, sy] = tillSkarm(Math.round(p.x), Math.round(p.y));
    if (p.typ === 'bubbla') { const s = p.t < p.d * 0.6 ? 1 : 0; rect(sx - s, sy, 2 * s + 1, 1, PAL.vit); rect(sx, sy - s, 1, 2 * s + 1, PAL.vit); px(sx, sy, '#c4ecf8'); }
    else if (p.typ === 'droppe') { px(sx, sy, '#6cc4e4'); px(sx, sy - 1, '#a8e4f0'); }
    else if (p.typ === 'luft') rect(sx - 2, sy, 4, 1, 'rgba(255,248,236,0.8)');
    else if (p.typ === 'glitter') { const s = (p.t * 8 | 0) % 2 + 1; rect(sx - s, sy, s * 2 + 1, 1, PAL.gul0); rect(sx, sy - s, 1, s * 2 + 1, PAL.vit); }
    else if (p.typ === 'damm') px(sx, sy, PAL.gr3);
    else if (p.typ === 'skumklick') { const s2 = p.t < p.d * 0.5 ? 2 : 1; rect(sx - s2 + 1, sy - s2, s2 * 2 - 1, s2 * 2 + 1, PAL.vit); rect(sx - s2, sy - s2 + 1, s2 * 2 + 1, s2 * 2 - 1, PAL.vit); px(sx - s2 + 1, sy - s2 + 1, '#ffffff'); px(sx + s2 - 1, sy + s2 - 1, '#c4ecf8'); }
    else if (p.typ === 'regnbage') { rect(sx, sy, 2, 2, p.f || '#f6a0c0'); px(sx, sy, PAL.vit); }
    else if (p.typ === 'mynt') { bild(ikon('mynt'), sx - 6, sy - 6); }
  }
}

// ---------- ritningen ----------
let H = {};
export const kartHandelser = (h) => { H = h; korvHandelse((x, y) => H.korv && H.korv(x, y)); };
export function rita(t, dt, o = {}) {
  layout();
  styrKamera(dt, o.las);
  g.save(); g.beginPath(); g.rect(0, KAM.top, V.W, KAM.bot - KAM.top); g.clip();
  rect(0, KAM.top, V.W, KAM.bot - KAM.top, '#' + MARKBAS[S.plats].toString(16).padStart(6, '0'));
  const st = ritaStatisk(), [ox, oy] = tillSkarm(0, 0);
  g.drawImage(st, ox, oy);
  const synlig = (y0, y1) => y1 >= Math.round(KAM.y) - 20 && y0 <= Math.round(KAM.y) + (KAM.bot - KAM.top) + 20;
  const lista = [];
  // hallarna: gubbar, maskiner och ljus
  L.rader.forEach((r) => {
    if (!r.byggd || !synlig(r.y - 40, r.y + K.HALL_H + 20)) return;
    const bilar = [];
    for (let b = 0; b < banor(); b++) {
      const bana = F.banor[b], s = bana && bana.st.find((x) => x.typ === 'hall' && x.hall === r.id);
      const bil = s && s.bil && !s.bil.vag.length ? s.bil : null;
      bilar.push(bil);
      maskiner(r, b, bil, t, lista);
      lista.push({ y: r.y - 2, rita: () => ritaLjus(K.BANA[b] + 16, r.y - 14, ljusLage(b, r.id), t) });
    }
    gubbar(r, bilar, t, dt, lista);
    ritaGolvSkum(r, dt, lista);
    if (forman(r.id)) formannen(r, t, lista);
  });
  // bilarna
  for (const b of F.bilar) {
    if (!synlig(b.y - 30, b.y + 30)) continue;
    lista.push({ y: b.y + 14, bil: b, rita: () => {
      const r = ritaBil(b, t);
      if (b.fas === 'jobb') stapel(r.sx + 2, r.sy - 5, r.w - 4, 3, b.arbete, PAL.filt1, PAL.kontur);
      if (b.arg) { rect(r.sx + r.w / 2 - 3, r.sy - 12, 7, 9, PAL.kontur); rect(r.sx + r.w / 2 - 2, r.sy - 11, 5, 7, PAL.vit); rect(r.sx + r.w / 2, r.sy - 10, 1, 3, PAL.rod2); px(r.sx + r.w / 2, r.sy - 6, PAL.rod2); }
      else if (b.special && b.fas !== 'ut') bild(ikon('stjarna'), r.sx + r.w / 2 - 6, r.sy - 14);
      else if (b.onskan && b.fas !== 'ut') pratbubbla(r.sx + r.w / 2, r.sy - 3, b.onskOk ? 'bock' : HALLAR.find((h) => h.id === b.onskan).ikon, t);
      else if (F.ko.includes(b) && b.vantat > b.talamod * 0.6 && !b.special) bild(ikon('klocka'), r.sx + r.w / 2 - 6, r.sy - 14);
    } });
  }
  liv(t, lista, synlig);
  dekorer(t, lista, synlig);
  ritaKassa(t, lista, synlig);
  ritaVantrum(t, lista, synlig);
  ritaForare(t, lista, synlig);
  ritaLek(t, lista, synlig);
  ritaGatan(t, dt, lista, synlig);
  ritaStor(t, dt, lista, synlig);
  ritaKalk(t, dt, lista, synlig);
  ritaBat(t, dt, lista, synlig);
  lista.sort((a, b) => a.y - b.y);
  for (const d of lista) d.rita();
  ritaPartiklar(dt);
  // texterna på byggplatsen: vad hallen heter och kostar
  for (const r of L.rader) {
    if (r.byggd || !synlig(r.y, r.y + K.HALL_H)) continue;
    const h = HALLAR.find((x) => x.id === r.id), [sx, sy] = tillSkarm(K.BANA[1] - 14, r.y + 20);
    const lasT = S.dag.n < hallDag(r.id);
    rect(sx - 26, sy - 4, 66, 30, PAL.kontur); rect(sx - 25, sy - 3, 64, 28, PAL.pap1); rect(sx - 25, sy - 3, 64, 1, PAL.vit); rect(sx - 25, sy + 23, 64, 1, PAL.pap3);
    bild(ikon(h.ikon), sx - 22, sy);
    skriv(T(h.namn), sx - 8, sy + 2, { color: PAL.ink });
    bild(ikon(lasT ? 'las' : 'mynt'), sx - 22, sy + 12);
    skriv(lasT ? T(['Day {0}', 'Dag {0}'], hallDag(r.id)) : tal(hallKost(r.id)), sx - 8, sy + 14, { color: lasT ? PAL.ink2 : S.mynt >= hallKost(r.id) ? PAL.filt3 : PAL.rod2 });
  }
  ritaBygge(synlig);
  if (lerdagNu()) ritaRegn(t);
  if (saltdagNu()) ritaSno(t);
  ritaFest();
  lappar(synlig);
  ritaRusning(t);
  ritaKassaremsa(t);
  g.restore();
  zoner(o);
}
// en liten lapp i kartans fönster: pergament med färgad list (röd = flaskhals, grön = något att köpa)
function lapp(sx, sy, s, list, hoger = false) {
  const w = textW(s) + 8, x = Math.round(hoger ? sx - w : sx), y = Math.round(sy);
  rect(x, y, w, 11, PAL.kontur); rect(x + 1, y + 1, w - 2, 9, PAL.pap0); rect(x + 1, y + 1, 2, 9, list); rect(x + 1, y + 9, w - 2, 1, PAL.pap2);
  skriv(s, x + 5, y + 2, { color: PAL.ink });
  return w;
}
// en liten pil som pekar åt höger (spetsen i x), med mörk kontur
function pil(x, y, farg) {
  for (let i = 0; i < 5; i++) { rect(x - 9 + i, y - 4 + i, 1, 9 - i * 2, PAL.kontur); }
  rect(x - 13, y - 2, 5, 5, PAL.kontur);
  for (let i = 0; i < 4; i++) rect(x - 8 + i, y - 3 + i, 1, 7 - i * 2, farg);
  rect(x - 12, y - 1, 5, 3, farg);
}
// kundens önskemål: en pratbubbla med hallens ikon (eller en bock när önskan är uppfylld) ovanför bilen
function pratbubbla(cx, botten, ik, t) {
  const c = ikon(ik), w = c.width + 6, h = c.height + 5, x = Math.round(cx - w / 2), y = botten - h - 3 - (Math.floor(t * 2) % 2);
  rect(x + 1, y, w - 2, h, PAL.kontur); rect(x, y + 1, w, h - 2, PAL.kontur);
  rect(x + 1, y + 1, w - 2, h - 2, PAL.vit);
  rect(x + 3, y + h, 3, 1, PAL.kontur); rect(x + 4, y + h - 1, 1, 1, PAL.vit); px(x + 4, y + h + 1, PAL.kontur);
  bild(c, x + 3, y + 2);
}

// ---------- liv runt fabriken: gäster vid kaféet och personal på rast vid personalrummet ----------
function anga(sx, sy, t, fas) { const f = Math.floor(t * 3 + fas) % 3; px(sx + (f === 1 ? 1 : 0), sy - 2 - f, 'rgba(255,248,236,0.8)'); px(sx, sy - 5 - f, 'rgba(255,248,236,0.5)'); }
function liv(t, lista, synlig) {
  const rast = omr('rast');
  // personalrummet: någon tar en kaffe framför dörren och vinkar ibland
  if (rast && synlig(L.h0 + 74, L.h0 + 124)) {
    const x = K.W - 46 + 21, y = L.h0 + 74 + 46;
    lista.push({ y, rita: () => {
      const [sx, sy] = tillSkarm(x, y - 26), vinka = Math.floor(t / 2.5) % 5 === 0;
      skugga(sx + 8, sy + 25, 5, 2);
      bild(figur(utseende(77 + S.plats, 'personal'), 0, vinka ? Math.floor(t * 6) % 2 + 1 : 0), sx, sy);
      rect(sx + 11, sy + 15, 3, 3, PAL.vit); anga(sx + 12, sy + 14, t, 0);
    } });
  }
}

// ---------- dekorationerna från Bilbokens guldsidor (rapporten s5): på gräsmattan till höger om infarten ----------
const DEKOR_PLATS = { pokal: [152, 66], blommor: [124, 124], flagga: [184, 62], fontan: [150, 96], staty: [126, 78], guldbil: [176, 128] };
let DEKOR_NY = null;
export function visaDekor(dk) { DEKOR_NY = { dk, t0: performance.now() / 1000 }; KAM.mal = 0; }
function blommor() {
  return minns('dek_blommor', () => {
    const P = A().Pix(28, 12);
    P.skugga(14, 10, 13, 1, 0.25);
    P.rect(1, 4, 26, 6, 0x96643c); P.rect(1, 4, 26, 1, 0xb98450); P.rect(1, 9, 26, 1, 0x74482c);
    const f = [0xe8604c, 0xf6d050, 0xfff8ec, 0xf2a090, 0xb884d8];
    for (let i = 0; i < 8; i++) { const x = 3 + i * 3, y = 2 + (i % 2); P.rect(x, y + 1, 1, 3, 0x4f9a44); P.rect(x - 1, y, 3, 1, f[i % 5]); P.px(x, y - 1, f[i % 5]); P.px(x, y, 0xfff0a0); }
    P.kontur();
    return P.canvas();
  });
}
function flaggStang() {
  return minns('dek_flagga', () => {
    const P = A().Pix(6, 36);
    P.skugga(3, 34, 3, 1, 0.3);
    P.rect(2, 2, 2, 31, 0xb0a898); P.rect(2, 2, 1, 31, 0xe8e4dc); P.rect(1, 0, 4, 3, 0xf6d050); P.px(2, 0, 0xfff0a0);
    P.rect(0, 32, 6, 2, 0x8a8278);
    P.kontur();
    return P.canvas();
  });
}
function flagga(fas) {
  // röd flagga med en gul bil, som fladdrar i två lägen
  return minns('dek_flaggtyg' + fas, () => {
    const P = A().Pix(16, 11);
    for (let x = 0; x < 14; x++) { const dy = fas ? (x % 6 < 3 ? 0 : 1) : (x % 6 < 3 ? 1 : 0), m = x > 0 ? dy : 0; P.rect(x, 1 + m, 1, 8, x % 6 < 3 ? 0xe8604c : 0xc23e3a); P.px(x, 1 + m, 0xff9a84); }
    P.rect(4, 4, 6, 2, 0xf6d050); P.rect(5, 3, 3, 1, 0xf6d050); P.px(5, 6, 0x443e3c); P.px(9, 6, 0x443e3c);
    P.kontur();
    return P.canvas();
  });
}
function fontanBas() {
  return minns('dek_fontan', () => {
    const P = A().Pix(30, 20);
    P.skugga(15, 17, 14, 2, 0.3);
    P.ellips(15, 12, 13, 5, 0x8a8278); P.ellips(15, 11, 12, 4, 0xd8d0c0); P.ellips(15, 11, 10, 3, 0x3e9ad0); P.ellips(14, 10, 6, 1, 0x7ccbe6);
    P.rect(14, 3, 3, 8, 0xd8d0c0); P.rect(14, 3, 1, 8, 0xfff8ec); P.rect(12, 2, 7, 2, 0xb0a898);
    P.kontur();
    return P.canvas();
  });
}
function staty() {
  // en tvättare i sten med svamp, på en sockel: figuren ritas om i stenens toner efter ljusheten
  return minns('dek_staty', () => {
    const fig = figur(look('Majken'), 0, 0), w = fig.width, h = fig.height;
    const P = A().Pix(w + 6, h + 10);
    P.skugga((w + 6) / 2, h + 8, 9, 1, 0.3);
    P.rect(1, h + 2, w + 4, 6, 0xb0a898); P.rect(1, h + 2, w + 4, 1, 0xe8e4dc); P.rect(1, h + 7, w + 4, 1, 0x8a8278); P.rect(4, h + 4, w - 2, 2, 0xf6d050);
    const g2 = fig.getContext('2d'), d = g2.getImageData(0, 0, w, h).data, STEN = [0x5e5658, 0x8a8278, 0xb0a898, 0xd8d0c0, 0xf0ece4];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4; if (d[i + 3] < 128) continue;
      const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
      P.px(x + 3, y + 2, STEN[Math.min(4, Math.floor(l * 5))]);
    }
    P.kontur();
    return P.canvas();
  });
}
function guldbil() {
  return minns('dek_guldbil', () => {
    const c = bil(11, 30, 'guld').c, P = A().Pix(c.width + 4, c.height + 8);
    P.skugga((c.width + 4) / 2, c.height + 6, 16, 1, 0.3);
    P.rect(1, c.height, c.width + 2, 6, 0x7c4a2a); P.rect(1, c.height, c.width + 2, 1, 0xa46a3a); P.rect(4, c.height + 2, c.width - 4, 2, 0xf6d050);
    P.kontur();
    const cv = P.canvas(), x = cv.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 2, 1);
    return cv;
  });
}
// veckopottens Guldborste-pokal: en guldbägare med en rullborste, på en sockel med antalet vinster
function pokal() {
  return minns('dek_pokal', () => {
    const P = A().Pix(16, 26);
    P.skugga(8, 24, 7, 1, 0.3);
    P.rect(2, 19, 12, 5, 0x7c4a2a); P.rect(2, 19, 12, 1, 0xa46a3a); P.rect(4, 21, 8, 1, 0xf6d050);
    P.rect(6, 15, 4, 4, 0xd8a030); P.rect(5, 17, 6, 2, 0xf6d050);
    P.rect(3, 8, 10, 7, 0xf6d050); P.rect(4, 14, 8, 1, 0xd8a030); P.rect(3, 8, 2, 6, 0xfff0a0); P.rect(11, 9, 2, 5, 0xd8a030);
    P.rect(1, 9, 2, 4, 0xd8a030); P.rect(13, 9, 2, 4, 0xd8a030); P.px(1, 9, 0xf6d050); P.px(14, 9, 0xf6d050);
    // borsten som sticker upp ur bägaren: skaft och röda borst
    P.rect(9, 2, 2, 7, 0xa46a3a); P.rect(6, 0, 8, 3, 0xe8604c); P.rect(6, 0, 8, 1, 0xff9a84); P.px(7, 3, 0xc23e3a); P.px(12, 3, 0xc23e3a);
    P.kontur();
    return P.canvas();
  });
}
function dekorer(t, lista, synlig) {
  for (const dk of Object.keys(DEKOR_PLATS)) {
    if (dk === 'pokal' ? !(S.pokaler && S.pokaler.length) : !S.dekor || !S.dekor[dk]) continue;
    const [x, y] = DEKOR_PLATS[dk];
    if (!synlig(y - 40, y + 10)) continue;
    lista.push({ y, rita: () => {
      let c;
      if (dk === 'pokal') c = pokal();
      else if (dk === 'blommor') c = blommor();
      else if (dk === 'flagga') c = flaggStang();
      else if (dk === 'fontan') c = fontanBas();
      else if (dk === 'staty') c = staty();
      else c = guldbil();
      const [sx, sy] = tillSkarm(Math.round(x - c.width / 2), y - c.height);
      bild(c, sx, sy);
      if (dk === 'flagga') bild(flagga(Math.floor(t * 3) % 2), sx + 4, sy + 1);
      if (dk === 'pokal' && S.pokaler.length > 1) { const s2 = '×' + S.pokaler.length; rect(sx + 16, sy + 17, textW(s2) + 4, 9, PAL.kontur); rect(sx + 17, sy + 18, textW(s2) + 2, 7, PAL.pap0); skriv(s2, sx + 18, sy + 19, { color: PAL.ink }); }
      if (dk === 'pokal' && (t * 0.7) % 1 < 0.25) { const gx = sx + 5 + Math.round(((t * 0.7) % 1) / 0.25 * 6), gy = sy + 10; rect(gx - 1, gy, 3, 1, PAL.vit); rect(gx, gy - 1, 1, 3, PAL.vit); }
      if (dk === 'fontan') {
        // vattnet: droppar i en båge åt båda håll från pipen
        for (let i = 0; i < 8; i++) {
          const a = (t * 1.2 + i / 8) % 1, sida = i % 2 ? 1 : -1, dx = Math.round(sida * a * 9), dy = Math.round(-6 * a * 4 * (1 - a) * 1.2);
          px(sx + 15 + dx, sy + 3 + dy + Math.round(a * 6), a < 0.5 ? PAL.vit : PAL.bla1);
        }
      }
      if (dk === 'guldbil' && (t * 0.8) % 1 < 0.3) { const a = ((t * 0.8) % 1) / 0.3, gx = sx + 4 + Math.round(a * (c.width - 8)), gy = sy + 4; rect(gx - 1, gy, 3, 1, PAL.vit); rect(gx, gy - 1, 1, 3, PAL.vit); }
      // nyss vunnen: glitter runt dekorationen i tre sekunder
      if (DEKOR_NY && DEKOR_NY.dk === dk) {
        const tt = performance.now() / 1000 - DEKOR_NY.t0;
        if (tt > 3) DEKOR_NY = null;
        else for (let i = 0; i < 6; i++) { const a = (tt * 1.5 + i / 6) % 1, gx = sx + Math.round(c.width / 2 + Math.cos(i + tt * 2) * (c.width / 2 + 4)), gy = sy + Math.round(c.height / 2 + Math.sin(i * 1.7 + tt * 2) * (c.height / 2 + 2)); if (a < 0.6) { rect(gx - 1, gy, 3, 1, PAL.gul0); rect(gx, gy - 1, 1, 3, PAL.gul0); } }
      }
    } });
  }
}

// ---------- lerdagen: grå himmel och snedregn över fabriken ----------
// droppen är 1 × 3 bildpunkter i två blå toner och faller snett åt vänster; där den landar blir det ett litet plask
function ritaRegn(t) {
  const hash = A().hash, h = KAM.bot - KAM.top;
  g.save(); g.globalAlpha = 0.14; rect(0, KAM.top, V.W, h, PAL.kontur); g.restore();
  for (let i = 0; i < 70; i++) {
    const fart = 140 + hash(i, 4, 31) * 60, fas = hash(i, 5, 31), tt = ((t * fart / h) + fas) % 1;
    const y = Math.round(KAM.top + tt * h), x = Math.round(((hash(i, 6, 31) * V.W) - tt * h * 0.25 + V.W) % V.W);
    const f = i % 3 ? PAL.bla1 : PAL.vit;
    rect(x, y, 1, 3, f); px(x + 1, y - 1, f);
    if (tt > 0.94) { px(x - 1, y + 3, PAL.bla1); px(x + 2, y + 3, PAL.bla1); }
  }
}
// ---------- saltdagen: snöflingor som singlar ner och vajar (rapporten ns3) ----------
function ritaSno(t) {
  const hash = A().hash, h = KAM.bot - KAM.top;
  g.save(); g.globalAlpha = 0.08; rect(0, KAM.top, V.W, h, PAL.vit); g.restore();
  for (let i = 0; i < 60; i++) {
    const fart = 14 + hash(i, 4, 33) * 16, tt = ((t * fart / h) + hash(i, 5, 33)) % 1;
    const y = Math.round(KAM.top + tt * h), x = Math.round((hash(i, 6, 33) * V.W + Math.sin(t * 1.3 + i) * 4 + V.W) % V.W);
    if (i % 4 === 0) { rect(x, y, 2, 2, PAL.vit); px(x + 1, y + 1, PAL.pap2); } else px(x, y, i % 3 ? PAL.vit : PAL.pap1);
  }
}
// ---------- dagen klar: konfetti regnar över fabriken i 1,8 s innan arket kommer ----------
const FEST_S = 1.8, FEST_F = ['rod1', 'gul0', 'bla1', 'filt1', 'ora1', 'vit'];
let FEST = null;
export function fest() { FEST = performance.now() / 1000; }
function ritaFest() {
  if (FEST == null) return;
  const t = performance.now() / 1000 - FEST;
  if (t > FEST_S) { FEST = null; return; }
  const hash = A().hash;
  for (let i = 0; i < 90; i++) {
    const start = hash(i, 1, 21) * 0.5, tt = t - start;
    if (tt < 0) continue;
    const x = Math.round(hash(i, 2, 21) * V.W + Math.sin(tt * 5 + i) * 4), y = Math.round(KAM.top - 4 + tt * (50 + hash(i, 3, 21) * 50));
    if (y > KAM.bot) continue;
    const f = PAL[FEST_F[i % FEST_F.length]] || PAL.gul0, vand = Math.floor(tt * 8 + i) % 2;
    // en lapp på 4 × 2 som vänder sig: platt eller på kant, med en mörkare kant nertill
    if (vand) { rect(x, y, 4, 2, f); rect(x, y + 2, 4, 1, PAL.kontur); } else { rect(x + 1, y, 2, 4, f); rect(x + 1, y + 4, 2, 1, PAL.kontur); }
  }

}

// ---------- bygget av en hall: väggarna växer upp ur gruset bakom en byggställning, med damm och till sist glitter ----------
const BYGG_S = 2.2;
let BYGGE = null;
export function byggStart(id) { BYGGE = { id, t0: performance.now() / 1000, klar: false }; }
function ritaBygge(synlig) {
  if (!BYGGE) return;
  const p = (performance.now() / 1000 - BYGGE.t0) / BYGG_S, r = L.rader.find((x) => x.id === BYGGE.id);
  if (!r || p >= 1) { if (r && !BYGGE.klar) partikel('glitter', (HX0 + HX1) / 2, r.y + K.HALL_H / 2, 14); BYGGE = null; return; }
  if (!synlig(r.y, r.y + K.HALL_H)) return;
  const e = 1 - (1 - p) * (1 - p), tak = Math.round(K.HALL_H * (1 - e)), w = HX1 - HX0, [sx, sy] = tillSkarm(HX0, r.y);
  // det som inte är byggt än är fortfarande byggplatsen
  if (tak > 0) g.drawImage(byggplats(r.id), 0, 0, w, tak, sx, sy, w, tak);
  // byggställningen vid kanten: en planka och stolpar uppåt
  const ky = sy + tak;
  if (tak > 2) {
    for (let x = 6; x < w - 2; x += 20) { rect(sx + x, Math.max(sy, ky - 16), 2, Math.min(16, tak), PAL.tra2); rect(sx + x, Math.max(sy, ky - 16), 1, Math.min(16, tak), PAL.tra1); }
    rect(sx + 2, ky - 3, w - 4, 3, PAL.tra1); rect(sx + 2, ky - 3, w - 4, 1, PAL.tra0); rect(sx + 2, ky, w - 4, 1, PAL.tra3);
  }
  if (Math.random() < 0.6) partikel('damm', HX0 + 6 + Math.random() * (w - 12), r.y + tak, 2);
}

// flaskhalsen och köpen syns på hallarna, tomterna säger vad de är och kostar
function lappar(synlig) {
  const fl = S.tvattade > 0 && omr('kalk') ? flaskhals() : null, bast = bastaKop();
  for (const r of L.rader) {
    if (!r.byggd || !synlig(r.y, r.y + K.HALL_H)) continue;
    let [sx, sy] = tillSkarm(HX1 - 3, r.y + VAGG + 2);
    if (r.id === fl) { lapp(sx, sy, T(['Bottleneck · {0} s', 'Flaskhals · {0} s'], (Math.round(hallSek(r.id) * 10) / 10).toFixed(1)), PAL.rod2, true); sy += 13; }
    // Kalkyleraren nivå 2 (rapporten ns2): det bästa köpet får lappen och en studsande pil, även när mynten inte räcker än
    if (bast && r.id === bast.id) {
      const s = bast.typ === 'folk' ? T(['Hire · {0}', 'Anställ · {0}'], tal(bast.kost)) : T(['Machine · {0}', 'Maskin · {0}'], tal(bast.kost));
      const w = lapp(sx, sy, s, S.mynt >= bast.kost ? PAL.filt2 : PAL.gr4, true), studs = Math.floor(performance.now() / 160) % 4 < 2 ? 0 : 2;
      pil(sx - w - 4 - studs, sy + 5, PAL.gul1);
      continue;
    }
    const fk = folkKost(r.id), mk = maskinKost(r.id);
    const kop = [fk != null && S.mynt >= fk ? [fk, T(['Hire · {0}', 'Anställ · {0}'], tal(fk))] : null, mk != null && S.mynt >= mk ? [mk, T(['Machine · {0}', 'Maskin · {0}'], tal(mk))] : null].filter(Boolean).sort((a, b) => a[0] - b[0])[0];
    // med kalkylerare pekar de gröna lapparna bara på flaskhalsen, där ett köp faktiskt ger fart
    if (kop && (!fl || r.id === fl)) lapp(sx, sy, kop[1], PAL.filt2, true);
  }
  for (const [k, [x, y, bw]] of Object.entries(OMR_PLATS())) {
    if (omr(k) || !synlig(y, y + 44)) continue;
    const c = omrKost(k), [sx, sy] = tillSkarm(x, y), mx = sx + Math.round(bw / 2);
    // lappen hålls inom skärmen (rapporten nu2: vid 430 kapades Korvkiosk, Kalkylerare, Skylt och Rast vid kanten)
    const s = T(OMR[k].kort), w = Math.max(textW(s), textW(tal(c)) + 15) + 6, lx = Math.max(2, Math.min(V.W - w - 2, Math.round(mx - w / 2)));
    rect(lx, sy + 8, w, 22, PAL.kontur); rect(lx + 1, sy + 9, w - 2, 20, PAL.pap0); rect(lx + 1, sy + 27, w - 2, 1, PAL.pap2);
    skriv(s, lx + Math.round(w / 2), sy + 10, { align: 'c', color: PAL.ink });
    bild(ikon('mynt'), lx + 2, sy + 18);
    skriv(tal(c), lx + w - 3, sy + 20, { align: 'r', color: S.mynt >= c ? PAL.filt3 : PAL.ink2 });
  }
}
// kassaremsan: när kassan är utanför bild syns vad senaste bilen betalade, och ett tryck åker dit
const KASSA = { summa: 0, stj: 0, t: -9 };
export function kassaBetalt(summa, stj) { KASSA.summa = summa; KASSA.stj = stj; KASSA.t = performance.now() / 1000; }
export function kassaSyns() { const [, sy] = tillSkarm(0, L.disk); return sy > KAM.top + 6 && sy < KAM.bot - 6; }
function ritaKassaremsa(t) {
  if (!S.tvattade || kassaSyns()) { remsa.id = null; return; }
  const [, ky] = tillSkarm(0, L.disk), ner = ky >= KAM.bot - 6, h = 13, y = ner ? KAM.bot - h : KAM.top;
  const nu = performance.now() / 1000, blink = nu - KASSA.t < 0.7;
  const s = KASSA.summa ? `${T(['Cash desk', 'Kassan'])} · +${tal(KASSA.summa)}` : T(['Cash desk', 'Kassan']);
  // rusningen är redo: en orange del i samma remsa (rapporten nu4), med en egen tryckyta som startar rusningen
  const rus = rusningOppen() && rusningOm() <= 0 && rusningKvar() <= 0 ? T(['Rush ready!', 'Rusning redo!']) : '', rw = rus ? textW(rus) + 8 : 0;
  const w = textW(s) + 22 + (KASSA.stj ? 20 : 0), x = Math.round((V.W - w - rw) / 2);
  if (rus) { const rx = x + w - 1, puls = Math.floor(t * 3) % 2; rect(rx, y, rw + 1, h, PAL.kontur); rect(rx + 1, ner ? y + 1 : y, rw - 1, h - 1, puls ? PAL.ora2 : PAL.ora1); skriv(rus, rx + 4, y + 3, { color: PAL.vit }); }
  rect(x, y, w, h, PAL.kontur); rect(x + 1, ner ? y + 1 : y, w - 2, h - 1, blink ? PAL.gul0 : PAL.pap0);
  // pilen ner (eller upp)
  for (let i = 0; i < 4; i++) rect(x + 5 + i, y + (ner ? 4 + i : 8 - i), 7 - i * 2, 1, PAL.tra3);
  skriv(s, x + 15, y + 3, { color: PAL.ink });
  if (KASSA.stj) { bild(ikon('stjarna'), x + w - 21, y); skriv(String(KASSA.stj), x + w - 7, y + 3, { color: PAL.ink }); }
  remsa.id = 'kassa_remsa'; remsa.x = x; remsa.y = y; remsa.w = w; remsa.h = h; remsa.rw = rw;
}
const remsa = { id: null };
export function kassaremsaPunkt() { return remsa.id ? [remsa.x + remsa.w / 2, remsa.y + 6] : null; }
// tryckytorna på kartan (inom fönstret): bilen i en hall = hjälp till, resten av hallen = hallens ruta
function zoner(o) {
  const inne = (y, h) => y + h > KAM.top && y < KAM.bot;
  const klipp = (id, x, y, w, h, f) => { const y0 = Math.max(KAM.top, y), y1 = Math.min(KAM.bot, y + h); if (y1 - y0 > 4) zon(id, x, y0, w, y1 - y0, f, { nyp: 1 }); };
  for (const [k, [x, y, bw, bh]] of Object.entries(OMR_PLATS())) { const [sx, sy] = tillSkarm(x, y); if (inne(sy, bh)) klipp('omr_' + k, sx, sy, bw, bh, () => H.omrade && H.omrade(k)); }
  for (const r of L.rader) {
    const [sx, sy] = tillSkarm(HX0, r.y);
    if (!inne(sy, K.HALL_H)) continue;
    if (!r.byggd) { klipp('bygg_' + r.id, sx, sy, HX1 - HX0, K.HALL_H, () => H.hall && H.hall(r.id)); continue; }
    klipp('hall_' + r.id, sx, sy, HX1 - HX0, K.HALL_H, () => H.hall && H.hall(r.id));
    for (let b = 0; b < banor(); b++) {
      const bana = F.banor[b], s = bana && bana.st.find((x) => x.typ === 'hall' && x.hall === r.id);
      const bil = s && s.bil && s.bil.fas === 'jobb' ? s.bil : null;
      if (!bil) continue;
      const sp = bilOvan(bil.modell, 'ner'), [bx, by] = tillSkarm(K.BANA[b] - 15, bil.y - sp.h / 2 - 4);
      klipp(`hjalp_${r.id}_${b}`, bx, by, 30, sp.h + 8, () => { if (hjalp(bil)) { H.hjalp && H.hjalp(bil, r.id); for (let i = 0; i < 4; i++) partikel(PARTIKEL[r.id] || 'bubbla', K.BANA[b] - 8 + Math.random() * 16, bil.y - 6 + Math.random() * 12); } });
    }
  }
  // Storlinjen: ett tryck på fordonet som tvättas hjälper till
  const bb = S.plats === 2 && F.bat.find((x) => x.fas === 'jobb');
  if (bb) { const [bx, by] = tillSkarm(bb.x - bb.l / 2, bb.y - 12); if (inne(by, 24)) klipp('hjalp_bat', bx, by, bb.l, 24, () => { if (BAT.hjalp(bb)) { H.hjalp && H.hjalp(bb, 'skolj'); for (let i = 0; i < 4; i++) partikel('bubbla', bb.x + (Math.random() - 0.5) * bb.l * 0.8, bb.y + (Math.random() - 0.5) * 10); } }); }
  for (const rr of L.linjer) {
    const sb = rr.byggd && F[rr.k].find((x) => x.fas === 'jobb');
    if (sb) { const [bx, by] = tillSkarm(sb.x - sb.l / 2, sb.y - 16); if (inne(by, 32)) klipp('hjalp_' + rr.k, bx, by, sb.l, 32, () => { if (LIN[rr.k].hjalp(sb)) { H.hjalp && H.hjalp(sb, 'stor'); for (let i = 0; i < 4; i++) partikel('skumklick', sb.x + (Math.random() - 0.5) * sb.l * 0.8, sb.y + (Math.random() - 0.5) * 16); } }); }
  }
  if (remsa.id) {
    zon('kassa_remsa', remsa.x - 4, remsa.y - 2, remsa.w + 4, remsa.h + 4, () => visaRad(L.disk), { nyp: 1 });
    if (remsa.rw) zon('rusning_remsa', remsa.x + remsa.w, remsa.y - 2, remsa.rw + 4, remsa.h + 4, () => H.rusning && H.rusning(), { nyp: 1 });
  }
  // kassans kiosk: ett tryck startar rusningen (aldrig under remsan, så att tryckytorna inte ligger på varandra)
  if (rusningOppen()) {
    const [kx, ky] = tillSkarm(KIOSK.x - 2, L.disk - 34);
    let y0 = ky, y1 = ky + 62;
    if (remsa.id) { if (remsa.y <= KAM.top + 1) y0 = Math.max(y0, remsa.y + remsa.h + 3); else y1 = Math.min(y1, remsa.y - 3); }
    if (inne(y0, y1 - y0) && y1 - y0 > 4) klipp('rusning', kx, y0, KIOSK.w + 4, y1 - y0, () => H.rusning && H.rusning());
  }
}
// ---------- rusningen (rapporten s8): en skylt över kassan och en röd banderoll överst medan den pågår ----------
function ritaRusning(t) {
  if (!rusningOppen()) return;
  // skylten står på en stång ovanför kioskens markis (rapporten na2: förut satt den på kassörens huvud)
  const kvar = rusningKvar(), om = rusningOm(), [kx, ky] = tillSkarm(KIOSK.x + KIOSK.w / 2, L.disk - 44);
  let s, farg;
  if (kvar > 0) { s = `${Math.floor(kvar / 60)}:${String(Math.ceil(kvar) % 60).padStart(2, '0')}`; farg = PAL.rod2; }
  else if (om <= 0) { s = T(['Rush!', 'Rusning!']); farg = PAL.ora2; }
  else { s = T(['{0} min', '{0} min'], Math.ceil(om / 60)); farg = PAL.gr4; }
  const w = textW(s) + 8, hopp = om <= 0 && kvar <= 0 ? Math.round(Math.abs(Math.sin(t * 4)) * -2) : 0, x = Math.round(kx - w / 2), y = ky - 4 + hopp;
  // en gång: när remsan redan säger «Rusning redo!» ritas inte skylten
  const iRemsan = remsa.id && remsa.rw;
  if (!iRemsan) {
  rect(x, y, w, 11, PAL.kontur); rect(x + 1, y + 1, w - 2, 9, farg); rect(x + 1, y + 1, w - 2, 1, kvar > 0 ? PAL.rod1 : om <= 0 ? PAL.ora1 : PAL.gr3);
  skriv(s, x + 4, y + 2, { color: PAL.vit });
  rect(kx, y + 11, 1, 10 - hopp, PAL.kontur); rect(kx + 1, y + 11, 1, 10 - hopp, PAL.sten3);
  }
  // banderollen överst: syns var kameran än är
  if (kvar > 0) {
    const b = T(['RUSH HOUR · double customers · {0} s', 'RUSNING · dubbla kunder · {0} s'], Math.ceil(kvar)), bw = textW(b) + 12, bx = Math.round(V.W / 2 - bw / 2), by = KAM.top + 3;
    rect(bx, by, bw, 13, PAL.kontur); rect(bx + 1, by + 1, bw - 2, 11, Math.floor(t * 3) % 2 ? PAL.rod2 : PAL.rod1); rect(bx + 1, by + 1, bw - 2, 1, PAL.rod0 || PAL.rod1);
    skriv(b, bx + 6, by + 3, { color: PAL.vit });
  }
}
