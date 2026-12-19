// Car Wash Tycoon – scenen: platsens bakgrund (Landsvägen, Centrum, Hamnen, Rallybanan, Lyxgatan), tvättboxen i
// tegel och trä med randig markis, gatorna med personal och vägen med kön. Allt ritat i kod i Drömgården-stilen,
// en bildpunkt överallt; det som inte rör sig ritas en gång till en egen bild (cache) per plats och skärmbredd.
import { g, V, PAL, rect, px, bild, skriv, textW, zon, knapp, stapel, skugga } from './skarm.js';
import { bil, langdLiten } from './bilar.js';
import { figur, FOLK, utseende } from './figurer.js';
import { PLATSER, GATOR } from './data.js';
import { S, ager, gatorTotalt, gataKost, gataDag } from './lager.js';
import { GA, talamodKvar } from './garage.js';
import { T, tal } from './sprak.js';
import * as GR from './grafik.js';

export const L = { sy: 0, w: 0, h: 0, bay: null, verktyg: 0, gator: 0, vag: 0, band: 30 };
const cache = new Map();
const duk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; return [c, x]; };

export function layout(sy, w, h) {
  const VAG = 40, GATA = 50, VERK = 24;
  // boxen får högst 150 bildpunkter; resten blir platsens bakgrund ovanför (himmel, hus, hamn …)
  const fri = h - VAG - GATA - VERK, band = Math.max(22, fri - 150), bayH = fri;
  L.sy = sy; L.w = w; L.h = h; L.band = band;
  const bx = 12, bw = w - 24, iy = sy + band + 14;
  L.bay = { x: bx, y: iy, w: bw, h: sy + bayH - iy, golv: sy + bayH - 6 };
  L.verktyg = sy + bayH;
  L.gator = L.verktyg + VERK;
  L.vag = L.gator + GATA;
}

