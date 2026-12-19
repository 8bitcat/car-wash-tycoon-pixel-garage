// Car Wash Tycoon – tvättboxen: bilen i stort format med lera, skum, vattendroppar och vax som egna lager per
// bildpunkt. Fingret drar penseln över bilen: Skum täcker, Borsten tar bort leran, Sköljet tar bort skummet (och
// lämnar droppar), Fläkten blåser bort dropparna och Vaxet polerar. Varje lager är en Uint8Array i bilens storlek,
// så det går fort även på äldre iPhones (risken i konceptet): bara den lilla bilden ritas om när något ändras.
import { g, PAL, rect, px, bild, skriv, pek } from './skarm.js';
import { bil, langdStor } from './bilar.js';
import { BILAR, BESTALL, PAR } from './data.js';
import { radie } from './lager.js';
import * as GR from './grafik.js';

const KLAR_VID = { skum: 0.88, borste: 0.95, skolj: 0.92, flakt: 0.9, vax: 0.88 };
const hash = (x, y, s = 0) => window.ARK.hash(x, y, s);
export const W = { bil: null, fas: 'tom', t: 0, steg: 0, x: 0, ut: 0, start: 0, sek: 0, partiklar: [], senast: null, vila: 0, tunnel: 0, glans: 0 };
let H = {};
export const tvattHandelser = (h) => { H = h; };
export const tom = () => W.fas === 'tom';
export const steget = () => (W.bil && W.fas === 'tvatt' ? W.bil.steg[W.steg] : null);

// en ny bil kör in i boxen: kund = { modell, bestall, special }
export function nyBil(kund, maxW) {
  const L = langdStor(kund.modell, maxW), b = bil(kund.modell, L), n = b.w * b.h, B = BILAR[kund.modell];
  const lera = new Uint8Array(n), skum = new Uint8Array(n), vatten = new Uint8Array(n), vax = new Uint8Array(n);
  let yta = 0, nLera = 0;
  // leran: klickar (fler och större ju smutsigare modellen är) och mer längs underkanten och runt hjulen
  const fro = (Math.random() * 1e6) | 0, klickar = [];
  const antal = Math.round(6 + B.lera * 14);
  for (let i = 0; i < antal; i++) klickar.push({ x: hash(i, 1, fro) * b.w, y: b.h * (0.25 + hash(i, 2, fro) * 0.75), r: b.h * (0.12 + hash(i, 3, fro) * 0.22) });
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) {
    const i = y * b.w + x, m = b.mask[i];
    if (!m || m === 4) continue;
    yta++;
    let d = (y / b.h - 0.55) * 1.6 * B.lera + (hash(x >> 1, y >> 1, fro) - 0.5) * 0.5;
    for (const k of klickar) { const dx = x - k.x, dy = (y - k.y) * 1.3, r2 = k.r * k.r; if (dx * dx + dy * dy < r2) d += 0.8 * (1 - (dx * dx + dy * dy) / r2) + 0.25; }
    if (m === 2) d -= 0.35;
    if (m === 3) d += 0.3;
    if (d > 0.42) { lera[i] = hash(x, y, fro + 7) < 0.3 ? 2 : 1; nLera++; }
  }
  const best = BESTALL[kund.bestall];
  W.bil = { ...kund, L, b, lera, skum, vatten, vax, yta, nLera0: Math.max(1, nLera), nLera, nSkum: 0, nVatten0: 0, nVatten: 0, nVax: 0, steg: best.steg, ov: null, smutsig: true };
  W.fas = 'in'; W.t = 0; W.steg = 0; W.start = 0; W.sek = 0; W.senast = null; W.vila = 0; W.tunnel = 0; W.glans = 0;
  ritaOm();
}

