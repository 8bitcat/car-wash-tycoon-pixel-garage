// Car Wash Tycoon – kön och gatorna med personal. Kunderna kör in i kön, väntar (tålamodet syns) och kör iväg om de
// får vänta för länge eller om kön är full. Gatorna med personal tar nästa bil ur kön och tvättar själva.
// Spelarens egen box (tvatt.js) tar bilen längst fram när den blir ledig.
import { PLATSER, BILAR, KO_MAX } from './data.js';
import { S, kundFaktor, talamod, bemanning, autoSek, autoBetalt, specialIdag } from './lager.js';

export const GA = { ko: [], gator: [], nasta: 1.5, paus: false, gick: 0, fullT: 0 };
let H = {};
export const garageHandelser = (h) => { H = h; };
let nr = 0;

function nyKund(special = false) {
  const p = PLATSER[S.plats];
  let modell = p.bilar[Math.floor(Math.random() * p.bilar.length)];
  if (special) modell = specialIdag().modell;
  const vaxAndel = 0.3 + S.plats * 0.08;
  return { id: ++nr, modell, bestall: special || Math.random() < vaxAndel ? 'vax' : 'tvatt', special, vantat: 0, talamod: talamod() * (0.85 + Math.random() * 0.3), x: null, arg: 0 };
}
// guiden och starten: en bestämd första bil (den leriga pickupen som vill ha Tvätt + Vax)
export function forstaKund() { const k = nyKund(); k.modell = 0; k.bestall = 'vax'; k.talamod = 9999; return k; }
export function laggIKo(k) { GA.ko.push(k); }
export const koLangd = () => GA.ko.length;
export function taFranKo() { return GA.ko.shift() || null; }

export function uppdateraGarage(dt, o = {}) {
  // gatorna: lika många som det finns bemanning för (gata 2…)
  const bem = bemanning();
  while (GA.gator.length < bem.length) GA.gator.push({ fas: 'tom', t: 0, tid: 1, bil: null });
  GA.gator.length = bem.length;
  // nya kunder
  if (!GA.paus) {
    GA.nasta -= dt;
    if (GA.nasta <= 0) {
      const p = PLATSER[S.plats];
      GA.nasta = (p.takt / kundFaktor()) * (0.7 + Math.random() * 0.6);
      const sp = specialIdag(), harSp = GA.ko.some((k) => k.special) || o.specialIBox;
      const kund = nyKund(!sp.klar && !harSp && S.tvattade >= 3 && Math.random() < 0.25);
      if (GA.ko.length >= KO_MAX) { GA.gick++; S.gick++; H.full?.(kund); }
      else { GA.ko.push(kund); H.ny?.(kund); }
    }
  }
  // tålamodet
  for (const k of GA.ko) {
    if (k.special) continue;
    k.vantat += dt;
    if (k.vantat > k.talamod) k.arg = 1;
  }
  const gick = GA.ko.filter((k) => k.arg);
  if (gick.length) { GA.ko = GA.ko.filter((k) => !k.arg); for (const k of gick) { GA.gick++; S.gick++; H.gick?.(k); } }
  if (GA.ko.length >= KO_MAX) GA.fullT += dt; else GA.fullT = 0;
  // gatorna med personal
  bem.forEach((b, i) => {
    const ga = GA.gator[i];
    ga.namn = b.namn;
    ga.t += dt;
    if (ga.fas === 'tom') {
      if (b.namn && GA.ko.length && !o.guide) { const k = GA.ko.findIndex((x) => !x.special); if (k >= 0) { ga.bil = GA.ko.splice(k, 1)[0]; ga.fas = 'in'; ga.t = 0; ga.tid = autoSek(b.namn, BILAR[ga.bil.modell].f); } }
    } else if (ga.fas === 'in') { if (ga.t > 0.7) { ga.fas = 'tvatt'; ga.t = 0; } }
    else if (ga.fas === 'tvatt') {
      if (ga.t >= ga.tid) { ga.fas = 'ut'; ga.t = 0; H.autoKlar?.(ga.bil, autoBetalt(ga.bil.modell), i); }
    } else if (ga.fas === 'ut') { if (ga.t > 0.6) { ga.fas = 'tom'; ga.t = 0; ga.bil = null; } }
  });
}
// tålamodet som andel kvar (1 = nyss kommen, 0 = går nu)
export const talamodKvar = (k) => (k.special ? 1 : Math.max(0, 1 - k.vantat / k.talamod));
