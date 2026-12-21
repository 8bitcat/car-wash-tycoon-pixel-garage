// Car Wash Tycoon – genomkörningslinjerna (Carl 21 dec): Storlinjen under utfarten (bussar, lastbilar, spårvagnar,
// skördetröskor på Landsvägen och flygplan i hangaren på nivå 4) och Båttvätten i Hamnens kanal (motorbåtar,
// segelbåtar, fiskebåtar). Fordonen kommer in från vänster, väntar vid ljuset, åker in mitt i hallen eller till
// bryggan, tvättas (skum, skrubb, sköljning, glans) och åker ut åt höger. Allt körs i fabrikens takt (även i __sim).
import { L, F, K } from './fabrik.js';
import { S, omr, kundFaktor, saltdagNu, ager } from './lager.js';
import { BILAR, LINJER, BATAR, STOR_SEK, STOR_FART, TID_F, DEPA_FART } from './data.js';
import { bilOvan } from './bilar.js';

let H = {};
export const storHandelser = (h) => { H = h; };
let nr = 0;
const lang = (m) => Math.round(36 * Math.sqrt(BILAR[m].f));

function linje(cfg) {
  const LI = { ...cfg, nasta: 3 };
  const lista = () => F[cfg.nyckel];
  // fordonen som kommer på den här nivån och platsen; det nyaste (högsta nivån) kommer lite oftare
  LI.valj = (n) => {
    const ok = cfg.modeller.filter((m) => BILAR[m][cfg.niva] <= n && (BILAR[m].bara == null || BILAR[m].bara === S.plats));
    const vikt = ok.map((m) => (BILAR[m][cfg.niva] === n && n > 1 ? 2 : 1));
    let r = Math.random() * vikt.reduce((a, b) => a + b, 0);
    for (let i = 0; i < ok.length; i++) { r -= vikt[i]; if (r <= 0) return ok[i]; }
    return ok[0];
  };
  LI.sek = (m, n = omr(cfg.nyckel)) => (cfg.bas * BILAR[m].f * TID_F) / (cfg.fartNiva[Math.max(0, n - 1)] * (1 + omr('rast') * 0.1) * (cfg.nyckel === 'buss' && ager('bussdepa') ? DEPA_FART : 1));
  LI.iHallen = () => lista().find((b) => b.fas === 'in' || b.fas === 'jobb');
  LI.ljus = () => { const b = LI.iHallen(); return !b || b.fas === 'in' ? 'gron' : b.arbete > 0.82 ? 'gul' : 'rod'; };
  LI.uppdatera = (dt) => {
    const n = omr(cfg.nyckel), li = lista();
    if (!n || (cfg.plats != null && cfg.plats !== S.plats)) { li.length = 0; return; }
    const y = cfg.y();
    LI.nasta -= dt;
    // nästa fordon kommer först när det i hallen är mer än halvvägs (rapporten na1), så att kön inte står länge vid kanten
    const halv = !li.some((b) => b.fas === 'in' || (b.fas === 'jobb' && b.arbete < 0.5));
    if (LI.nasta <= 0 && halv) {
      LI.nasta = (cfg.takt * TID_F / Math.sqrt(kundFaktor())) * (0.75 + Math.random() * 0.5);
      if (li.filter((b) => b.fas === 'kommer' || b.fas === 'vantar').length < 1) {
        const m = LI.valj(n), l = lang(m);
        li.push({ id: cfg.nyckel + (++nr), modell: m, linje: cfg.nyckel, x: -l / 2 - 8, y, rikt: 'hoger', fas: 'kommer', arbete: 0, l,
          lera: BILAR[m].lera, salt: saltdagNu(), skum: 0, vat: 0, glans: 0, vantat: 0, t: 0, special: false, guld: false, betalt: false });
      }
    }
    const inne = LI.iHallen();
    const blockar = li.some((b) => b.fas === 'ut' && b.x - b.l / 2 < cfg.mitt + 6);
    for (const b of li) {
      b.y = y; b.t += dt;
      const fart = cfg.fart(BILAR[b.modell].typ);
      if (b.fas === 'kommer' || b.fas === 'vantar') {
        if (mot(b, cfg.ljusX - b.l / 2 - 2, fart, dt)) b.fas = 'vantar';
        if (b.fas === 'vantar') b.vantat += dt;
        if (b.fas === 'vantar' && !inne && !blockar) { b.fas = 'in'; H.in?.(b); }
        continue;
      }
      if (b.fas === 'in') { if (mot(b, cfg.mitt, fart * 0.8, dt)) { b.fas = 'jobb'; b.arbete = 0; b.t = 0; } continue; }
      if (b.fas === 'jobb') {
        b.arbete = Math.min(1, b.arbete + dt / LI.sek(b.modell, n));
        vard(b, b.arbete);
        if (b.arbete >= 1) { b.glans = 1; b.vat = 0; b.fas = 'ut'; b.betalt = true; H.klar?.(b); }
        continue;
      }
      if (b.fas === 'ut' && mot(b, K.W + b.l / 2 + 10, fart, dt)) b.borta = true;
    }
    for (let i = li.length - 1; i >= 0; i--) if (li[i].borta) li.splice(i, 1);
  };
  LI.hjalp = (b) => { if (!b || b.fas !== 'jobb') return false; b.arbete = Math.min(1, b.arbete + 0.06); b.hjalp = 0.25; return true; };
  return LI;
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

// linjerna (Carl 21 dec: «stor linjen ska vara uppdelad över alla olika»): en egen rad per fordonsslag under
// utfarten, alla med hallen från x 44 till 180; fordonen kör i y = linjens y + 48
export const SL = { x0: 44, x1: 180, mitt: 112, ljusX: 38 };
const FART = { sparvagn: 30, pendel: 30, godstag: 28, flyg: 26, trosk: 24 };
export const LIN = Object.fromEntries(LINJER.map((l) => [l.k, linje({ nyckel: l.k, niva: l.k, modeller: l.modeller, y: () => (L.lin[l.k] ?? L.stor) + 48, mitt: SL.mitt, ljusX: SL.ljusX,
  bas: STOR_SEK, fartNiva: STOR_FART, takt: l.takt, fart: (typ) => FART[typ] || 38 })]));
// Båttvätten: kanalen i Hamnen, båtarna glider i y = bat + 38 och stannar vid bryggan mitt på
export const BL = { x0: 56, x1: 172, mitt: 114, y: () => L.bat + 38, ljusX: 40 };
export const BAT = linje({ nyckel: 'bat', niva: 'bat', plats: 2, modeller: BATAR, y: BL.y, mitt: BL.mitt, ljusX: BL.ljusX, bas: 5, fartNiva: [1, 1.6], takt: 18,
  fart: () => 20 });

export function uppdateraStor(dt) { for (const l of Object.values(LIN)) l.uppdatera(dt); BAT.uppdatera(dt); }
// för ritningen: fordonets bild åt höger
export const storBild = (b) => bilOvan(b.modell, 'hoger');