// ---------- bakgrunden ----------
const HIMMEL = [['#bfe6f6', '#a8dcf4'], ['#c8e8f8', '#a8d4f0'], ['#c0dcf0', '#98c4e8'], ['#f8e0b0', '#f2c890'], ['#ffd8b8', '#f6b8a0']];
function bakgrund(plats, w, h) {
  const k = `bg${plats}_${w}_${h}`;
  if (cache.has(k)) return cache.get(k);
  const [c, x] = duk(w, h), P = window.ARK.Pix(w, h), A = window.ARK;
  const HX = (s) => parseInt(s.slice(1), 16);
  const [h0, h1] = HIMMEL[PLATSER[plats].himmel].map(HX);
  P.rect(0, 0, w, h, h1); P.rect(0, 0, w, Math.floor(h / 3), h0);
  // moln
  for (let i = 0; i < 3; i++) { const mx = (i * 83 + plats * 31) % w, my = 3 + (i % 2) * 5; P.ellips(mx, my + 2, 7, 2, 0xfff8ec); P.ellips(mx + 5, my, 5, 3, 0xfff8ec); }
  const mark = h - 16;
  // solen
  P.ellips(w - 22, 9, 5, 5, 0xfff0a0); P.ellips(w - 22, 9, 4, 4, 0xfff8ec);
  if (plats === 0) {         // Landsvägen: kullar, åkrar, staket och ett träd
    for (let xx = 0; xx < w; xx++) { const ky = Math.round(mark - 8 - Math.sin(xx / 23) * 4 - Math.sin(xx / 9 + 1) * 1.5); P.rect(xx, ky, 1, mark - ky, A.PAL.gras[2]); P.px(xx, ky, A.PAL.gras[1]); }
    for (let xx = 0; xx < w; xx += 2) P.rect(xx, mark - 3, 1, 3, xx % 8 < 4 ? A.PAL.gras[3] : 0xd8a868);
    for (let xx = 4; xx < w; xx += 12) { P.rect(xx, mark - 6, 1, 6, A.PAL.tra[3]); } P.rect(0, mark - 4, w, 1, A.PAL.tra[2]);
    const tx = w - 30; P.rect(tx, mark - 12, 2, 12, A.PAL.tra[3]); P.ellips(tx + 1, mark - 16, 7, 6, A.PAL.gras[3]); P.ellips(tx - 1, mark - 18, 5, 4, A.PAL.gras[1]);
  } else if (plats === 1) {  // Centrum: hus i rad med tegeltak och fönster
    const F = [A.PAL.tak[1], 0xf2dca0, 0x8cb0c0, 0xe2c27e, A.PAL.rod[1], 0xb0a898];
    let xx = -4, i = 0;
    while (xx < w) { const hw = 26 + (i * 7) % 10, hh = 14 + (i * 5) % 8, f = F[i % F.length]; P.rect(xx, mark - hh, hw, hh, f); P.rect(xx, mark - hh, hw, 1, A.mix(f, 0xffffff, 0.3)); P.rect(xx - 1, mark - hh - 3, hw + 2, 3, A.PAL.tak[3]); for (let fx = xx + 3; fx < xx + hw - 4; fx += 7) { P.rect(fx, mark - hh + 4, 3, 4, 0xa8e4f0); P.px(fx, mark - hh + 4, 0xfff8ec); } xx += hw + 2; i++; }
  } else if (plats === 2) {  // Hamnen: hav, kran och containrar
    P.rect(0, mark - 9, w, 9, A.PAL.vatten[2]); for (let xx = 0; xx < w; xx += 5) P.px(xx + (xx % 3), mark - 7, A.PAL.vatten[0]);
    const kx = 30; P.rect(kx, mark - 26, 2, 26, 0xd8a030); P.rect(kx - 6, mark - 26, 36, 2, 0xf6d050); P.linje(kx + 2, mark - 24, kx + 14, mark - 26, 0xd8a030); P.rect(kx + 24, mark - 24, 1, 8, 0x443e3c);
    const CF = [A.PAL.rod[2], A.PAL.bla[2], 0x4f9a44, 0xd07428];
    for (let i = 0; i < 4; i++) { const cx = w - 70 + i * 16, cy = mark - 8 - (i % 2) * 7; P.rect(cx, cy, 15, 7, CF[i]); P.rect(cx, cy, 15, 1, A.mix(CF[i], 0xffffff, 0.35)); for (let j = 2; j < 15; j += 3) P.rect(cx + j, cy + 1, 1, 6, A.mix(CF[i], 0, 0.25)); }
  } else if (plats === 3) {  // Rallybanan: läktare, flaggor och däckstaplar
    P.rect(0, mark - 14, w, 14, A.PAL.sten[2]); for (let r = 0; r < 3; r++) P.rect(0, mark - 14 + r * 5, w, 1, A.PAL.sten[1]);
    for (let xx = 2; xx < w; xx += 5) P.px(xx, mark - 11 + (xx % 3) * 4, [0xe8604c, 0xf6d050, 0x5a90dc, 0xfff8ec][xx % 4]);
    for (let xx = 8; xx < w; xx += 40) { P.rect(xx, mark - 24, 1, 10, 0x443e3c); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) P.px(xx + 1 + i, mark - 24 + j, (i + j) % 2 ? 0x2a1c1e : 0xfff8ec); }
  } else {                   // Lyxgatan: villor och palmer i solnedgång
    P.rect(0, mark - 4, w, 4, A.PAL.gras[2]);
    for (let i = 0; i < 3; i++) { const vx = 10 + i * 70, vh = 16; P.rect(vx, mark - vh, 44, vh, 0xfff8ec); P.rect(vx, mark - vh, 44, 1, 0xffffff); P.rect(vx - 2, mark - vh - 2, 48, 2, 0xd8c8ac); for (let fx = vx + 4; fx < vx + 40; fx += 9) P.rect(fx, mark - vh + 4, 5, 6, 0x78b8e0); }
    for (let i = 0; i < 4; i++) { const px2 = 44 + i * 52; P.rect(px2, mark - 22, 2, 22, A.PAL.tra[2]); for (const [dx, dy] of [[-6, 1], [6, 1], [-4, -2], [4, -2], [0, -3]]) P.linje(px2 + 1, mark - 22, px2 + 1 + dx, mark - 22 + dy + 3, A.PAL.gras[3]); }
  }
  P.rect(0, mark, w, h - mark, A.PAL.sten[2]); P.rect(0, mark, w, 1, A.PAL.sten[1]);
  x.drawImage(P.canvas(), 0, 0);
  cache.set(k, c);
  return c;
}

