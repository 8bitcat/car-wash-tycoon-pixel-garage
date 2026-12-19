// Car Wash Tycoon – det som sparas (localStorage) och ekonomin: mynt, stjärnor, platser, utrustning, gator, personal,
// dagens mål, Bilboken, gåvor och köp.
import { PLATSER, BILAR, UTR, GATOR, PERSONAL, TRANING, KOP, GAVOR, AUTO_SEK, AUTO_BETALT, TALAMOD, BORTA_MAX_H, KEDJA_PER_MIN, SIDOR, dagMal } from './data.js';

const NYCKEL = 'carwash.spar';
const DAG = 864e5;

function ny() {
  return {
    v: 1, skapad: Date.now(), mynt: 100,
    plats: 0, platser: [0],                 // platsen man står på och de som är öppnade
    stj: [0, 0, 0, 0, 0],                    // stjärnor per plats (öppnar nästa)
    utr: {},                                 // utrustning: nyckel → nivå (0 = inte köpt)
    gator: 1,                                // antal köpta gator (1 = bara din egen)
    personal: {},                            // anställda: namn → nivå
    dag: { n: 1, bilar: 0 },                 // dagens mål (skiftet)
    bok: {},                                 // Bilboken: modell → antal tvättade
    sidor: {},                               // Bilbokens fulla sidor: index → tid
    borste: false,                           // den gyllene borsten (första sidan)
    special: { dag: '', klar: false, modell: -1 },
    tvattade: 0, auto: 0, intakt: 0, gick: 0, vecka: { v: '', n: 0 },
    gava: { i: 0, sista: '' }, svit: { n: 0, sista: '', bast: 0, forlat: '' },
    borta: Date.now(),
    kop: { own: {}, tx: [] }, erbj: { start: 0, startSedd: false, gata: false, gyllene: false },
    guide: { steg: 0, del: 0, klar: false },
    dagar: [], sessioner: 0, nick: '', ljud: { musik: 0.7, ljud: 1 }, sett: {},
    ab: Math.random() < 0.5 ? 'a' : 'b',     // G4: A/B-variant per installation (b får Startpaketet redan i session 2)
  };
}
function lasIn() {
  try {
    const s = JSON.parse(localStorage.getItem(NYCKEL) || 'null');
    if (s && s.v === 1) {
      const b = ny();
      for (const k of Object.keys(b)) if (s[k] === undefined) s[k] = b[k];
      for (const k of ['dag', 'special', 'vecka', 'gava', 'svit', 'kop', 'erbj', 'guide', 'ljud', 'utr', 'personal', 'bok', 'sidor', 'sett']) s[k] = { ...b[k], ...(s[k] || {}) };
      return s;
    }
  } catch { /* trasig sparning: börja om */ }
  return null;
}
const lasad = typeof localStorage === 'undefined' ? null : lasIn();
export const S = lasad || ny();
export const nySpelare = !lasad;
let sparTimer = 0;
export function spara(direkt = false) {
  const gor = () => { try { localStorage.setItem(NYCKEL, JSON.stringify(S)); } catch { /* fullt */ } };
  if (direkt) { clearTimeout(sparTimer); gor(); return; }
  clearTimeout(sparTimer); sparTimer = setTimeout(gor, 300);
}
if (typeof window !== 'undefined') window.addEventListener?.('pagehide', () => { S.borta = Date.now(); spara(true); });

// ---------- dagar (telefonens lokala datum) ----------
export const idag = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dagSkillnad = (a, b) => Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / DAG);
export function markeraDag() {
  const d = idag();
  if (!S.dagar.includes(d)) { S.dagar.push(d); if (S.dagar.length > 60) S.dagar.shift(); }
  S.sessioner++;
  spara();
}
export const speldagar = () => S.dagar.length;
export function veckaNu(d = new Date()) { const x = new Date(d); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return idag(x.getTime()); }

// ---------- svit: dagar i rad med dagens gåva. En missad dag förlåts (men bara en i taget). ----------
export function svitNu() {
  if (!S.svit.sista) return 0;
  return dagSkillnad(S.svit.sista, idag()) <= 2 ? S.svit.n : 0;
}
function svitIdag() {
  const d = idag();
  if (S.svit.sista === d) return;
  const gap = S.svit.sista ? dagSkillnad(S.svit.sista, d) : 99;
  if (gap === 1) S.svit.n += 1;
  else if (gap === 2 && S.svit.forlat !== S.svit.sista) { S.svit.n += 1; S.svit.forlat = d; }
  else S.svit.n = 1;
  S.svit.sista = d; S.svit.bast = Math.max(S.svit.bast, S.svit.n);
}
export const gavaKlar = () => S.gava.sista !== idag();
export function taGava() {
  if (!gavaKlar()) return null;
  svitIdag();
  const gv = GAVOR[S.gava.i % GAVOR.length], bonus = 1 + Math.min(1, Math.max(0, svitNu() - 1) * 0.1);
  const mynt = Math.round(gv.mynt * bonus * (1 + S.plats * 0.5));
  S.mynt += mynt;
  if (gv.stj) S.stj[S.plats] += gv.stj;
  S.gava.i++; S.gava.sista = idag();
  spara(true);
  return { mynt, stj: gv.stj || 0 };
}

