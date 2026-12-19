// Car Wash Tycoon – alla rutor och menyer, ritade som emaljskyltar med blå ram och nitar (skarm.js panel/band/knapp).
// En ruta i taget; nästa i kön visas när den förra stängs. main.js ger handlingarna (H), så att modulerna inte
// importerar varandra i cirkel. All grafik ritas i sin egen storlek (en bildpunkt överallt, pixelstil.md).
import { g, V, PAL, rect, px, panel, band, knapp, zon, skriv, stycke, textW, wrap, LINE, stapel, pek, zonAntal, klippZoner, bild } from './skarm.js';
import * as GR from './grafik.js';
import { S, ager, niva, utrMax, utrKost, kopUtr, plats, nastaPlats, platsOppen, kanFlytta, flytta, bytPlats, kedjaPerMin, gavaKlar, svitNu,
  gatorTotalt, gataKost, gataDag, kopGata, anstallda, kanAnstalla, anstall, tranKost, trana, bemanning, autoSek, iBoken, bokAntal, dagensMal, speldagar } from './lager.js';
import { PLATSER, BILAR, UTR, UTRORDNING, PERSONAL, PERSONALORDNING, KOP, KOPORDNING, GAVOR, SIDOR, BESTALL, TRANING } from './data.js';
import { bil, langdLiten } from './bilar.js';
import { figur, FOLK } from './figurer.js';
import { T, tal, SPRAKLISTA, SPRAK, sprakNamn, bytSprak } from './sprak.js';

export const R = { namn: null, data: null, ko: [], t0: 0, box: null, stanger: null, yttre: 0 };
let H = {};
export const handlingar = (h) => { H = h; };
export function visa(namn, data = {}) {
  if (R.namn) { R.ko.push([namn, data]); return; }
  R.namn = namn; R.data = data; R.t0 = performance.now(); H.ljud?.('open');
  H.visad?.(namn, data);
}
export function ovanpa(namn, data = {}) { if (R.namn) R.ko.unshift([R.namn, R.data]); R.namn = null; visa(namn, data); }
export function stang() {
  const var_ = R.namn, d = R.data;
  // stängningen (rapporten a5): spara rutans bild och krymp den på 0,15 s
  try { if (R.box && g.canvas) { const c = document.createElement('canvas'); c.width = g.canvas.width; c.height = g.canvas.height; c.getContext('2d').drawImage(g.canvas, 0, 0); R.stanger = { c, box: R.box, t0: performance.now() }; } } catch { R.stanger = null; }
  R.namn = null; R.data = null; R.box = null;
  H.stangd?.(var_, d);
  const n = R.ko.shift();
  if (n) visa(n[0], n[1]);
}
export const oppen = () => !!R.namn;
// timmar och minuter, till erbjudandets klocka
export const timmar = (ms) => { const m = Math.max(0, Math.floor(ms / 60000)); return `${Math.floor(m / 60)} h ${m % 60} min`; };

// ---------- byggstenar ----------
function dimma(a = 0.55) { if (R.yttre) a = Math.max(0, 1 - (1 - a) / (1 - R.yttre)); g.globalAlpha = a; rect(0, 0, V.W, V.H, PAL.plo4); g.globalAlpha = 1; zon('dimma', 0, 0, V.W, V.H, null, { ljud: null }); }
function ram(w, h, titel, o = {}) {
  dimma(o.dimma ?? 0.55);
  w = Math.min(w, V.W - 10); h = Math.min(h, V.H - V.top - V.bot - 20);
  const x = Math.round((V.W - w) / 2), y = Math.max(V.top + 12, Math.round((V.H - h) / 2) + (o.ner || 0));
  zon('ram', x, y, w, h, null, { ljud: null, nyp: 0 });
  R.box = { x: x - 3, y: y - 14, w: w + 6, h: h + 18 };
  panel(x, y, w, h, o.typ || 'papp');
  if (titel) band(V.W / 2, y - 7, titel, o.bandFarg);
  if (o.stang !== false) { knapp('stang', x + w - 19, y - 6, 17, 16, '', () => stang(), { farg: 'ora', ljud: 'close', nyp: 8 }); kryss(x + w - 11, y + 1); }
  return { x, y, w, h, ix: x + 10, iy: y + 16, iw: w - 20 };
}
function kryss(cx, cy) { for (let i = -2; i <= 2; i++) { px(cx + i, cy + i, PAL.vit); px(cx + i, cy - i, PAL.vit); } }
const ink = PAL.ink, ink2 = PAL.ink2;
function rulla(x, y, w, h, total) {
  const d = R.data, max = Math.max(0, total - h);
  d.sy = Math.max(0, Math.min(max, d.sy || 0));
  if (max > 0 && pek.ner && pek.drag && pek.x0 >= x && pek.x0 < x + w && pek.y0 >= y && pek.y0 < y + h) {
    if (d.sy0 == null) d.sy0 = d.sy;
    d.sy = Math.max(0, Math.min(max, d.sy0 - (pek.y - pek.y0))); pek.rullar = true;
  } else if (!pek.ner) d.sy0 = null;
  g.save(); g.beginPath(); g.rect(x - 4, y, w + 8, h); g.clip();
  return { dy: -Math.round(d.sy), fran: zonAntal(), x, y, w, h, max };
}
function rullaSlut(r) {
  g.restore();
  klippZoner(r.fran, r.y, r.y + r.h);
  if (r.max > 0) {
    const d = R.data, lh = Math.max(12, Math.round(r.h * r.h / (r.h + r.max))), ly = r.y + Math.round((r.h - lh) * (d.sy / r.max));
    rect(r.x + r.w + 3, r.y, 2, r.h, PAL.gr2); rect(r.x + r.w + 3, ly, 2, lh, PAL.plo1);
  }
}
function rad(x, y, w, h, markerad = false) { rect(x, y, w, h, markerad ? PAL.gul0 : PAL.gr0); rect(x, y, w, 1, PAL.gr3); rect(x, y + h - 1, w, 1, PAL.gr3); }
const mynt = () => GR.ikon('mynt');
const kanKopa = (c) => S.mynt >= c;
function guldRam(x, y, w, h, f = PAL.gul2) { rect(x - 1, y - 1, w + 2, 2, f); rect(x - 1, y + h - 1, w + 2, 2, f); rect(x - 1, y, 2, h, f); rect(x + w - 1, y, 2, h, f); }