// ---------- tvättboxen (tegel, trä, markis, kakel eller Lyxboxens neon) ----------
function boxen(w, bayY, bayH, lyx) {
  const k = `box${w}_${bayY}_${bayH}_${lyx ? 1 : 0}`;
  if (cache.has(k)) return cache.get(k);
  const hh = bayH + 14, [c, x] = duk(w, hh), P = window.ARK.Pix(w, hh), A = window.ARK;
  const TEGEL = A.PAL.tak, inX = 12, inW = w - 24, inY = 14;
  // väggarna i tegel
  for (const vx of [0, w - 12]) {
    P.rect(vx, 4, 12, hh - 4, TEGEL[2]);
    for (let y = 6; y < hh; y += 4) { P.rect(vx, y, 12, 1, TEGEL[3]); const o = (y / 4) % 2 ? 0 : 3; for (let xx = vx + o; xx < vx + 12; xx += 6) P.rect(xx, y - 3, 1, 3, TEGEL[3]); }
    P.rect(vx, 4, 12, 1, TEGEL[0]); P.rect(vx === 0 ? 11 : vx, 4, 1, hh - 4, A.PAL.tra[3]);
  }
  // insidan: kakel eller Lyxboxens mörka vägg med neon
  if (lyx) {
    P.rect(inX, inY, inW, bayH, 0x2c1d2e);
    P.rect(inX + 6, inY + 6, inW - 12, 1, 0xff6ad5); P.rect(inX + 6, inY + 9, inW - 12, 1, 0x6ad5ff);
    for (let y = inY + bayH - 12; y < inY + bayH; y += 4) for (let xx = inX; xx < inX + inW; xx += 4) P.rect(xx, y, 4, 4, ((xx - inX) / 4 + (y / 4)) % 2 ? 0x2a1c1e : 0xfff8ec);
  } else {
    P.rect(inX, inY, inW, bayH, 0xe8e0d0);
    for (let y = inY + 3; y < inY + bayH - 12; y += 6) P.rect(inX, y, inW, 1, 0xd2c8b4);
    for (let xx = inX + 5; xx < inX + inW; xx += 8) P.rect(xx, inY, 1, bayH - 12, 0xd8cebc);
    P.rect(inX, inY, inW, 2, 0xb0a898);
    // golvet: grå betong med en avloppsbrunn
    P.rect(inX, inY + bayH - 12, inW, 12, A.PAL.sten[2]); P.rect(inX, inY + bayH - 12, inW, 1, A.PAL.sten[1]);
    const mx = inX + Math.floor(inW / 2) - 6; P.rect(mx, inY + bayH - 5, 12, 3, A.PAL.sten[4]); for (let i = 1; i < 12; i += 2) P.px(mx + i, inY + bayH - 4, A.PAL.sten[3]);
  }
  // slangen och borsten på väggen
  P.rect(inX + 4, inY + 8, 3, 18, A.PAL.sten[3]); P.ellips(inX + 9, inY + 26, 4, 3, 0x3d6cb8); P.ellips(inX + 9, inY + 26, 2, 1, 0x2a1c1e);
  P.rect(inX + inW - 10, inY + 8, 2, 14, A.PAL.tra[2]); P.rect(inX + inW - 13, inY + 22, 8, 3, 0xe8604c); for (let i = 0; i < 4; i++) P.rect(inX + inW - 13 + i * 2, inY + 25, 1, 3, 0xf6d050);
  // markisen: röda och gräddvita ränder med vågig kant
  for (let xx = 0; xx < w; xx++) { const rod = Math.floor(xx / 8) % 2 === 0; P.rect(xx, 0, 1, 13, rod ? 0xe85d4a : 0xfff8ec); P.px(xx, 0, rod ? 0xff9a84 : 0xffffff); P.px(xx, 12, rod ? 0xc23e3a : 0xd8c8ac); const v = (xx % 8); if (v === 0 || v === 7) P.px(xx, 13, rod ? 0xc23e3a : 0xd8c8ac); else P.rect(xx, 13, 1, 2, rod ? 0xe85d4a : 0xfff8ec); }
  P.kontur(0, 0, w, 16);
  x.drawImage(P.canvas(), 0, 0);
  cache.set(k, c);
  return c;
}

// ---------- skylten ovanpå markisen ----------
function skylt(cx, y, t) {
  const s = T(['CAR WASH', 'BILTVÄTT']), w = textW(s) + 16, x = Math.round(cx - w / 2);
  rect(x + 3, y + 12, 2, 6, PAL.tra3); rect(x + w - 5, y + 12, 2, 6, PAL.tra3);
  rect(x, y, w, 13, PAL.kontur); rect(x + 1, y + 1, w - 2, 11, ager('lyxbox') ? '#2c1d2e' : PAL.bla2); rect(x + 1, y + 1, w - 2, 1, ager('lyxbox') ? '#ff6ad5' : PAL.bla1);
  const neon = ager('lyxbox') && Math.floor(t * 2) % 5 !== 0;
  skriv(s, cx, y + 3, { align: 'c', color: neon ? '#ffd0f2' : PAL.vit, shadow: neon ? '#ff6ad5' : PAL.bla4 });
  // en liten bubbla som glittrar
  const b = Math.floor(t * 3) % 3; px(x + 4 + b, y + 4, PAL.vit); px(x + w - 6 - b, y + 8, PAL.vit);
}

