// Car Wash Tycoon – veckans utmaning (rapporten ns5): tre mål för veckan (måndag–söndag), valda bland det spelaren kan
// göra just nu. Klarar spelaren alla tre får hen ett Glansmärke (+10 % mynt för alltid, samma som när en kedja säljs).
// Målen visas under skrivplattan tillsammans med dagens uppdrag, och veckans topplista har en rad som leder dit.
import { S, spara, veckaNu, omr, rusningOppen } from './lager.js';
import { LINJEID } from './data.js';

export const UTMANING_DAG = 3;
// varje sorts mål: hur många som behövs och när det går att välja
const SORT = {
  bilar: { mal: 150, kan: () => true },
  dag: { mal: 7, kan: () => true },
  uppdrag: { mal: 4, kan: () => true },
  rusning: { mal: 3, kan: () => rusningOppen() },
  guld: { mal: 3, kan: () => S.tvattade >= 30 },
  stam: { mal: 5, kan: () => S.tvattade >= 12 },
  linje: { mal: 15, kan: () => LINJEID.some((k) => omr(k) > 0) },
};
export const UTMANING_TEXT = {
  bilar: ['Wash {0} cars', 'Tvätta {0} bilar'],
  dag: ['Finish {0} days', 'Klara {0} dagar'],
  uppdrag: ['Finish {0} orders', 'Klara {0} uppdrag'],
  rusning: ['Start {0} rush hours', 'Starta {0} rusningar'],
  guld: ['Wash {0} golden cars', 'Tvätta {0} guldbilar'],
  stam: ['Get {0} visits from regulars', 'Få {0} besök av stamkunder'],
  linje: ['Wash {0} vehicles on the lines', 'Tvätta {0} fordon på linjerna'],
};
// veckans mål: skapas första gången de behövs en ny vecka. Alltid bilar, och två till bland de övriga som går nu.
export function utmaningen() {
  if (S.dag.n < UTMANING_DAG || !S.guide.klar) return null;
  const v = veckaNu();
  if (!S.utmaning || S.utmaning.vecka !== v) {
    const ovriga = Object.keys(SORT).filter((k) => k !== 'bilar' && SORT[k].kan()).sort(() => Math.random() - 0.5).slice(0, 2);
    S.utmaning = { vecka: v, mal: ['bilar', ...ovriga].map((typ) => ({ typ, mal: SORT[typ].mal, n: 0, klar: false })), pris: false };
    spara();
  }
  return S.utmaning;
}
export const utmaningKvar = () => { const u = utmaningen(); return !!u && !u.pris; };
export const utmaningKlara = () => (utmaningen()?.mal || []).filter((m) => m.klar).length;
// något hände som kan räknas: svarar med målen som blev klara nu och om hela utmaningen blev klar (då har priset getts)
export function raknaUtmaning(typ, n = 1) {
  const u = utmaningen();
  if (!u || u.pris) return { klara: [], allt: false };
  const klara = [];
  for (const m of u.mal) {
    if (m.typ !== typ || m.klar) continue;
    m.n = Math.min(m.mal, m.n + n);
    if (m.n >= m.mal) { m.klar = true; klara.push(m); }
  }
  const allt = u.mal.every((m) => m.klar);
  if (allt) { u.pris = true; S.franchise.marken = (S.franchise.marken || 0) + 1; }
  if (klara.length || u.mal.some((m) => m.typ === typ)) spara();
  return { klara, allt };
}