// rutorna poppar in och ut på 0,15 s (rapporten a5): en ram som växer från mitten i jämna steg om 2 bildpunkter,
// så att pixlarna aldrig skalas. Dimman tonar in utanför.
const POP = 150;
const lugnUt = (a) => 1 - (1 - a) ** 2;
function popKlipp(e) {
  const hw = Math.ceil(V.W / 2 * e / 2) * 2, hh = Math.ceil((V.H / 2) * e / 2) * 2;
  g.beginPath(); g.rect(Math.round(V.W / 2) - hw, Math.round(V.H / 2) - hh, hw * 2, hh * 2); g.clip();
}
export function ritaRuta(t) {
  const nu = performance.now();
  if (!R.namn) {
    const st = R.stanger;
    if (!st) return;
    const a = (nu - st.t0) / POP;
    if (a >= 1) { R.stanger = null; return; }
    const e = 1 - lugnUt(a);
    const sk = g.canvas.width / V.W, b = st.box;
    g.save(); popKlipp(Math.max(0.05, e));
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(st.c, Math.round(b.x * sk), Math.round(b.y * sk), Math.round(b.w * sk), Math.round(b.h * sk), Math.round(b.x * sk), Math.round(b.y * sk), Math.round(b.w * sk), Math.round(b.h * sk));
    g.restore();
    return;
  }
  R.stanger = null;
  const f = RUTA[R.namn];
  if (!f) return;
  const a = (nu - R.t0) / POP;
  if (a >= 1) { f(R.data || {}, t); return; }
  const e = 0.35 + 0.65 * lugnUt(Math.max(0, a));
  R.yttre = 0.55 * lugnUt(Math.max(0, a));
  g.globalAlpha = R.yttre; rect(0, 0, V.W, V.H, PAL.plo4); g.globalAlpha = 1;
  g.save(); popKlipp(e);
  try { f(R.data || {}, t); } finally { g.restore(); R.yttre = 0; }
}