// ---------- scenen ----------
export function ritaScen(t, ctx) {
  const { sy, w } = L, b = L.bay;
  const bg = bakgrund(S.plats, w, L.band + 14);
  bild(bg, 0, sy);
  bild(boxen(w, b.y, b.h, ager('lyxbox')), 0, b.y - 14);
  skylt(w / 2, sy + 2, t);
  zon('bay', b.x, b.y, b.w, b.h, () => {}, { ljud: null, nyp: 0 });
  ctx.bay?.(b, t);
  ritaGator(t, ctx);
  ritaVag(t, ctx);
}

// ---------- gatorna med personal ----------
function gataPlats(i, n) { const gw = Math.floor((L.w - 8) / n); return { x: 4 + i * gw, y: L.gator + 2, w: gw - 2, h: 46 }; }
function ritaGator(t, ctx) {
  const auto = GA.gator, nasta = gataKost() != null ? 1 : 0, n = Math.max(2, Math.min(5, auto.length + nasta));
  rect(0, L.gator, L.w, 50, PAL.tra4); rect(0, L.gator, L.w, 1, PAL.tra2);
  auto.forEach((ga, i) => {
    const p = gataPlats(i, n);
    miniBox(p, i + 2 + (ager('extragata') && i === auto.length - 1 && S.gator <= i + 1 ? 0 : 0));
    // bilen
    if (ga.bil) {
      const lb = bil(ga.bil.modell, Math.min(p.w - 6, langdLiten(ga.bil.modell)));
      let bx = Math.round(p.x + (p.w - lb.w) / 2);
      if (ga.fas === 'in') bx = Math.round(p.x - lb.w + (bx - p.x + lb.w) * Math.min(1, ga.t / 0.7));
      if (ga.fas === 'ut') bx = Math.round(bx + (p.w) * Math.min(1, ga.t / 0.6));
      g.save(); g.beginPath(); g.rect(p.x + 1, p.y, p.w - 2, p.h); g.clip();
      const by = p.y + 34 - lb.h;
      bild(lb.c, bx, by);
      if (ga.fas === 'tvatt') {
        // skum som växer och försvinner, och droppar
        const a = ga.t / ga.tid;
        if (a < 0.6) for (let k = 0; k < 10; k++) { const fx = bx + ((k * 7 + Math.floor(t * 4)) % lb.w), fy = by + 2 + ((k * 5) % Math.max(1, lb.h - 4)); rect(fx, fy, 2, 2, PAL.vit); }
        else for (let k = 0; k < 4; k++) px(bx + ((k * 11 + Math.floor(t * 8)) % lb.w), by + ((k * 3 + Math.floor(t * 10)) % lb.h), '#6cc4e4');
      }
      g.restore();
      if (ga.fas === 'tvatt') stapel(p.x + 3, p.y + p.h - 7, p.w - 6, 5, ga.t / ga.tid, PAL.bla1, PAL.tra4);
    }
    // personalen
    if (ga.namn) {
      const f = figur(FOLK[ga.namn], ga.fas === 'tvatt' ? 2 : 0, ga.fas === 'tvatt' ? (Math.floor(t * 4) % 2 ? 1 : 2) : 0);
      const fx = p.x + p.w - 14, fy = p.y + 36 - f.height + 2;
      g.save(); g.beginPath(); g.rect(p.x, p.y, p.w, p.h); g.clip(); bild(f, fx, fy, ga.fas === 'tvatt'); g.restore();
    } else {
      skriv(T(['Hire', 'Anställ']), p.x + p.w / 2, p.y + 18, { align: 'c', color: PAL.vit, shadow: PAL.kontur });
    }
    zon('gata_' + (i + 2), p.x, p.y, p.w, p.h, () => ctx.gata?.(i + 2));
  });
  if (nasta) {
    const p = gataPlats(auto.length, n), dag = gataDag(), kan = S.dag.n >= dag;
    rect(p.x, p.y, p.w, p.h, PAL.kontur); rect(p.x + 1, p.y + 1, p.w - 2, p.h - 2, PAL.tra3);
    for (let yy = p.y + 4; yy < p.y + p.h - 2; yy += 6) rect(p.x + 1, yy, p.w - 2, 1, PAL.tra4);
    bild(GR.ikon('las'), p.x + Math.round(p.w / 2) - 6, p.y + 6);
    const s = kan ? tal(gataKost()) : T(['Day {0}', 'Dag {0}'], dag);
    skriv(T(['Lane {0}', 'Gata {0}'], S.gator + 1), p.x + p.w / 2, p.y + 20, { align: 'c', color: PAL.gr1, shadow: PAL.kontur });
    if (kan) { bild(GR.ikon('mynt'), p.x + Math.round(p.w / 2 - (textW(s) + 13) / 2), p.y + 30); skriv(s, p.x + Math.round(p.w / 2 - (textW(s) + 13) / 2) + 13, p.y + 32, { color: S.mynt >= gataKost() ? PAL.gul1 : PAL.gr2, shadow: PAL.kontur }); }
    else skriv(s, p.x + p.w / 2, p.y + 32, { align: 'c', color: PAL.gr2, shadow: PAL.kontur });
    zon('gata_ny', p.x, p.y, p.w, p.h, () => ctx.nyGata?.());
  }
}
function miniBox(p) {
  rect(p.x, p.y, p.w, p.h, PAL.kontur);
  rect(p.x + 1, p.y + 1, p.w - 2, p.h - 2, '#e8e0d0');
  for (let y = p.y + 9; y < p.y + 34; y += 6) rect(p.x + 1, y, p.w - 2, 1, '#d2c8b4');
  rect(p.x + 1, p.y + 34, p.w - 2, p.h - 35, PAL.sten2); rect(p.x + 1, p.y + 34, p.w - 2, 1, PAL.sten1);
  for (let xx = p.x + 1; xx < p.x + p.w - 1; xx++) { const r = Math.floor((xx - p.x) / 5) % 2 === 0; rect(xx, p.y + 1, 1, 5, r ? '#e85d4a' : PAL.vit); px(xx, p.y + 6, r ? PAL.rod2 : PAL.vit2); }
}

