// Car Wash Tycoon – uppdrag från företag (rapporten ns1): varje dag (telefonens datum) ringer 1–2 företag i Glimmersby,
// t.ex. «Taxibolaget: tvätta 5 × Stadstaxi» eller «Stadsbussarna: tvätta 3 fordon på busslinjen». Ett klart uppdrag
// betalar två gånger bilarnas pris extra (alltså tre gånger allt som allt) och ger stjärnor. Uppdragen gäller till
// midnatt och byts när spelaren flyttar till en annan plats, eftersom bilarna där är andra.
import { S, idag, spara, omr, bilPris } from './lager.js';
import { PLATSER, LINJER } from './data.js';

export const UPPDRAG_DAG = 3;                         // från dag 3, när guiden är klar
const STJ = { modell: 10, linje: 15 };
// företaget som ringer: ett per bilmodell på platserna och ett per linje
export const FTG_MODELL = [
  ['Hillside Farm', 'Backagården'], ['Home Care', 'Hemtjänsten'], ['Car Rental', 'Hyrbilsfirman'], ['Taxi Company', 'Taxibolaget'],
  ['School Run', 'Skolskjutsen'], ['The Bakery', 'Bageriet'], ['Harbour Company', 'Hamnbolaget'], ['Fish Market', 'Fiskhallen'],
  ['Rally Club', 'Rallyklubben'], ['Beach Club', 'Strandklubben'], ['Grand Hotel', 'Grand Hotell'], ['Car Dealer', 'Bilhandlaren'],
];
export const FTG_LINJE = {
  buss: ['City Buses', 'Stadsbussarna'], last: ['Glimmersby Freight', 'Glimmersby Frakt'], sparv: ['Tramways', 'Spårvägen'],
  tag: ['Railways', 'Järnvägen'], flyg: ['Glimmersby Airport', 'Glimmersby flygplats'],
};
export const LINJENAMN = {
  buss: ['bus line', 'busslinjen'], last: ['truck line', 'lastbilslinjen'], sparv: ['tram line', 'spårvagnslinjen'],
  tag: ['train line', 'tåglinjen'], flyg: ['airplane hangar', 'flyghangaren'],
};
const LINJE_MAL = { buss: 3, last: 3, sparv: 2, tag: 2, flyg: 2 };

const slump = (a) => a[Math.floor(Math.random() * a.length)];
function modellUppdrag(m) {
  const mal = Math.min(8, 4 + Math.floor(S.dag.n / 8));
  return { typ: 'modell', k: m, mal, n: 0, mynt: Math.round(mal * bilPris(m) * 2), stj: STJ.modell, klar: false };
}
function linjeUppdrag(k) {
  const mal = LINJE_MAL[k], m = LINJER.find((l) => l.k === k).modeller[0];
  return { typ: 'linje', k, mal, n: 0, mynt: Math.round(mal * bilPris(m) * 2), stj: STJ.linje, klar: false };
}
// dagens uppdrag: skapas första gången de behövs en ny dag (eller på en ny plats)
export function uppdragIdag() {
  if (S.dag.n < UPPDRAG_DAG || !S.guide.klar) return [];
  const d = idag();
  if (!S.uppdrag || S.uppdrag.dag !== d || S.uppdrag.plats !== S.plats) {
    const bilar = PLATSER[S.plats].bilar.filter((m) => FTG_MODELL[m]), lista = [];
    const forsta = slump(bilar);
    lista.push(modellUppdrag(forsta));
    const linjer = LINJER.map((l) => l.k).filter((k) => omr(k) > 0);
    if (linjer.length) lista.push(linjeUppdrag(slump(linjer)));
    else if (S.dag.n >= 6) lista.push(modellUppdrag(slump(bilar.filter((m) => m !== forsta))));
    S.uppdrag = { dag: d, plats: S.plats, lista, sedd: false };
    spara();
  }
  return S.uppdrag.lista;
}
export const uppdragOppna = () => uppdragIdag().filter((u) => !u.klar);
export const uppdragNya = () => uppdragIdag().length > 0 && !S.uppdrag.sedd;
export function uppdragSedda() { if (S.uppdrag && !S.uppdrag.sedd) { S.uppdrag.sedd = true; spara(); } }
export const ftgNamn = (u) => (u.typ === 'linje' ? FTG_LINJE[u.k] : FTG_MODELL[u.k]);
// en tvättad bil eller ett tvättat fordon räknas på de uppdrag den passar. Svarar med uppdragen den räknades på,
// och vilka av dem som blev klara just nu (belöningen ges av den som anropar).
export function raknaUppdrag(b) {
  const traff = [], klara = [];
  for (const u of uppdragIdag()) {
    if (u.klar) continue;
    const passar = u.typ === 'linje' ? b.linje === u.k : !b.linje && b.modell === u.k;
    if (!passar) continue;
    u.n++; traff.push(u);
    if (u.n >= u.mal) { u.klar = true; klara.push(u); }
  }
  if (traff.length) spara();
  return { traff, klara };
}