// ---------- penseln ----------
function pensel(cx, cy, r, verktyg) {
  const B = W.bil, w = B.b.w, h = B.b.h, mask = B.b.mask;
  let andrat = 0;
  const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(w - 1, Math.ceil(cx + r)), y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(h - 1, Math.ceil(cy + r));
  const r2 = r * r;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const dx = x - cx, dy = y - cy;
    if (dx * dx + dy * dy > r2) continue;
    const i = y * w + x, m = mask[i];
    if (!m || m === 4) continue;
    if (verktyg === 'skum') { if (!B.skum[i]) { B.skum[i] = 1; B.nSkum++; andrat++; } }
    else if (verktyg === 'borste') { if (B.lera[i]) { B.lera[i] = 0; B.nLera--; andrat++; if (andrat % 9 === 0) partikel(x, y, 'lera'); } }
    else if (verktyg === 'skolj') { if (B.skum[i]) { B.skum[i] = 0; B.nSkum--; andrat++; if (y % 4 === 1 && (x + (y >> 2) * 2) % 5 === 0 && !B.vatten[i]) { B.vatten[i] = 1; B.nVatten++; B.nVatten0++; } } }
    else if (verktyg === 'flakt') { if (B.vatten[i]) { B.vatten[i] = 0; B.nVatten--; andrat++; } }
    else if (verktyg === 'vax') { if (!B.vax[i]) { B.vax[i] = 1; B.nVax++; andrat++; } }
  }
  if (andrat) ritaOm();
  return andrat;
}
export function framsteg() {
  const B = W.bil, s = steget();
  if (!B || !s) return 0;
  if (s === 'skum') return B.nSkum / B.yta;
  if (s === 'borste') return 1 - B.nLera / B.nLera0;
  if (s === 'skolj') return 1 - B.nSkum / B.yta;
  if (s === 'flakt') return B.nVatten0 ? 1 - B.nVatten / B.nVatten0 : 1;
  if (s === 'vax') return B.nVax / B.yta;
  return 0;
}
// gör klart resten av steget (det sista lilla fixar spelet själv, så att man inte letar efter enstaka pixlar)
function fyllResten(s) {
  const B = W.bil, n = B.b.w * B.b.h, mask = B.b.mask;
  for (let i = 0; i < n; i++) {
    const m = mask[i];
    if (!m || m === 4) continue;
    if (s === 'skum' && !B.skum[i]) { B.skum[i] = 1; B.nSkum++; }
    if (s === 'borste' && B.lera[i]) { B.lera[i] = 0; B.nLera--; }
    if (s === 'skolj' && B.skum[i]) { B.skum[i] = 0; B.nSkum--; }
    if (s === 'flakt' && B.vatten[i]) { B.vatten[i] = 0; B.nVatten--; }
    if (s === 'vax' && !B.vax[i]) { B.vax[i] = 1; B.nVax++; }
  }
  if (s === 'borste') B.smutsig = false;
  ritaOm();
}
function stegKlart() {
  const s = steget();
  fyllResten(s);
  H.ljud?.('pling');
  H.steg?.(s);
  W.steg++;
  W.vila = 0;
  if (W.steg >= W.bil.steg.length) {
    W.fas = 'glans'; W.t = 0; W.sek = W.start ? (performance.now() - W.start) / 1000 : 0;
    H.ljud?.('shine');
    for (let i = 0; i < 18; i++) partikel(hash(i, 3, W.sek) * W.bil.b.w, hash(i, 4, W.sek) * W.bil.b.h * 0.8, 'glitter');
  }
}

// ---------- partiklar ----------
function partikel(x, y, typ) {
  const p = W.partiklar;
  if (p.length > 160) p.shift();
  const r = Math.random;
  if (typ === 'lera') p.push({ x, y, vx: (r() - 0.5) * 30, vy: -10 - r() * 20, liv: 0.6, typ, f: r() < 0.5 ? '#8a5a34' : '#6e4428' });
  else if (typ === 'bubbla') p.push({ x, y, vx: (r() - 0.5) * 18, vy: -8 - r() * 16, liv: 0.7, typ, f: PAL.vit });
  else if (typ === 'droppe') p.push({ x, y, vx: 20 + r() * 30, vy: -4 + r() * 10, liv: 0.45, typ, f: r() < 0.5 ? '#6cc4e4' : '#b8e4f4' });
  else if (typ === 'luft') p.push({ x, y, vx: 50 + r() * 30, vy: (r() - 0.5) * 12, liv: 0.35, typ, f: PAL.vit });
  else if (typ === 'glitter') p.push({ x, y, vx: 0, vy: -6, liv: 0.8 + r() * 0.8, typ, f: PAL.vit });
  else if (typ === 'vaxglim') p.push({ x, y, vx: 0, vy: 0, liv: 0.35, typ, f: '#fff0a0' });
}