// ---------- köp ----------
export const ager = (k) => !KOP[k]?.forbruk && (!!S.kop.own[k] || (['gyllene', 'extragata', 'lyxbox'].includes(k) && !!S.kop.own.allt));
export const myntFaktor = () => (ager('gyllene') ? 2 : 1);
export function geMynt(n) { S.mynt += Math.round(n); S.intakt += Math.max(0, Math.round(n)); spara(); }
export function geProdukt(k) {
  const p = KOP[k];
  if (!p) return false;
  if (p.forbruk) { S.mynt += p.mynt; S.kop.antal = (S.kop.antal || 0) + 1; spara(true); return true; }
  const forst = !S.kop.own[k];
  S.kop.own[k] = Date.now();
  if (forst && p.mynt) S.mynt += p.mynt;
  if (k === 'startpaket') {
    if (!S.personal.majken) S.personal.majken = 1;
    if (S.gator < 2) S.gator = 2;
    S.utr.skum = Math.max(1, S.utr.skum || 0);
  }
  if ((k === 'extragata' || k === 'allt') && !S.personal.kalle) S.personal.kalle = 1;
  spara(true);
  return true;
}

// ---------- platser och stjärnor ----------
export const plats = () => PLATSER[S.plats];
export const platsPris = () => plats().pris;
export const nastaPlats = () => PLATSER[S.plats + 1] || null;
export const platsOppen = (i) => S.platser.includes(i);
export const kanFlytta = () => { const n = nastaPlats(); return !!n && S.stj[S.plats] >= n.stj && S.mynt >= n.kost; };
export function flytta() {
  const n = nastaPlats();
  if (!n || S.stj[S.plats] < n.stj || S.mynt < n.kost) return false;
  S.mynt -= n.kost; S.plats++; if (!S.platser.includes(S.plats)) S.platser.push(S.plats);
  spara(true);
  return true;
}
// gå tillbaka till en plats man redan öppnat (kedjan)
export function bytPlats(i) { if (!platsOppen(i) || i === S.plats) return false; S.plats = i; spara(true); return true; }
export function geStj(n) { S.stj[S.plats] += n; spara(); }
// kedjan: de andra öppnade platserna tjänar lite per minut
export const kedjaPerMin = () => S.platser.filter((i) => i !== S.plats).reduce((a, i) => a + PLATSER[i].pris * KEDJA_PER_MIN, 0) * myntFaktor();

// ---------- utrustning ----------
export const niva = (k) => S.utr[k] || 0;
export const utrMax = (k) => UTR[k].kost.length;
export const utrKost = (k) => UTR[k].kost[niva(k)] ?? null;
export function kopUtr(k) {
  const c = utrKost(k);
  if (c == null || S.mynt < c) return false;
  S.mynt -= c; S.utr[k] = niva(k) + 1; spara(true);
  return true;
}
// penselns radie i bildpunkter för varje verktyg
export function radie(verktyg) {
  const bas = { skum: 9, borste: 7, skolj: 9, flakt: 10, vax: 8 }[verktyg] || 8;
  return bas + niva(verktyg === 'vax' ? 'vax' : verktyg) * 2 + (S.borste && verktyg === 'borste' ? 2 : 0);
}
export const kundFaktor = () => 1 + niva('skylt') * 0.15;
export const talamod = () => TALAMOD * (1 + niva('kaffe') * 0.25);