// en bil man inte har tvättat än: mörk siluett
const silCache = new Map();
function silhuett(m, L) {
  const k = m + '_' + L;
  if (silCache.has(k)) return silCache.get(k);
  const b = bil(m, L), c = document.createElement('canvas'); c.width = b.w; c.height = b.h;
  const x = c.getContext('2d'); x.drawImage(b.c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = PAL.plo2; x.fillRect(0, 0, b.w, b.h);
  silCache.set(k, c); return c;
}
const pris = (k) => H.pris?.(k) || KOP[k].usd;
function nivaPrickar(x, y, n, max) { for (let i = 0; i < max; i++) { rect(x + i * 6, y, 5, 5, PAL.kontur); rect(x + i * 6 + 1, y + 1, 3, 3, i < n ? PAL.gul2 : PAL.gr2); if (i < n) px(x + i * 6 + 1, y + 1, PAL.gul0); } }
function kopIkon(k) { return GR.ikon({ startpaket: 'gava', myntficka: 'mynt', lyxbox: 'skylt', extragata: 'gata', gyllene: 'skum', allt: 'stjarna' }[k] || 'mynt'); }

const RUTA = {
  // ===== utrustningen =====
  uppgr() {
    const r = ram(Math.min(244, V.W - 8), V.H - V.top - V.bot - 34, T(['Equipment', 'Utrustning']));
    // radens höjd följer beskrivningen, så att långa språk (finska, tyska) får plats med tre rader
    const hojd = (k) => Math.max(46, 27 + wrap(T(UTR[k].text), r.iw - 76).length * LINE);
    const total = UTRORDNING.reduce((a, k) => a + hojd(k), 0);
    const RR = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 28, total);
    let y = r.iy + RR.dy;
    for (const k of UTRORDNING) {
      const u = UTR[k], n = niva(k), max = utrMax(k), kost = utrKost(k), radH = hojd(k);
      rad(r.ix - 2, y, r.iw + 4, radH - 4, R.data?.markera === k);
      bild(GR.ikon(u.ikon), r.ix, y + 4);
      skriv(T(u.namn), r.ix + 16, y + 5, { color: ink });
      nivaPrickar(r.ix + 16, y + 15, n, max);
      stycke(T(u.text), r.ix + 2, y + 23, r.iw - 76, { color: ink2 });
      if (kost == null) skriv(T(['Max', 'Max']), r.ix + r.iw - 34, y + 16, { align: 'c', color: PAL.filt3 });
      else knapp('utr_' + k, r.ix + r.iw - 70, y + 10, 70, 22, tal(kost), () => { if (kopUtr(k)) H.kopt?.(k); else { H.saknas?.(); if (k === 'tunnel') H.tunnelLas?.(); } }, { farg: S.mynt >= kost ? 'gron' : 'gra', tryckAv: true, ikon: mynt(), ljud: null });
      y += radH;
    }
    rullaSlut(RR);
  },

  // ===== gatorna och personalen =====
  personal() {
    const r = ram(Math.min(244, V.W - 8), V.H - V.top - V.bot - 34, T(['Lanes and staff', 'Gator och personal']), { bandFarg: PAL.bla3 });
    let y = r.iy;
    const auto = gatorTotalt() - 1, folk = anstallda().length;
    y += stycke(T(['You have {0} staff lanes and {1} staff. Staff wash cars on their own, even while you are away.', 'Du har {0} gator med personal och {1} anställda. Personalen tvättar bilar själv, även när du är borta.'], auto, folk), r.ix, y, r.iw, { color: ink2, align: 'c' }) + 4;
    const kost = gataKost();
    if (kost != null) {
      const kan = S.dag.n >= gataDag();
      knapp('ny_gata', r.ix, y, r.iw, 22, kan ? T(['Open lane {0} · {1}', 'Öppna gata {0} · {1}'], S.gator + 1, tal(kost)) : T(['Lane {0} opens on day {1}', 'Gata {0} öppnar dag {1}'], S.gator + 1, gataDag()),
        () => { if (!kan) { H.toast?.(T(['Reach day {0} first.', 'Nå dag {0} först.'], gataDag())); return; } if (kopGata()) H.nyGata?.(); else H.saknas?.(); }, { farg: kan && S.mynt >= kost ? 'gron' : 'gra', tryckAv: true, ikon: GR.ikon('gata'), ljud: null });
      y += 26;
    }
    const radH = 46, lista = PERSONALORDNING.filter((n) => !PERSONAL[n].kop || S.personal[n]);
    const RR = rulla(r.ix - 2, y, r.iw + 4, r.y + r.h - y - 10, lista.length * radH);
    let yy = y + RR.dy;
    for (const n of lista) {
      const p = PERSONAL[n], lv = S.personal[n] || 0;
      rad(r.ix - 2, yy, r.iw + 4, radH - 4, R.data?.markera === n);
      bild(figur(FOLK[n], 0, 0), r.ix, yy + 8);
      skriv(p.namn, r.ix + 20, yy + 5, { color: ink });
      if (lv) nivaPrickar(r.ix + 20 + textW(p.namn) + 6, yy + 5, lv, 5);
      stycke(T(p.text), r.ix + 20, yy + 16, r.iw - 92, { color: ink2 });
      if (!lv) knapp('anst_' + n, r.ix + r.iw - 70, yy + 10, 70, 22, tal(p.kost), () => { if (anstall(n)) H.anstalld?.(n); else H.saknas?.(); }, { farg: S.mynt >= p.kost ? 'gron' : 'gra', tryckAv: true, ikon: mynt(), ljud: null });
      else {
        const tk = tranKost(n);
        if (tk == null) skriv(T(['Max', 'Max']), r.ix + r.iw - 34, yy + 16, { align: 'c', color: PAL.filt3 });
        else knapp('tran_' + n, r.ix + r.iw - 70, yy + 10, 70, 22, tal(tk), () => { if (trana(n)) H.tranad?.(n); else H.saknas?.(); }, { farg: S.mynt >= tk ? 'bla' : 'gra', tryckAv: true, ikon: GR.ikon('uppgr'), ljud: null });
      }
      yy += radH;
    }
    rullaSlut(RR);
  },

  // ===== platserna (progressionen) =====
  platser(d, t) {
    const r = ram(Math.min(244, V.W - 8), V.H - V.top - V.bot - 34, T(['Glimmersby', 'Glimmersby']), { bandFarg: PAL.filt3 });
    let y = r.iy;
    const km = kedjaPerMin();
    if (km > 0) { y += stycke(T(['Your other car washes earn {0} coins a minute.', 'Dina andra biltvättar tjänar {0} mynt i minuten.'], tal(km)), r.ix, y, r.iw, { color: PAL.filt3, align: 'c' }) + 4; }
    const radH = 58;
    const RR = rulla(r.ix - 2, y, r.iw + 4, r.y + r.h - y - 10, PLATSER.length * radH);
    let yy = y + RR.dy;
    PLATSER.forEach((p, i) => {
      const har = platsOppen(i), nu = i === S.plats, nasta = i === S.plats + 1 && !har;
      rad(r.ix - 2, yy, r.iw + 4, radH - 4, nu);
      skriv(T(p.namn), r.ix + 2, yy + 4, { color: har || nasta ? ink : PAL.ink3 });
      skriv(T(['{0} per wash', '{0} per tvätt'], tal(p.pris)), r.ix + 2, yy + 15, { color: ink2 });
      // bilarna som kommer dit
      let bx = r.ix + 2;
      for (const m of p.bilar.slice(0, 3)) { const L = 26, c = har || nasta ? bil(m, L).c : silhuett(m, L); bild(c, bx, yy + 42 - c.height); bx += c.width + 3; }
      if (nu) skriv(T(['You are here', 'Du är här']), r.ix + r.iw - 2, yy + 4, { align: 'r', color: PAL.filt3 });
      else if (har) knapp('plats_' + i, r.ix + r.iw - 64, yy + 14, 64, 22, T(['Go', 'Åk dit']), () => { if (bytPlats(i)) { stang(); H.plats?.(i); } }, { farg: 'bla' });
      else if (nasta) {
        const stj = S.stj[S.plats], kan = kanFlytta();
        bild(GR.ikon('stjarna'), r.ix + r.iw - 88, yy + 3);
        skriv(`${tal(Math.min(stj, p.stj))}/${tal(p.stj)}`, r.ix + r.iw - 74, yy + 5, { color: stj >= p.stj ? PAL.filt3 : PAL.ora3 });
        stapel(r.ix + r.iw - 88, yy + 15, 86, 5, stj / p.stj, PAL.gul2, PAL.gr2);
        knapp('flytta', r.ix + r.iw - 88, yy + 24, 86, 22, tal(p.kost), () => { if (flytta()) { stang(); H.flyttat?.(S.plats); } else H.saknas?.(stj < p.stj ? T(['Earn {0} more stars first.', 'Samla {0} stjärnor till först.'], p.stj - stj) : null); }, { farg: kan ? 'gron' : 'gra', tryckAv: true, ikon: mynt(), ljud: null });
      } else { bild(GR.ikon('las'), r.ix + r.iw - 14, yy + 4); }
      yy += radH;
    });
    rullaSlut(RR);
  },

  // ===== Bilboken =====
  bok(d) {
    const r = ram(Math.min(240, V.W - 8), 300, T(['Car Book', 'Bilboken']), { bandFarg: PAL.bla3 });
    const sida = d.sida || 0, s = SIDOR[sida];
    skriv(T(s.namn), V.W / 2, r.iy, { align: 'c', color: ink });
    skriv(`${s.bilar.filter(iBoken).length}/${s.bilar.length}`, V.W / 2, r.iy + 11, { align: 'c', color: ink2 });
    const kol = 2, cw = Math.floor((r.iw - 4) / kol);
    s.bilar.forEach((m, i) => {
      const x = r.ix + (i % kol) * (cw + 4), y = r.iy + 24 + Math.floor(i / kol) * 52;
      rect(x, y, cw, 48, PAL.kontur); rect(x + 1, y + 1, cw - 2, 46, iBoken(m) ? PAL.gr0 : PAL.gr2);
      const L = Math.min(cw - 10, langdLiten(m) + 10), c = iBoken(m) ? bil(m, L).c : silhuett(m, L);
      bild(c, x + Math.round((cw - c.width) / 2), y + 32 - c.height);
      skriv(iBoken(m) ? T(BILAR[m].namn) : '???', x + cw / 2, y + 36, { align: 'c', color: iBoken(m) ? ink : PAL.ink3 });
      if (BILAR[m].special) bild(GR.ikon('stjarna'), x + 2, y + 2);
      if (iBoken(m)) skriv('×' + S.bok[m], x + cw - 3, y + 3, { align: 'r', color: ink2 });
    });
    const py = r.y + r.h - 58;
    const prisTxt = s.pris.typ === 'borste' ? T(['Full page: the Golden Brush (+20% tips, wider brush).', 'Full sida: Gyllene borsten (+20 % dricks, bredare borste).']) : T(['Full page: {0} coins.', 'Full sida: {0} mynt.'], tal(s.pris.mynt));
    stycke(S.sidor[sida] ? T(['Page complete! Reward collected.', 'Sidan är full! Belöningen är din.']) : prisTxt, r.ix, py, r.iw, { color: S.sidor[sida] ? PAL.filt3 : PAL.ora3, align: 'c' });
    const bw = Math.floor(r.iw / 2) - 2;
    knapp('bok_bak', r.ix, r.y + r.h - 32, bw, 22, '<', () => { d.sida = (sida + SIDOR.length - 1) % SIDOR.length; }, { farg: 'papp' });
    knapp('bok_fram', r.ix + bw + 4, r.y + r.h - 32, bw, 22, '>', () => { d.sida = (sida + 1) % SIDOR.length; }, { farg: 'papp' });
  },

  // ===== butiken (köp i appen) =====
  butik(d) {
    const maxH = V.H - V.top - V.bot - 30;
    const r0w = Math.min(244, V.W - 8), iw = r0w - 20, textB = iw - 84;
    const hojd = (k) => Math.max(46, 18 + wrap(T(KOP[k].text), textB).length * LINE + 6);
    const rader = KOPORDNING.slice().sort((a, b) => ager(a) - ager(b));
    const not = T(['No subscriptions and no ads. Everything can be earned with coins from normal play; purchases only make the road shorter.', 'Inga prenumerationer och ingen reklam. Allt går att tjäna ihop med mynt från vanligt spel; köpen gör bara vägen kortare.']);
    const total = rader.reduce((a, k) => a + hojd(k) + 4, 0) + 26 + wrap(not, iw).length * LINE + 4;
    const r = ram(r0w, Math.min(maxH, total + 34), T(['Shop', 'Butik']), { bandFarg: PAL.ora3 });
    const RR = rulla(r.ix - 2, r.iy + 4, r.iw + 4, r.h - 28, total);
    let y = r.iy + 4 + RR.dy;
    const kvar = H.startKvar?.() || 0;
    for (const k of rader) {
      const p = KOP[k], ag = ager(k), h = hojd(k);
      const mark = d.markera === k || p.basta || (k === 'startpaket' && kvar && !ag);
      rect(r.ix - 2, y, r.iw + 4, h, PAL.kontur); rect(r.ix - 1, y + 1, r.iw + 2, h - 2, mark ? PAL.gul0 : PAL.gr0); rect(r.ix - 1, y + 1, r.iw + 2, 1, PAL.vit);
      bild(kopIkon(k), r.ix + 2, y + 4);
      skriv(T(p.namn), r.ix + 18, y + 4, { color: ink });
      const tagg = k === 'startpaket' && kvar ? T(['{0} left', '{0} kvar'], timmar(kvar).replace(/ \d+ min$/, '')) : p.basta ? T(['Best value', 'Bäst värde']) : p.popular ? T(['Popular', 'Populärast']) : (k === 'lyxbox' && S.dag.n >= 3 && !ag) ? T(['New', 'Nytt']) : null;
      if (tagg && !ag) { const w = textW(tagg) + 6; rect(r.ix + r.iw - w, y + 3, w, 10, PAL.ora2); skriv(tagg, r.ix + r.iw - w / 2, y + 4, { align: 'c', color: PAL.vit }); }
      stycke(T(p.text), r.ix + 18, y + 16, textB, { color: ink2 });
      knapp('kop_' + k, r.ix + r.iw - 66, y + h - 26, 66, 22, ag ? T(['Owned', 'Köpt']) : pris(k), () => H.kop?.(k), { farg: ag ? 'gra' : 'gron', av: ag, ljud: null });
      y += h + 4;
    }
    knapp('aterstall', r.ix, y + 2, r.iw, 22, T(['Restore purchases', 'Återställ köp']), () => H.aterstall?.(), { farg: 'papp' });
    stycke(not, r.ix, y + 28, r.iw, { color: PAL.gr4, align: 'c' });
    rullaSlut(RR);
  },

  // ===== dagens gåva och svit =====
  gava(d, t) {
    const r = ram(232, 246, T(['Daily gift', 'Dagens gåva']), { bandFarg: PAL.ora3 });
    const dagIdx = S.gava.i % 7, klar = gavaKlar();
    const cw = Math.floor((r.iw - 6) / 4), ch = 48;
    GAVOR.forEach((gv, i) => {
      const x = r.ix + (i % 4) * (cw + 2) + (i >= 4 ? Math.floor(cw / 2) : 0), y = r.iy + Math.floor(i / 4) * (ch + 4);
      const nu = i === dagIdx;
      rect(x, y, cw, ch, PAL.kontur); rect(x + 1, y + 1, cw - 2, ch - 2, nu && klar ? PAL.gul0 : i < dagIdx ? PAL.gr2 : PAL.gr0);
      skriv(T(['Day {0}', 'Dag {0}'], i + 1), x + cw / 2, y + 3, { align: 'c', color: ink2 });
      const ik = gv.stor ? GR.ikon('gava') : GR.ikon('mynt');
      bild(ik, x + Math.floor((cw - ik.width) / 2), y + 15);
      skriv(tal(Math.round(gv.mynt * (1 + S.plats * 0.5))), x + cw / 2, y + 30, { align: 'c', color: ink });
      if (gv.stj) skriv('+' + gv.stj + '*', x + cw / 2, y + 39, { align: 'c', color: PAL.gul4 });
      if (i < dagIdx) bild(GR.ikon('bock'), x + cw - 13, y + 1);
      if (nu && klar && Math.floor(t * 3) % 2) guldRam(x + 1, y + 1, cw - 2, ch - 2, PAL.ora2);
    });
    let y = r.iy + 2 * (ch + 4) + 4;
    const sv = svitNu();
    skriv(T(['Streak: {0} days · +{1}% coins', 'Svit: {0} dagar · +{1} % mynt'], sv, Math.min(100, Math.max(0, sv - 1) * 10)), r.ix, y, { color: ink });
    y += 12;
    stycke(T(['A new gift waits every day you open the car wash. A missed day is forgiven.', 'En ny gåva väntar varje dag du öppnar biltvätten. En missad dag förlåts.']), r.ix, y, r.iw, { color: ink2 });
    knapp('ta_gava', r.ix, r.y + r.h - 36, r.iw, 26, klar ? T(['Take it', 'Ta den']) : T(['Come back tomorrow', 'Kom tillbaka i morgon']), () => { if (klar) { stang(); H.gava?.(); } }, { farg: klar ? 'ora' : 'gra', av: !klar, ljud: null });
  },
  // medan du var borta
  bort(d) {
    const res = d.res;
    const tim = Math.floor(res.sek / 3600), min = Math.floor(res.sek / 60) % 60;
    const forst = res.antal ? T(['You were away for {0} h {1} min. Your staff washed {2} cars.', 'Du var borta i {0} h {1} min. Personalen tvättade {2} bilar.'], tim, min, res.antal)
      : res.folk ? T(['You were away for {0} h {1} min.', 'Du var borta i {0} h {1} min.'], tim, min) : T(['Hire staff for your lanes and they will wash cars while you are away!', 'Anställ personal till gatorna, så tvättar de bilar medan du är borta!']);
    const kedja = res.kedja ? T(['Your other car washes earned {0}.', 'Dina andra biltvättar tjänade {0}.'], tal(res.kedja)) : '';
    const hText = wrap(forst, 196).length * LINE + (kedja ? wrap(kedja, 196).length * LINE + 4 : 0);
    const r = ram(220, 96 + hText, T(['The till is full!', 'Kassan är full!']), { stang: false, bandFarg: PAL.filt3 });
    let y = r.iy + 2;
    y += stycke(forst, r.ix, y, r.iw, { color: ink, align: 'c' }) + 4;
    if (res.summa) { const s = '+' + tal(res.summa), w = textW(s, 2) + 16, x0 = Math.round(V.W / 2 - w / 2); bild(mynt(), x0, y + 1); skriv(s, x0 + 16, y, { color: PAL.gul4, scale: 2 }); y += 20; }
    if (kedja) y += stycke(kedja, r.ix, y, r.iw, { color: PAL.filt3, align: 'c' }) + 4;
    knapp('bort_ok', r.ix + 30, r.y + r.h - 32, r.iw - 60, 22, res.folk ? T(['Collect', 'Ta emot']) : T(['To the staff', 'Till personalen']), () => { stang(); if (!res.folk) visa('personal'); }, { farg: 'gul' });
  },
  // dagens mål är nått
  dagklar(d, t) {
    const r = ram(220, 168, T(['Day {0} done!', 'Dag {0} klar!'], d.n), { stang: false, bandFarg: PAL.filt3 });
    let y = r.iy + 2;
    y += stycke(T(['You washed {0} cars today. The town is talking about your car wash!', 'Du tvättade {0} bilar i dag. Hela stan pratar om din biltvätt!'], d.bilar), r.ix, y, r.iw, { color: ink, align: 'c' }) + 6;
    const s = '+' + tal(d.mynt), w = textW(s, 2) + 16, x0 = Math.round(V.W / 2 - w / 2); bild(mynt(), x0, y + 1); skriv(s, x0 + 16, y, { color: PAL.gul4, scale: 2 }); y += 20;
    skriv(T(['+{0} stars', '+{0} stjärnor'], d.stj), V.W / 2, y, { align: 'c', color: PAL.gul4 }); y += 12;
    skriv(T(['Next goal: {0} cars', 'Nästa mål: {0} bilar'], d.nasta), V.W / 2, y, { align: 'c', color: ink2 });
    const F = [PAL.gul1, PAL.ora2, PAL.bla1, PAL.filt0];
    for (let i = 0; i < 24; i++) { const a = ((t * 0.5 + i * 0.37) % 1), x = Math.round(V.W / 2 + Math.sin(i * 2.3) * (40 + a * 70)), yy = Math.round(r.y + a * 90 - 20); rect(x, yy, 2, 1, F[i % 4]); }
    knapp('dag_ok', r.ix + 30, r.y + r.h - 32, r.iw - 60, 22, T(['Next day', 'Nästa dag']), () => { stang(); d.sedan?.(); }, { farg: 'gul' });
  },
  // en tvättad bil: kvittot (bara för specialbilar och nya modeller i Bilboken)
  nybil(d) {
    const m = d.modell, c = bil(m, Math.min(110, langdLiten(m) * 3)).c;
    const r = ram(220, 120 + c.height, d.titel, { stang: false, bandFarg: PAL.bla3 });
    bild(c, V.W / 2 - Math.floor(c.width / 2), r.iy + 4);
    stycke(d.text, r.ix, r.iy + c.height + 10, r.iw, { color: ink, align: 'c' });
    knapp('nybil_ok', r.ix + 30, r.y + r.h - 32, r.iw - 60, 22, T(['Nice!', 'Toppen!']), () => { stang(); d.sedan?.(); }, { farg: 'gul' });
  },

  // ===== kompisar =====
  vanner(d) {
    const r = ram(236, 290, T(['Friends', 'Kompisar']), { bandFarg: PAL.bla3 });
    const kod = H.minKod?.() || '······';
    skriv(T(['Your friend code', 'Din kompiskod']), V.W / 2, r.iy, { align: 'c', color: ink2 });
    skriv(String(kod).replace(/(\d{3})(\d{3})/, '$1 $2'), V.W / 2, r.iy + 11, { align: 'c', color: PAL.ora3, scale: 2 });
    const bw = Math.floor(r.iw / 2) - 2;
    knapp('bjud', r.ix, r.iy + 32, bw, 22, T(['Invite', 'Bjud in']), () => H.bjudIn?.(), { farg: 'gron', ikon: GR.ikon('dela') });
    knapp('laggtill', r.ix + bw + 4, r.iy + 32, bw, 22, T(['Add code', 'Lägg till']), () => ovanpa('kod', { s: '' }), { farg: 'papp' });
    let y = r.iy + 62;
    const lista = H.vanLista?.() || [];
    if (!lista.length) y += stycke(T(['No friends yet. Share your code and see who washes the most cars this week.', 'Inga kompisar än. Dela din kod, så ser du vem som tvättar flest bilar den här veckan.']), r.ix, y, r.iw, { color: ink2, align: 'c' });
    for (const v of lista.slice(0, 7)) {
      rad(r.ix - 2, y, r.iw + 4, 20);
      if (v.inne) rect(r.ix + 2, y + 7, 5, 5, PAL.filt2);
      skriv(v.namn, r.ix + 10, y + 6, { color: ink });
      skriv(T(['Place {0}', 'Plats {0}'], (v.rang || 1)), r.ix + r.iw - 2, y + 6, { align: 'r', color: v.idag ? PAL.filt3 : PAL.gr4 });
      y += 22;
    }
    const bw2 = Math.floor(r.iw / 2) - 2;
    knapp('topp_v', r.ix, r.y + r.h - 54, bw2, 18, T(['Top list', 'Topplista']), () => ovanpa('topp'), { farg: 'gul', ikon: GR.ikon('topp') });
    knapp('nollstall', r.ix + bw2 + 4, r.y + r.h - 54, bw2, 18, d.bek ? T(['Tap again', 'Tryck igen']) : T(['New code', 'Ny kod']), () => { if (!d.bek) { d.bek = true; return; } d.bek = false; H.nollstall?.(); }, { farg: d.bek ? 'ora' : 'gra' });
    knapp('fler_v', r.ix, r.y + r.h - 32, r.iw, 22, T(['More games from 8bitcat', 'Fler spel från 8bitcat']), () => ovanpa('fler'), { farg: 'bla', ikon: GR.ikon('fler') });
  },
  kod(d) {
    const r = ram(200, 240, T(['Friend code', 'Kompiskod']));
    const s = d.s || '';
    rect(r.ix, r.iy, r.iw, 22, PAL.gr2);
    skriv((s + '······'.slice(s.length)).replace(/(.{3})(.{3})/, '$1 $2'), V.W / 2, r.iy + 4, { align: 'c', color: ink, scale: 2 });
    const kw = Math.floor((r.iw - 8) / 3);
    ['1', '2', '3', '4', '5', '6', '7', '8', '9', '<', '0', 'OK'].forEach((tk, i) => {
      const x = r.ix + (i % 3) * (kw + 4), y = r.iy + 28 + Math.floor(i / 3) * 26;
      knapp('tk' + tk, x, y, kw, 22, tk, () => {
        if (tk === '<') d.s = s.slice(0, -1);
        else if (tk === 'OK') { if (s.length === 6) { H.laggTill?.(s); stang(); } }
        else if (s.length < 6) d.s = s + tk;
      }, { farg: tk === 'OK' ? (s.length === 6 ? 'gron' : 'gra') : 'papp' });
    });
  },
  topp() {
    const r = ram(236, 290, T(['Weekly top list', 'Veckans topplista']), { bandFarg: PAL.gul3 });
    const tp = H.topp?.();
    let y = r.iy;
    y += stycke(T(['Most cars washed this week.', 'Flest tvättade bilar den här veckan.']), r.ix + 4, y, r.iw - 8, { color: ink2, align: 'c' }) + 4;
    if (!tp) skriv(T(['Loading…', 'Hämtar …']), V.W / 2, y + 10, { align: 'c', color: PAL.gr4 });
    else {
      for (const e of (tp.topp || []).slice(0, 10)) {
        rad(r.ix - 2, y, r.iw + 4, 17, e.jag);
        skriv(`${e.plats}.`, r.ix + 2, y + 5, { color: ink2 });
        skriv(e.namn, r.ix + 18, y + 5, { color: ink });
        skriv(T(['{0} cars', '{0} bilar'], e.lager), r.ix + r.iw - 2, y + 5, { align: 'r', color: PAL.filt3 });
        y += 18;
      }
      if (!(tp.topp || []).length) y += stycke(T(['Nobody is on the list this week yet. Wash a car and be first!', 'Ingen står på listan den här veckan än. Tvätta en bil och bli först!']), r.ix, y, r.iw, { color: ink2, align: 'c' });
      if (tp.min) { y += 4; skriv(T(['You: place {0} of {1}', 'Du: plats {0} av {1}'], tp.min.plats, tp.antal), V.W / 2, y, { align: 'c', color: PAL.ora3 }); }
      if (tp.cachad) skriv(T(['(offline)', '(utan nät)']), V.W / 2, r.y + r.h - 22, { align: 'c', color: PAL.gr4 });
    }
  },

  // ===== menyn: inställningar och paus =====
  install() {
    const r = ram(232, 274, T(['Menu', 'Meny']));
    let y = r.iy;
    const bw = Math.floor(r.iw / 2) - 2;
    knapp('in_fortsatt', r.ix, y, r.iw, 22, T(['Continue', 'Fortsätt']), () => stang(), { farg: 'gron' });
    y += 26;
    const rader = [
      [['m', T(['Music', 'Musik']) + (S.ljud.musik > 0 ? ' ✓' : ' ✗'), () => H.vaxlaMusik?.()], ['l', T(['Sound', 'Ljud']) + (S.ljud.ljud > 0 ? ' ✓' : ' ✗'), () => H.vaxlaLjud?.()]],
      [['n', T(['Notifications', 'Notiser']) + (H.notisPa?.() ? ' ✓' : ' ✗'), () => H.vaxlaNotis?.()], ['s', sprakNamn(), () => ovanpa('sprak')]],
      [['g', T(['How to play', 'Så spelar man']), () => { stang(); H.guide?.(); }], ['a', T(['Restore', 'Återställ köp']), () => H.aterstall?.()]],
      [['b', T(['Rate the game', 'Betygsätt']), () => H.betyg?.()], ['f', T(['More games', 'Fler spel']), () => ovanpa('fler')]],
      [['i', T(['Privacy', 'Integritet']), () => H.lank?.('privacy')], ['h', T(['Support', 'Hjälp']), () => H.lank?.('support')]],
    ];
    for (const par of rader) { par.forEach(([id, s, f], i) => knapp('in_' + id, r.ix + i * (bw + 4), y, bw, 22, s, f, { farg: id === 'f' ? 'bla' : 'papp' })); y += 26; }
    knapp('in_kompisar', r.ix, y, r.iw, 22, T(['Friends', 'Kompisar']), () => ovanpa('vanner'), { farg: 'papp', ikon: GR.ikon('vanner') });
    y += 28;
    stycke(T(['Car Wash Tycoon collects anonymous statistics (no name, no tracking) to make the game better.', 'Car Wash Tycoon samlar anonym statistik (inget namn, ingen spårning) för att göra spelet bättre.']), r.ix, y, r.iw, { color: PAL.gr4, align: 'c' });
    skriv(H.versionsrad?.() || '', V.W / 2, r.y + r.h - 18, { align: 'c', color: PAL.gr4 });
  },
  sprak() {
    const r = ram(232, 48 + Math.ceil(SPRAKLISTA.length / 2) * 22, T(['Language', 'Språk']));
    const bw = Math.floor(r.iw / 2) - 2;
    SPRAKLISTA.forEach(([k, n], i) => knapp('sp_' + k, r.ix + (i % 2) * (bw + 4), r.iy + Math.floor(i / 2) * 22, bw, 20, n, () => bytSprak(k), { farg: k === SPRAK ? 'gul' : 'papp' }));
  },
  fler() {
    const r = ram(236, 300, T(['More games', 'Fler spel']), { bandFarg: PAL.bla3 });
    const lista = H.flerLista?.() || [];
    if (!lista.length) { skriv(T(['Loading…', 'Hämtar …']), V.W / 2, r.iy + 10, { align: 'c', color: PAL.gr4 }); return; }
    const RR = rulla(r.ix - 2, r.iy, r.iw + 4, r.h - 28, lista.length * 26);
    lista.forEach((a, i) => {
      const y = r.iy + i * 26 + RR.dy;
      rad(r.ix - 2, y, r.iw + 4, 24);
      if (a.bild?.complete && a.bild.naturalWidth) g.drawImage(a.bild, r.ix, y + 2, 20, 20); else rect(r.ix, y + 2, 20, 20, PAL.gr3);
      skriv(a.namn.length > 28 ? a.namn.slice(0, 27) + '…' : a.namn, r.ix + 26, y + 8, { color: ink });
      zon('fler_' + i, r.ix - 2, y, r.iw + 4, 24, () => H.oppnaApp?.(a));
    });
    rullaSlut(RR);
  },

  // ===== erbjudanden, notiser och belöningar =====
  erbjudande(d) {
    const k = d.k, p = KOP[k];
    const r = ram(226, 212, T(['Special offer', 'Erbjudande']), { bandFarg: PAL.ora3 });
    bild(kopIkon(k), V.W / 2 - 6, r.iy);
    skriv(T(p.namn), V.W / 2, r.iy + 16, { align: 'c', color: ink });
    let y = r.iy + 29;
    if (d.skal) y += stycke(d.skal, r.ix, y, r.iw, { color: PAL.ora3, align: 'c' }) + 3;
    stycke(T(p.text), r.ix, y, r.iw, { color: ink2, align: 'c' });
    if (d.kvar) skriv(T(['Offer ends in {0}', 'Erbjudandet slutar om {0}'], timmar(d.kvar())), V.W / 2, r.y + r.h - 70, { align: 'c', color: PAL.ora3 });
    knapp('erbj_kop', r.ix, r.y + r.h - 58, r.iw, 24, pris(k), () => H.kop?.(k), { farg: 'gron', ljud: null });
    knapp('erbj_nej', r.ix, r.y + r.h - 30, r.iw, 20, T(['Not now', 'Inte nu']), () => stang(), { farg: 'papp' });
  },
  notis() {
    const r = ram(224, 150, T(['Notifications?', 'Notiser?']), { stang: false });
    stycke(T(['Want a note when the till is full and today\'s special car is waiting? Friends can also cheer you on.', 'Vill du få veta när kassan är full och dagens specialbil väntar? Kompisar kan också heja på dig.']), r.ix, r.iy + 2, r.iw, { color: ink2, align: 'c' });
    knapp('notis_ja', r.ix, r.y + r.h - 58, r.iw, 24, T(['Yes please', 'Ja tack']), () => { stang(); H.notisJa?.(); }, { farg: 'gron' });
    knapp('notis_nej', r.ix, r.y + r.h - 30, r.iw, 20, T(['Not now', 'Inte nu']), () => { stang(); H.notisNej?.(); }, { farg: 'papp' });
  },
  beloning(d, t) {
    const ik = d.bild || GR.ikon(d.ikon || 'mynt');
    const tx = d.text || '', rader = wrap(tx, 190).length;
    const r = ram(214, 78 + ik.height + rader * LINE, d.titel || T(['Reward!', 'Belöning!']), { stang: false, bandFarg: PAL.gul3 });
    bild(ik, V.W / 2 - Math.floor(ik.width / 2), r.iy + 2);
    stycke(tx, r.ix, r.iy + ik.height + 8, r.iw, { color: ink, align: 'c' });
    const F = [PAL.gul1, PAL.ora2, PAL.bla1, PAL.filt0];
    for (let i = 0; i < 24; i++) { const a = ((t * 0.5 + i * 0.37) % 1), x = Math.round(V.W / 2 + Math.sin(i * 2.3) * (40 + a * 70)), y = Math.round(r.y + a * 90 - 20); rect(x, y, 2, 1, F[i % 4]); }
    knapp('ok_bel', r.ix + 30, r.y + r.h - 30, r.iw - 60, 20, d.knapp || T(['Nice!', 'Toppen!']), () => { stang(); d.sedan?.(); }, { farg: 'gul' });
  },
  info(d) {
    const rader = wrap(d.text || '', 190).length;
    const r = ram(214, 68 + rader * LINE, d.titel || '', { stang: false });
    stycke(d.text || '', r.ix, r.iy + 2, r.iw, { color: ink, align: 'c' });
    knapp('ok_info', r.ix + 30, r.y + r.h - 30, r.iw - 60, 20, d.knapp || 'OK', () => { stang(); d.sedan?.(); }, { farg: 'gul' });
  },
};