// ---------- uppdatering: kör in, tvätta, glänsa, kör ut ----------
// box = tvättboxens insida { x, y, w, golv }; kanDra = får fingret tvätta just nu
export function uppdatera(dt, box, kanDra) {
  W.t += dt;
  const B = W.bil;
  W.partiklar = W.partiklar.filter((p) => { p.liv -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.typ === 'lera' || p.typ === 'droppe') p.vy += 90 * dt; return p.liv > 0; });
  if (!B) return;
  const mitt = Math.round(box.x + (box.w - B.b.w) / 2);
  if (W.fas === 'in') {
    const a = Math.min(1, W.t / 0.9), e = 1 - (1 - a) ** 3;
    W.x = Math.round(box.x - B.b.w + (mitt - box.x + B.b.w) * e);
    if (a >= 1) { W.fas = 'tvatt'; W.t = 0; H.ljud?.('brake'); H.inne?.(B); }
    return;
  }
  W.x = mitt;
  const by = Math.round(box.golv - B.b.h);
  if (W.fas === 'tvatt') {
    const s = steget();
    // tunneln: bilen tvättas av sig själv, ett steg i taget
    if (W.tunnel) {
      W.tunnel += dt;
      const cx = (W.tunnel * 1.6 % 1) * B.b.w, r = 14;
      for (let yy = 4; yy < B.b.h; yy += 10) pensel(cx, yy, r, s);
      if (Math.random() < 0.6) partikel(cx, Math.random() * B.b.h, s === 'skum' ? 'bubbla' : s === 'flakt' ? 'luft' : s === 'vax' ? 'vaxglim' : 'droppe');
      if (framsteg() >= KLAR_VID[s] || W.tunnel > 1.6) { W.tunnel = 0.01; stegKlart(); }
      return;
    }
    W.vila += dt;
    if (kanDra && pek.ner && !pek.blockerad) {
      const lx = pek.x - W.x, ly = pek.y - by;
      const inne = lx > -10 && lx < B.b.w + 10 && ly > -14 && ly < B.b.h + 10;
      if (inne) {
        if (!W.start) W.start = performance.now();
        const r = radie(s), forra = W.senast || { x: lx, y: ly };
        const d = Math.hypot(lx - forra.x, ly - forra.y), n = Math.max(1, Math.ceil(d / (r / 2)));
        let andrat = 0;
        for (let k = 1; k <= n; k++) andrat += pensel(forra.x + (lx - forra.x) * k / n, forra.y + (ly - forra.y) * k / n, r, s);
        W.senast = { x: lx, y: ly };
        if (andrat) { W.vila = 0; H.ljud?.(s); }
        const typ = { skum: 'bubbla', borste: null, skolj: 'droppe', flakt: 'luft', vax: 'vaxglim' }[s];
        if (typ && Math.random() < 0.7) partikel(lx + (Math.random() - 0.5) * r, ly + (Math.random() - 0.5) * r, typ);
        if (framsteg() >= KLAR_VID[s]) stegKlart();
      } else W.senast = null;
    } else W.senast = null;
    return;
  }
  if (W.fas === 'glans') {
    if (Math.random() < 0.5) partikel(Math.random() * B.b.w, Math.random() * B.b.h * 0.85, 'glitter');
    if (W.t > 1.3) { W.fas = 'ut'; W.t = 0; H.klar?.({ ...B, sek: W.sek, tunnel: !!W.tunnelAnvand }); W.tunnelAnvand = false; H.ljud?.('drive'); }
    return;
  }
  if (W.fas === 'ut') {
    const a = Math.min(1, W.t / 0.8), e = a * a;
    W.x = Math.round(mitt + (box.x + box.w - mitt + 4) * e);
    if (a >= 1) { W.fas = 'tom'; W.bil = null; H.tom?.(); }
  }
}
export function startaTunnel() { if (W.fas === 'tvatt' && !W.tunnel) { W.tunnel = 0.01; W.tunnelAnvand = true; if (!W.start) W.start = performance.now(); H.ljud?.('tunnel'); } }