// ---------- gator och personal ----------
export const gatorTotalt = () => S.gator + (ager('extragata') ? 1 : 0);
export const gataKost = () => GATOR[S.gator]?.kost ?? null;
export const gataDag = () => GATOR[S.gator]?.dag ?? 99;
export function kopGata() {
  const c = gataKost();
  if (c == null || S.mynt < c) return false;
  S.mynt -= c; S.gator++; spara(true);
  return true;
}
export const anstallda = () => Object.keys(S.personal).filter((n) => S.personal[n] > 0);
export const kanAnstalla = (n) => !S.personal[n] && !PERSONAL[n].kop;
export function anstall(n) {
  const p = PERSONAL[n];
  if (!kanAnstalla(n) || S.mynt < p.kost) return false;
  S.mynt -= p.kost; S.personal[n] = 1; spara(true);
  return true;
}
export const tranKost = (n) => TRANING[(S.personal[n] || 1) - 1] ?? null;
export function trana(n) {
  const c = tranKost(n);
  if (!S.personal[n] || c == null || S.mynt < c) return false;
  S.mynt -= c; S.personal[n]++; spara(true);
  return true;
}
// gatorna 2… med personal: [{ gata, namn }] (gata 1 är spelarens)
export function bemanning() {
  const folk = anstallda().sort((a, b) => (a === 'kalle') - (b === 'kalle'));
  const ut = [];
  for (let gi = 1; gi < gatorTotalt(); gi++) ut.push({ gata: gi, namn: folk[gi - 1] || null });
  return ut;
}
// sekunder per bil för en anställd (bilens storlek f)
export function autoSek(namn, f = 1) {
  const lv = S.personal[namn] || 1;
  const utr = 1 + niva('skum') * 0.06 + niva('borste') * 0.06 + niva('skolj') * 0.04 + niva('flakt') * 0.04;
  const tun = niva('tunnel') ? 1.35 : 1, pers = { majken: 1.1, bengt: 0.9, sigge: 1.3, kalle: 1.0 }[namn] || 1;
  return AUTO_SEK * f / (utr * tun * pers * (1 + (lv - 1) * 0.12));
}
export function autoBetalt(modell) {
  const b = BILAR[modell], vax = niva('vax') ? 1.3 : 1;
  return Math.round(platsPris() * b.f * AUTO_BETALT * vax * myntFaktor());
}

// ---------- dagens mål ----------
export const dagensMal = () => dagMal(S.dag.n);
// räknar en tvättad bil; svarar true när dagens mål nåddes just nu
export function raknaBil() {
  S.dag.bilar++;
  const v = veckaNu();
  if (S.vecka.v !== v) S.vecka = { v, n: 0 };
  S.vecka.n++;
  spara();
  return S.dag.bilar >= dagensMal();
}
export function nastaDag() { S.dag.n++; S.dag.bilar = 0; spara(true); }

// ---------- Bilboken ----------
export const iBoken = (m) => (S.bok[m] || 0) > 0;
export const bokAntal = () => BILAR.filter((_, m) => iBoken(m)).length;
// svarar med sidans index om en sida blev full just nu
export function laggIBoken(m) {
  const ny = !iBoken(m);
  S.bok[m] = (S.bok[m] || 0) + 1;
  let sida = -1;
  if (ny) SIDOR.forEach((s, i) => { if (!S.sidor[i] && s.bilar.every(iBoken)) { S.sidor[i] = Date.now(); sida = i; if (s.pris.typ === 'borste') S.borste = true; else S.mynt += s.pris.mynt; } });
  spara();
  return { ny, sida };
}

// ---------- dagens specialbil (en om dagen, betalar tre gånger) ----------
export function specialIdag() {
  const d = idag();
  if (S.special.dag !== d) {
    const n = Math.floor(Date.parse(d + 'T12:00:00') / DAG);
    S.special = { dag: d, klar: false, modell: [12, 13, 14][n % 3] };
    spara();
  }
  return S.special;
}

// ---------- medan spelaren var borta ----------
// gatorna med personal tvättar så länge kunderna räcker, högst 8 timmar. Kedjan tjänar per minut.
export function bortaTvatt(nu = Date.now()) {
  const sek = Math.min(BORTA_MAX_H * 3600, Math.max(0, (nu - (S.borta || nu)) / 1000));
  S.borta = nu;
  if (sek < 60) return null;
  const folk = bemanning().filter((b) => b.namn);
  const bilar = PLATSER[S.plats].bilar, f = bilar.reduce((a, m) => a + BILAR[m].f, 0) / bilar.length;
  const kapacitet = folk.reduce((a, b) => a + sek / autoSek(b.namn, f), 0);
  const kunder = sek / (PLATSER[S.plats].takt / kundFaktor());
  const antal = Math.floor(Math.min(kapacitet, kunder));
  const snitt = bilar.reduce((a, m) => a + autoBetalt(m), 0) / bilar.length;
  const kedja = Math.round(kedjaPerMin() * sek / 60);
  const summa = Math.round(antal * snitt) + kedja;
  if (!summa) return { sek, antal: 0, summa: 0, kedja: 0, folk: folk.length };
  S.mynt += summa; S.intakt += summa; S.auto += antal; S.tvattade += antal;
  if (antal) { S.stj[S.plats] += Math.floor(antal / 4); S.dag.bilar += Math.floor(antal / 3); }
  spara(true);
  return { sek, antal, summa, kedja, folk: folk.length };
}