// ---------- vägen och kön ----------
function ritaVag(t, ctx) {
  const y = L.vag, w = L.w;
  rect(0, y, w, 40, PAL.sten3); rect(0, y, w, 3, PAL.sten1); rect(0, y + 3, w, 1, PAL.sten2);
  for (let xx = (Math.floor(-t * 0) % 12); xx < w; xx += 12) rect(xx, y + 24, 6, 1, PAL.gr2);
  rect(0, y + 36, w, 4, PAL.sten1);
  // kön: längst fram till höger, närmast infarten
  const ko = GA.ko;
  let x = w - 6;
  ko.forEach((k, i) => {
    const lb = bil(k.modell, langdLiten(k.modell));
    const mal = x - lb.w;
    k.x = k.x == null ? -lb.w : k.x + (mal - k.x) * 0.12;
    if (Math.abs(k.x - mal) < 0.5) k.x = mal;
    const bx = Math.round(k.x), by = y + 33 - lb.h;
    skugga(bx + lb.w / 2, y + 33, Math.round(lb.w / 2) - 2, 2);
    bild(lb.c, bx, by);
    // tålamodet: en liten stapel ovanför bilen, rött moln när det är bråttom
    const kvar = talamodKvar(k);
    if (k.special) { const s = Math.floor(t * 4) % 2; bild(GR.ikon('stjarna'), bx + Math.round(lb.w / 2) - 6, by - 13 - s); }
    else {
      stapel(bx + 4, by - 5, lb.w - 8, 4, kvar, kvar > 0.5 ? PAL.filt1 : kvar > 0.25 ? PAL.gul2 : PAL.rod1, PAL.sten4);
      if (kvar < 0.25 && Math.floor(t * 4) % 2) { rect(bx + lb.w - 10, by - 14, 9, 6, PAL.sten4); rect(bx + lb.w - 9, by - 15, 7, 1, PAL.sten4); px(bx + lb.w - 6, by - 12, PAL.gul1); px(bx + lb.w - 5, by - 11, PAL.gul1); }
    }
    zon('ko_' + i, bx, by - 6, lb.w, lb.h + 6, null, { ljud: null });
    x = mal - 4;
  });
  if (!ko.length) skriv(T(['Waiting for customers…', 'Väntar på kunder …']), w / 2, y + 14, { align: 'c', color: PAL.sten1 });
  if (ko.length >= 6) { const s = T(['Queue full!', 'Kön är full!']), sw = textW(s) + 8; rect(4, y + 5, sw, 11, PAL.rod2); skriv(s, 8, y + 7, { color: PAL.vit }); }
}
export function rensaCache() { cache.clear(); }
export { utseende };
