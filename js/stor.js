// Car Wash Tycoon – Storlinjen (Carl 21 dec: «en ny bana eller linje som kan ta emot bussar, sen lastbilar och
// spårvagnar»). En lång tvätthall under utfarten där fordonen kör igenom från vänster till höger: de kommer in från
// kanten, väntar vid rödljuset, kör in mitt i hallen, tvättas (skum, skrubb, sköljning, glans) och kör ut åt höger.
// Nivå 1 tar bussar, nivå 2 även lastbilar och nivå 3 spårvagnar på räls. Allt körs i fabrikens takt (även i __sim).
import { L, F, K } from './fabrik.js';
import { omr, kundFaktor } from './lager.js';
import { BILAR, STORA, STOR_SEK, STOR_FART, STOR_TAKT, TID_F } from './data.js';
import { bilOvan } from './bilar.js';

// var sakerna ligger: hallen från x 44 till 180, fordonen kör i y = stor + 48
export const SL = { x0: 44, x1: 180, mitt: 112, y: () => L.stor + 48, ljusX: 38 };
let H = {};
export const storHandelser = (h) => { H = h; };
let nr = 0, nasta = 3;

const lang = (m) => Math.round(36 * Math.sqrt(BILAR[m].f));
// fordonen som kommer på den här nivån; spårvagnen kommer oftare när rälsen är lagd
function valjModell(n) {
  const ok = STORA.filter((m) => BILAR[m].stor <= n);
  const vikt = ok.map((m) => (BILAR[m].stor === 3 ? 2 : 1));
  let r = Math.random() * vikt.reduce((a, b) => a + b, 0);
  for (let i = 0; i < ok.length; i++) { r -= vikt[i]; if (r <= 0) return ok[i]; }
  return ok[0];
}
// hur länge tvätten tar: större fordon tar längre tid, varje nivå går fortare och personalrummet hjälper
export const storSek = (m, n = omr('stor')) => (STOR_SEK * BILAR[m].f * TID_F) / (STOR_FART[Math.max(0, n - 1)] * (1 + omr('rast') * 0.1));

function ny(n) {
  const m = valjModell(n), l = lang(m);
  return { id: 'S' + (++nr), modell: m, stor: true, x: -l / 2 - 8, y: SL.y(), rikt: 'hoger', fas: 'kommer', arbete: 0, l,
    lera: BILAR[m].lera, skum: 0, vat: 0, glans: 0, vantat: 0, t: 0, special: false, guld: false, betalt: false };
}
// fordonet i hallen (inne, på väg in eller tvättas) och den som väntar vid ljuset
export const iHallen = () => F.stor.find((b) => b.fas === 'in' || b.fas === 'jobb');
export function storLjus() {
  const b = iHallen();
  if (!b) return 'gron';
  if (b.fas === 'in') return 'gron';
  return b.arbete > 0.82 ? 'gul' : 'rod';
}
// fordonets utseende under tvätten: skum och skrubb, sköljning och sist glans
function vard(b, p) {
  const l0 = BILAR[b.modell].lera;
  if (p < 0.55) { b.lera = l0 * (1 - p / 0.55); b.skum = Math.min(1, p * 3); }
  else if (p < 0.85) { b.lera = 0; b.skum = Math.max(0, 1 - (p - 0.55) / 0.25); b.vat = Math.min(1, (p - 0.55) * 5); }
  else { b.skum = 0; b.vat = Math.max(0, 1 - (p - 0.85) / 0.15); b.glans = Math.min(1, (p - 0.85) / 0.15); }
}
function mot(b, x, fart, dt) {
  const d = x - b.x, v = fart * dt;
  if (Math.abs(d) <= v) { b.x = x; return true; }
  b.x += Math.sign(d) * v;
  return false;
}
export function uppdateraStor(dt) {
  const n = omr('stor');
  if (!n) { F.stor.length = 0; return; }
  const y = SL.y();
  nasta -= dt;
  if (nasta <= 0) {
    nasta = (STOR_TAKT * TID_F / Math.sqrt(kundFaktor())) * (0.75 + Math.random() * 0.5);
    if (F.stor.filter((b) => b.fas === 'kommer' || b.fas === 'vantar').length < 1) F.stor.push(ny(n));
  }
  const inne = iHallen();
  // den som är ute ur hallen men vars bakdel fortfarande är inne: nästa får vänta
  const blockar = F.stor.some((b) => b.fas === 'ut' && b.x - b.l / 2 < SL.mitt + 6);
  for (const b of F.stor) {
    b.y = y; b.t += dt;
    const sparv = BILAR[b.modell].typ === 'sparvagn', fart = sparv ? 30 : 38;
    if (b.fas === 'kommer' || b.fas === 'vantar') {
      // fram till ljuset: fronten stannar vid stopplinjen
      const stopp = SL.ljusX - b.l / 2 - 2;
      if (mot(b, stopp, fart, dt)) b.fas = 'vantar';
      if (b.fas === 'vantar') b.vantat += dt;
      if (b.fas === 'vantar' && !inne && !blockar) { b.fas = 'in'; H.in?.(b); }
      continue;
    }
    if (b.fas === 'in') { if (mot(b, SL.mitt, fart * 0.8, dt)) { b.fas = 'jobb'; b.arbete = 0; b.t = 0; } continue; }
    if (b.fas === 'jobb') {
      b.arbete = Math.min(1, b.arbete + dt / storSek(b.modell, n));
      vard(b, b.arbete);
      if (b.arbete >= 1) { b.glans = 1; b.vat = 0; b.fas = 'ut'; b.betalt = true; H.klar?.(b); }
      continue;
    }
    if (b.fas === 'ut') { if (mot(b, K.W + b.l / 2 + 10, fart, dt)) b.borta = true; }
  }
  for (let i = F.stor.length - 1; i >= 0; i--) if (F.stor[i].borta) F.stor.splice(i, 1);
}
// ett tryck på fordonet i hallen: spelaren hjälper till som i de andra hallarna
export function hjalpStor(b) {
  if (!b || b.fas !== 'jobb') return false;
  b.arbete = Math.min(1, b.arbete + 0.06); b.hjalp = 0.25;
  return true;
}
export const storBild = (b) => bilOvan(b.modell, 'hoger');