// ---------- ritning ----------
function ritaOm() { if (W.bil) W.bil.ov = null; }
// Lagren ovanpå bilen ritas som material i Drömgården-stilen (inget brus): varje lager är en yta med ljus kant
// uppe/vänster och skuggkant nere/höger mot det som inte är samma lager, och några fasta detaljer på ett glest rutnät
// (bubblor i skummet, mörkare fläckar i leran, droppar med ljus topp).
const SKUM = [[255, 248, 236], [240, 228, 204], [216, 200, 172], [184, 166, 138]];
const LERA = [[185, 132, 80], [150, 100, 60], [116, 72, 44], [82, 48, 30]];
const DROPPE = [[168, 228, 240], [62, 154, 208]];
function lagret() {
  const B = W.bil;
  if (B.ov) return B.ov;
  const w = B.b.w, h = B.b.h, mask = B.b.mask;
  const c = B.ovC || (B.ovC = Object.assign(document.createElement('canvas'), { width: w, height: h }));
  const x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
  const satt = (i, f, a = 255) => { d[i * 4] = f[0]; d[i * 4 + 1] = f[1]; d[i * 4 + 2] = f[2]; d[i * 4 + 3] = a; };
  const har = (lager, xx, yy) => xx >= 0 && yy >= 0 && xx < w && yy < h && lager[yy * w + xx] > 0;
  // kanten: 0 ljus (öppet uppåt/vänster), 2 skugga (öppet nedåt/höger), 1 inne
  const kant = (lager, xx, yy) => (!har(lager, xx, yy - 1) || !har(lager, xx - 1, yy) ? 0 : !har(lager, xx, yy + 1) || !har(lager, xx + 1, yy) ? 2 : 1);
  const vaxar = steget() === 'vax';
  for (let y = 0; y < h; y++) for (let xx = 0; xx < w; xx++) {
    const i = y * w + xx;
    if (B.skum[i]) {
      let t = kant(B.skum, xx, y);
      if (t === 1) {
        // bubblor: en ring med radien 2 på ett förskjutet rutnät, ljus uppe till vänster och skugga nere till höger
        const rad = Math.floor(y / 6), kol = Math.floor((xx + (rad % 2) * 3) / 6);
        const bx = kol * 6 - (rad % 2) * 3 + 3, byy = rad * 6 + 3, dx = xx - bx, dy = y - byy, r2 = dx * dx + dy * dy;
        if (hash(kol, rad, 5) < 0.55 && r2 >= 2 && r2 <= 4) t = dx + dy < 0 ? 0 : 2;
        else if (hash(kol, rad, 5) < 0.55 && dx === -1 && dy === -1) t = 0;
      }
      satt(i, SKUM[t]);
      continue;
    }
    if (B.lera[i]) {
      let t = kant(B.lera, xx, y);
      if (t === 1 && hash(xx >> 2, y >> 2, 3) < 0.28) t = 2;                       // mörkare fläckar i klumpar om 4×4
      if (t === 2 && !har(B.lera, xx, y + 1) && hash(xx, 0, 4) < 0.25 && har(B.lera, xx, y - 1)) t = 3;   // en droppkant
      satt(i, LERA[t]);
      continue;
    }
    if (B.vatten[i]) { satt(i, DROPPE[0]); if (y + 1 < h && mask[i + w] && mask[i + w] !== 4) satt(i + w, DROPPE[1]); continue; }
    if (vaxar && !B.vax[i] && mask[i] && mask[i] !== 4) satt(i, [120, 110, 100], 46);
  }
  x.putImageData(im, 0, 0);
  B.ov = c;
  return c;
}
// ritar bilen, lagren, partiklarna och verktyget vid fingret. box = { x, y, w, h, golv }
export function rita(box, t) {
  const B = W.bil;
  g.save(); g.beginPath(); g.rect(box.x, box.y, box.w, box.h); g.clip();
  if (B) {
    const by = Math.round(box.golv - B.b.h);
    // markskugga och våt fläck på golvet
    rect(W.x + 4, box.golv - 2, B.b.w - 8, 3, 'rgba(30,26,20,0.28)');
    bild(B.b.c, W.x, by);
    bild(lagret(), W.x, by);
    // glansen: ett ljust svep över bilen när den är klar
    if (W.fas === 'glans' || W.fas === 'ut') {
      const sx = Math.round(((W.fas === 'glans' ? W.t : 1.3) / 1.0) * (B.b.w + 30)) - 15;
      for (let y = 0; y < B.b.h; y++) for (let k = 0; k < 4; k++) { const xx = sx + k - Math.floor(y / 2), i = y * B.b.w + xx; if (xx >= 0 && xx < B.b.w && B.b.mask[i] === 2) px(W.x + xx, by + y, PAL.vit); else if (xx >= 0 && xx < B.b.w && B.b.mask[i] === 1 && k < 2) px(W.x + xx, by + y, 'rgba(255,248,236,0.55)'); }
    }
    for (const p of W.partiklar) {
      const x = Math.round(W.x + p.x), y = Math.round(by + p.y);
      if (p.typ === 'glitter') { const s = Math.floor(t * 8 + p.x) % 2 ? 2 : 1; rect(x - s, y, s * 2 + 1, 1, p.f); rect(x, y - s, 1, s * 2 + 1, p.f); }
      else if (p.typ === 'bubbla') { rect(x, y, 2, 2, p.f); px(x, y, PAL.vit); }
      else if (p.typ === 'droppe') rect(x, y, 2, 1, p.f);
      else if (p.typ === 'luft') { rect(x, y, 3, 1, 'rgba(255,248,236,0.7)'); }
      else if (p.typ === 'vaxglim') { px(x, y, p.f); px(x + 1, y + 1, PAL.vit); }
      else rect(x, y, 1, 1, p.f);
    }
    // verktyget vid fingret och strålen
    const s = steget();
    if (W.fas === 'tvatt' && pek.ner && W.senast && !W.tunnel) {
      const fx = Math.round(pek.x), fy = Math.round(pek.y), ik = GR.ikon(s);
      if (s === 'skolj') for (let k = 0; k < 6; k++) px(fx - 2 - k * 2, fy - 8 - k, k % 2 ? '#b8e4f4' : '#6cc4e4');
      const vr = s === 'borste' && Math.floor(t * 12) % 2;
      bild(ik, fx - 18, fy - 22, vr);
    }
  }
  g.restore();
}
// handen som visar hur man drar (när spelaren inte har dragit på ett tag)
export function ritaHand(box, t) {
  const B = W.bil;
  if (!B || W.fas !== 'tvatt' || W.tunnel || W.vila < 2.5 || pek.ner) return;
  const by = Math.round(box.golv - B.b.h), a = (t * 0.6) % 1;
  const hx = Math.round(W.x + B.b.w * (0.15 + 0.7 * a)), hy = Math.round(by + B.b.h * (0.45 + Math.sin(a * Math.PI * 4) * 0.12));
  // en liten pekhand
  rect(hx, hy, 5, 7, PAL.kontur); rect(hx + 1, hy + 1, 3, 5, '#f4c098'); rect(hx + 1, hy - 4, 2, 5, PAL.kontur); px(hx + 2, hy - 3, '#f4c098'); px(hx + 2, hy - 2, '#f4c098'); px(hx + 2, hy - 1, '#f4c098');
  for (let k = 1; k < 4; k++) if (Math.floor(t * 6) % 3 >= k - 1) px(hx - k * 4, hy + 2, 'rgba(255,248,236,0.7)');
}
// stjärnor för en manuell tvätt: tiden mot PAR (en stor bil får mer tid)
export function stjarnor(r) {
  const par = PAR[r.bestall] * BILAR[r.modell].f;
  if (r.tunnel) return 4;
  return r.sek <= par ? 5 : r.sek <= par * 1.5 ? 4 : r.sek <= par * 2.2 ? 3 : 2;
}
export const _test = { W, pensel, fyllResten };
