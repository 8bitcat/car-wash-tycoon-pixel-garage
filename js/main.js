// Car Wash Tycoon: Pixel Garage – spelets nav. Här möts tvättboxen, kön, gatorna, arken, ljudet och appen.
// Du har tagit över farbror Bengts sjaskiga tvättbox vid landsvägen i Glimmersby och ska göra den till stadens
// största biltvättkedja. Skärmen uppifrån: myntautomaten (meny, mynt-LCD, stjärnor), dagens mål som en vägskylt,
// scenen med boxen, gatorna och vägen, och längst ner kontrollbordet med fyra runda knappar och butiksautomaten.
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP as APPNAMN } from './config.js';
import * as skarm from './skarm.js';
import { ikon } from './grafik.js';
import * as lager from './lager.js';
import * as D from './data.js';
import { L, layout, ritaScen, rensaCache } from './scen.js';
import * as tvatt from './tvatt.js';
import { GA, garageHandelser, uppdateraGarage, taFranKo, laggIKo, forstaKund, koLangd } from './garage.js';
import { figur, utseende } from './figurer.js';
import * as rutor from './rutor.js';
import * as ljud from './ljud.js';
import * as guide from './guide.js';
import * as butik from './shop.js';
import * as notiser from './notify.js';
import { happyMoment as gladStund } from './rate.js';
import { shareInvite as delaKod } from './share.js';
import { vanner as kompisar } from './vanner.js';
import * as uppd from './appupdate.js';
import { T, tal } from './sprak.js';

const { g, V, PAL, rect, px, bild, panel, skriv, textW, knapp, zon, stapel, prick } = skarm;
const { S } = lager;
const { W } = tvatt;
const { visa, stang, oppen, R } = rutor;

uppd.startaAppuppdatering();      // måste ske inom 15 s, annars rullar Capgo tillbaka till förra versionen
// statistiken (stats8.js): händelser i spelet, aldrig något om spelaren
function mat(h) { try { if (window.stats8) window.stats8.h(h); } catch { /* utan nät eller blockerad */ } }
try { if (window.stats8) window.stats8.start(APPNAMN, { version: VERSION, befintlig: false, forsta: new Date(S.skapad).toISOString().slice(0, 10) }); } catch { /* ok */ }

// smeknamnet till kompisarna och topplistan: två ord ur en egen lista och ett tal, aldrig något spelaren skriver
if (!S.nick) {
  const forled = ['Sudsy', 'Shiny', 'Bubbly', 'Speedy', 'Sparkly', 'Foamy', 'Lucky', 'Sunny', 'Turbo', 'Happy', 'Glossy', 'Breezy'];
  const efterled = ['Washer', 'Scrubber', 'Polisher', 'Driver', 'Racer', 'Detailer', 'Rinser', 'Mechanic', 'Waxer', 'Boss'];
  const valj = (lista) => lista[(Math.random() * lista.length) | 0];
  S.nick = [valj(forled), valj(efterled), 10 + ((Math.random() * 90) | 0)].join(' ');
  lager.spara();
}
// hur många dagar spelaren har varit borta (välkommen tillbaka-gåvan, grundregel 15)
const dagarBorta = (() => {
  const sist = S.dagar.at(-1);
  if (!sist || sist === lager.idag()) return 0;
  return Math.round((Date.parse(lager.idag() + 'T12:00') - Date.parse(sist + 'T12:00')) / 864e5);
})();
lager.markeraDag();
if (!S.sett.ab) { S.sett.ab = true; mat('ab_' + S.ab); lager.spara(); }

// det som bara lever medan appen är öppen
const spel = {
  mynt: { flyger: [], iLuften: 0, visat: null, studs: 0 }, meddelande: null, kompisar: [], topplista: null, flerSpel: [],
  versionsrad: '', siffror: [], kundSurT: 0, kvitto: null, dagVisad: false,
};
Object.assign(window, { __G: spel, __S: S, __R: R, __W: W, __GA: GA });
function oppnaLank(url) {
  const webblasare = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Browser;
  try { if (webblasare && webblasare.open) return webblasare.open({ url }); } catch { /* faller tillbaka */ }
  window.open(url, '_blank');
}
function meddela(s, farg = PAL.vit, extra = {}) { spel.meddelande = Object.assign({ s, farg, t: performance.now(), d: 2.6 }, extra); }
function siffra(x, y, s, farg = PAL.gul1) { spel.siffror.push({ x, y, s, farg, t: 0 }); }
function spelaMusik() { ljud.musik(lager.ager('lyxbox') ? 'lyx' : 'garage'); }

// ---------- betalningen för en bil ----------
function betalning(bilen, egen) {
  const modell = D.BILAR[bilen.modell], bestallning = D.BESTALL[bilen.bestall];
  const grund = D.PLATSER[S.plats].pris * modell.f * bestallning.f * (bilen.special ? D.SPECIAL_F : 1);
  const stj = egen ? tvatt.stjarnor(bilen) : 3;
  const dricks = egen ? grund * Math.max(0, stj - 2) * D.DRICKS_PER_STJARNA * (S.borste ? 1.2 : 1) : 0;
  const f = lager.myntFaktor();
  return { stj, dricks: Math.round(dricks * f), summa: Math.round((grund + dricks) * f) };
}
tvatt.tvattHandelser({
  ljud: (n) => ljud.spela(n),
  steg: (steget) => { guide.guideHandelse(steget); if (!S.tvattade) mat('steg_' + steget); },
  inne() {},
  tom() {},
  klar(bilen) {
    const p = betalning(bilen, true);
    lager.geMynt(p.summa); lager.geStj(p.stj);
    S.tvattade += 1; lager.spara();
    ljud.spela('kassa');
    const mx = L.bay.x + L.bay.w / 2, my = L.bay.y + 20;
    siffra(mx, my, '+' + tal(p.summa));
    if (p.dricks) siffra(mx, my + 11, T(['Tip +{0}', 'Dricks +{0}'], tal(p.dricks)), PAL.filt0);
    spel.kvitto = { n: p.stj, t: performance.now() };
    flygMynt(mx, my, p.summa);
    if (S.tvattade === 1) { mat('forsta_vinst'); mat('forsta_bil'); }
    if (S.tvattade === 3) mat('tre_bilar');
    guide.guideHandelse('bil_klar');
    efterBil(bilen);
  },
});
// efter varje tvättad bil (egen eller personalens): specialbilen, Bilboken och dagens mål
function efterBil(bilen) {
  const bok = lager.laggIBoken(bilen.modell), att = [];
  const namn = T(D.BILAR[bilen.modell].namn);
  if (bilen.special) {
    S.special.klar = true; lager.spara(); mat('specialbil');
    att.push(['nybil', { modell: bilen.modell, titel: T(['Today\'s special car!', 'Dagens specialbil!']), text: T(['The {0} paid three times the price. Come back tomorrow for a new one!', '{0} betalade tre gånger så mycket. I morgon kommer en ny!'], namn) }]);
  } else if (bok.ny && S.tvattade > 1 && !guide.guideAktiv()) {
    att.push(['nybil', { modell: bilen.modell, titel: T(['New in the Car Book!', 'Ny i Bilboken!']), text: T(['{0}: {1} of {2} cars collected.', '{0}: {1} av {2} bilar samlade.'], namn, lager.bokAntal(), D.BILAR.length) }]);
  }
  if (bok.sida >= 0) {
    const sida = D.SIDOR[bok.sida], borste = sida.pris.typ === 'borste';
    mat('bok_sida_' + bok.sida); ljud.spela('cheer');
    att.push(['beloning', {
      titel: T(['Car Book page complete!', 'En sida i Bilboken är full!']), ikon: borste ? 'borste' : 'mynt',
      text: borste ? T(['You earned the Golden Brush: +20% tips and a wider brush, forever.', 'Du fick Gyllene borsten: +20 % dricks och en bredare borste, för alltid.']) : T(['{0} coins from the Car Book club!', '{0} mynt från Bilboksklubben!'], tal(sida.pris.mynt)),
      sedan: () => gladStund('bok', lager.speldagar()),
    }]);
  }
  if (lager.raknaBil() && !spel.dagVisad) dagenKlar();
  att.forEach(([n, d]) => visa(n, d));
}
function dagenKlar() {
  const n = S.dag.n, mynt = Math.round(D.dagBelonning(n, S.plats) * lager.myntFaktor());
  spel.dagVisad = true;
  lager.geMynt(mynt); lager.geStj(D.DAG_STJARNOR);
  ljud.spela('levelup'); mat('dag_klar_' + Math.min(n, 30));
  visa('dagklar', {
    n, bilar: S.dag.bilar, mynt, stj: D.DAG_STJARNOR, nasta: D.dagMal(n + 1),
    sedan() {
      lager.nastaDag(); spel.dagVisad = false;
      gladStund('dag', lager.speldagar());
      if (notiser.canAsk() && !S.sett.notisFragad) { S.sett.notisFragad = true; lager.spara(); visa('notis'); }
      skickaVecka();
      setTimeout(visaErbjudande, 300);
    },
  });
}

// ---------- kön och personalens gator ----------
garageHandelser({
  autoKlar(bilen, summa, i) {
    lager.geMynt(summa); lager.geStj(1);
    S.auto += 1; S.tvattade += 1; lager.spara();
    const antal = Math.max(2, Math.min(5, GA.gator.length + (lager.gataKost() != null ? 1 : 0)));
    const bredd = Math.floor((L.w - 8) / antal), gx = 4 + i * bredd + bredd / 2, gy = L.gator + 10;
    siffra(gx, gy, '+' + tal(summa)); flygMynt(gx, gy, summa);
    ljud.spela('coins');
    if (S.auto === 1) mat('forsta_auto');
    efterBil(bilen);
  },
  gick() {
    ljud.spela('horn'); mat('kund_gick');
    const nu = performance.now();
    if (nu - spel.kundSurT > 15000 && !oppen()) { spel.kundSurT = nu; meddela(T(['A customer got tired of waiting and drove off!', 'En kund tröttnade på att vänta och åkte iväg!']), PAL.ora0); }
  },
  full() {
    if (S.erbj.gata || lager.ager('extragata') || guide.guideAktiv() || S.tvattade < 5) return;
    S.erbj.gata = true; lager.spara();
    setTimeout(() => erbjud('extragata', { skal: T(['The queue is full and customers are leaving! One more lane washes them right away.', 'Kön är full och kunderna åker iväg! En gata till tvättar dem direkt.']) }), 200);
  },
  ny() {},
});

// ---------- erbjudandena (Startpaketet i 72 timmar, Extra tvättgata vid full kö, Gyllene skum vid tunneln) ----------
const START_TIMMAR = 72;
function startpaketKvar() { return S.erbj.start ? Math.max(0, S.erbj.start + START_TIMMAR * 36e5 - Date.now()) : 0; }
function erbjud(k, data = {}) {
  if (lager.ager(k)) return;
  mat('erbjudande_visat'); mat('erbj_' + k);
  visa('erbjudande', Object.assign({ k }, data));
}
function visaErbjudande() {
  if (oppen() || guide.guideAktiv() || lager.ager('startpaket')) return;
  const fran = S.ab === 'b' ? 2 : 3;
  if (!S.erbj.start && S.dag.n >= 2 && S.sessioner >= fran) { S.erbj.start = Date.now(); lager.spara(); }
  if (!startpaketKvar() || S.erbj.startSedd) return;
  S.erbj.startSedd = true; lager.spara();
  erbjud('startpaket', { kvar: startpaketKvar, skal: T(['A one-time offer for new car wash owners!', 'Ett engångserbjudande för nya biltvättsägare!']) });
}

// ---------- köpen i App Store ----------
const KOP_SVAR = {
  web: () => visa('info', { titel: T(['In the app', 'I appen']), text: T(['Purchases are made in the iPhone and iPad app.', 'Köpen görs i appen på iPhone och iPad.']) }),
  pending: () => meddela(T(['Waiting for approval…', 'Väntar på godkännande …'])),
  error: () => meddela(T(['The purchase did not go through.', 'Köpet gick inte igenom.']), PAL.rod0),
};
async function kop(k) {
  if (lager.ager(k)) return;
  mat('kop_tryck_' + k);
  const svar = await butik.buy(k);
  if (svar === 'ok') { mat(`kop:${k}:d${lager.speldagar()}`); kopKlart(k); return; }
  if (KOP_SVAR[svar]) KOP_SVAR[svar]();
}
function kopKlart(k) {
  ljud.spela('kassa');
  if (['erbjudande', 'butik'].includes(R.namn)) stang();
  if (k === 'lyxbox' || k === 'allt') { rensaCache(); spelaMusik(); }
  visa('beloning', { titel: T(['Thank you!', 'Tack!']), ikon: 'gava', text: T(['{0} is yours. Enjoy your car wash!', '{0} är din. Lycka till med biltvätten!'], T(D.KOP[k].namn)) });
}

// ---------- vad arken kan be om ----------
const stor = (n) => n.charAt(0).toUpperCase() + n.slice(1);
const utanNat = () => T(['No connection right now.', 'Inget nät just nu.']);
rutor.handlingar({
  ljud: (n) => ljud.spela(n),
  visad(namn) {
    mat('ruta_' + namn);
    if (namn === 'butik') mat('butik_oppnad');
    else if (namn === 'bok') ljud.spela('page');
    else if (namn === 'fler') laddaFlerSpel();
    else if (namn === 'vanner') kompisar.lista(lager.idag()).then((svar) => { spel.kompisar = (svar && svar.vanner) || []; }).catch(() => {});
    else if (namn === 'topp') {
      spel.topplista = null; skickaVecka();
      kompisar.topp(lager.idag()).then((t) => { spel.topplista = t || { topp: [], cachad: true }; }).catch(() => { spel.topplista = { topp: [], cachad: true }; });
    }
    // guiden ger mynten till sitt första köp, så att ingen fastnar i steget
    const steg = guide.guideSteg();
    if (namn === 'uppgr' && steg === 'uppgr') S.mynt = Math.max(S.mynt, lager.utrKost('skum'));
    if (namn === 'personal' && steg === 'gata') S.mynt = Math.max(S.mynt, (lager.gataKost() || 0) + 500);
  },
  stangd(namn) { if (['butik', 'uppgr', 'personal', 'platser', 'bok', 'dagklar'].includes(namn)) setTimeout(visaErbjudande, 50); },
  kopt(k) { ljud.spela('build'); mat(`utr_${k}_${lager.niva(k)}`); meddela(T(['{0} level {1}!', '{0} nivå {1}!'], T(D.UTR[k].namn), lager.niva(k)), PAL.gul0); },
  saknas(text) {
    ljud.spela('warn');
    if (text) return meddela(text, PAL.ora0);
    skarm.skaka(skarm.senastTryckt());
    meddela(T(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), PAL.ora0, { d: 4, kop: 'myntficka' });
    mat('mynt_saknas');
  },
  tunnelLas() {
    if (S.erbj.gyllene || lager.ager('gyllene')) return;
    S.erbj.gyllene = true; lager.spara();
    setTimeout(() => { if (R.namn === 'uppgr') stang(); erbjud('gyllene', { skal: T(['Double coins from every car gets you to the tunnel much faster.', 'Dubbla mynt från varje bil tar dig till tunneln mycket snabbare.']) }); }, 900);
  },
  nyGata() { ljud.spela('build'); mat('gata_' + S.gator); meddela(T(['Lane {0} is open! Hire someone to run it.', 'Gata {0} är öppen! Anställ någon som sköter den.'], S.gator), PAL.gul0); },
  anstalld(n) { ljud.spela('cheer'); mat('anstalld_' + n); meddela(T(['{0} is hired and starts washing!', '{0} är anställd och börjar tvätta!'], stor(n)), PAL.gul0); },
  tranad(n) { ljud.spela('levelup'); mat('tranad_' + n); meddela(T(['{0} got faster!', '{0} blev snabbare!'], stor(n)), PAL.gul0); },
  flyttat(i) {
    ljud.spela('levelup'); mat('plats_' + i); rensaCache();
    GA.ko = []; spel.dagVisad = false;
    visa('beloning', {
      titel: T(['Welcome to {0}!', 'Välkommen till {0}!'], T(D.PLATSER[i].namn)), ikon: 'plats',
      text: T(['New cars, bigger prices: {0} coins per wash. Your old car wash keeps earning money for you.', 'Nya bilar och högre priser: {0} mynt per tvätt. Din gamla biltvätt fortsätter att tjäna pengar åt dig.'], tal(D.PLATSER[i].pris)),
      sedan: () => { gladStund('plats', lager.speldagar()); skickaVecka(); },
    });
  },
  plats(i) { rensaCache(); GA.ko = []; mat('byt_plats_' + i); meddela(T(D.PLATSER[i].namn), PAL.gul0); },
  toast: (s) => meddela(s, PAL.gul0),
  startKvar: startpaketKvar,
  gava() {
    const fick = lager.taGava();
    if (!fick) return;
    ljud.spela('gift'); mat('gava');
    const text = fick.stj ? T(['{0} coins and {1} stars!', '{0} mynt och {1} stjärnor!'], tal(fick.mynt), fick.stj) : T(['{0} coins for the car wash!', '{0} mynt till biltvätten!'], tal(fick.mynt));
    visa('beloning', { titel: T(['Daily gift!', 'Dagens gåva!']), ikon: 'gava', text });
    flygMynt(V.W / 2, V.H / 2, fick.mynt);
  },
  pris: (k) => butik.priceText(k),
  kop,
  async aterstall() {
    const n = await butik.restore(false);
    if (n === 'web') meddela(T(['Purchases are made in the app.', 'Köpen görs i appen.']));
    else if (n === 'error') meddela(T(['Could not reach the App Store.', 'Kunde inte nå App Store.']), PAL.rod0);
    else meddela(n ? T(['{0} purchases restored.', '{0} köp återställda.'], n) : T(['No purchases to restore.', 'Inga köp att återställa.']));
  },
  async nollstall() {
    const svar = await kompisar.nollstall();
    meddela(svar.ok ? T(['Friend code erased. You got a new one.', 'Kompiskoden är raderad. Du har fått en ny.']) : utanNat());
    if (svar.ok) spel.kompisar = [];
  },
  minKod: () => kompisar.kod(),
  bjudIn() { const kod = kompisar.kod(); if (!kod) return meddela(utanNat()); mat('bjud_in'); delaKod(kod); },
  vanLista: () => spel.kompisar,
  async laggTill(kod) {
    const svar = await kompisar.laggTill(kod);
    if (svar && svar.ok) { spel.kompisar = svar.vanner || spel.kompisar; meddela(T(['Friend added!', 'Kompis tillagd!']), PAL.gul0); mat('van_tillagd'); return; }
    const fel = { kod: T(['No player has that code.', 'Ingen spelare har den koden.']), egen: T(['That is your own code.', 'Det är din egen kod.']), full: T(['Your friend list is full.', 'Kompislistan är full.']) };
    meddela(fel[svar && svar.fel] || utanNat(), PAL.rod0);
  },
  topp: () => spel.topplista,
  vaxlaMusik() { ljud.vaxlaMusik(); spelaMusik(); },
  vaxlaLjud: () => ljud.vaxlaLjud(),
  notisPa: () => notiser.notisOn(),
  vaxlaNotis: () => notiser.setNotis(!notiser.notisOn()),
  guide() { guide.startaOm(3); mat('guide_omstart'); },
  betyg() { mat('betyg_lank'); oppnaLank(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); },
  lank: (vilken) => oppnaLank(WEB + (vilken === 'privacy' ? 'privacy.html' : 'support.html')),
  versionsrad: () => spel.versionsrad || 'Car Wash Tycoon ' + VERSION,
  flerLista: () => spel.flerSpel,
  oppnaApp(app) { mat('fler_spel_tryck'); oppnaLank(app.url); },
  notisJa: () => notiser.askOnce(),
  notisNej: () => notiser.declineAsk(),
});
guide.guideHandlingar({
  st8: mat,
  klar() { GA.paus = false; GA.nasta = 1; meddela(T(['Your car wash is open. Good luck!', 'Din biltvätt är öppen. Lycka till!']), PAL.gul0); },
  hoppad() { GA.paus = false; GA.nasta = 1; },
});
// veckans tvättade bilar till kompisservern (högst var 20:e sekund)
let senastSkickad = 0;
function skickaVecka() {
  if (Date.now() - senastSkickad < 2e4) return;
  senastSkickad = Date.now();
  const vecka = S.vecka.v === lager.veckaNu() ? S.vecka.n : 0;
  try { kompisar.rapportera({ dag: lager.idag(), stjarnor: vecka, tips: S.tvattade, ledtradar: S.plats, streak: lager.svitNu(), rang: S.plats + 1 }); } catch { /* inget nät */ }
}

// «Fler spel från 8bitcat» (regel 9): listan från appar.8bitcat.io, och en inbyggd reserv utan nät
const INBYGGDA = {
  6818844405: 'Pixelcity: Life Sim', 6844266864: 'Add & Conquer', 6845627013: 'Kurvkungen', 6845551031: 'Survive the Sea',
  6843474604: 'Moon Dust Inc', 6843512242: 'Last Fire: Survive the Night', 6839119728: 'Smartphone Empire: Tycoon',
  6840295031: 'Imperium: Laws & Nations', 6843678986: '2011 Jupiter Incident Lite', 6846817380: 'Tinker Lane',
};
const butiksLank = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=carwash-flerspel&mt=8`;
async function laddaFlerSpel() {
  if (spel.flerSpel.length) return;
  const reserv = Object.entries(INBYGGDA).map(([id, namn]) => ({ id, namn, ikon: `img/more/${id}.jpg`, url: butiksLank(id) }));
  let appar = reserv;
  try { const hamtat = window.flerspel8 && await window.flerspel8.hamta({ app: APPNAMN, bundle: BUNDLE, reserv }); if (hamtat && hamtat.length) appar = hamtat; } catch { /* reserven duger */ }
  spel.flerSpel = appar.filter((a) => `${a.id}` !== `${APP_STORE_ID}`).map((a) => {
    const bildEl = new Image();
    bildEl.src = a.ikon || `img/more/${a.id}.jpg`;
    return Object.assign({}, a, { url: butiksLank(a.id), bild: bildEl });
  });
}

// ---------- skärmen ----------
const AUTOMAT_H = 28, SKYLT_H = 22, BORD_H = 44;
const BORD = [
  { id: 'uppgr', ikon: 'uppgr', namn: ['Equipment', 'Utrustning'], ruta: 'uppgr', lampa: () => kanKopaUtrustning() },
  { id: 'personal', ikon: 'personal', namn: ['Staff', 'Personal'], ruta: 'personal', lampa: () => kanPersonal() },
  { id: 'platser', ikon: 'plats', namn: ['Places', 'Platser'], ruta: 'platser', lampa: () => kanFlyttaNu() },
  { id: 'bok', ikon: 'bok', namn: ['Car Book', 'Bilboken'], ruta: 'bok', lampa: () => false },
];
function ritaAllt(t) {
  const sy = V.top + AUTOMAT_H + SKYLT_H, bordY = V.H - V.bot - BORD_H, hojd = Math.max(250, bordY - sy);
  if (L.sy !== sy || L.w !== V.W || L.h !== hojd) layout(sy, V.W, hojd);
  rect(0, 0, V.W, V.H, PAL.plo4);
  ritaScen(t, {
    bay(box, tt) { tvatt.rita(box, tt); ritaBestallning(box); tvatt.ritaHand(box, tt); },
    gata: () => visa('personal'),
    nyGata: () => visa('personal'),
  });
  ritaVerktygsrad(t);
  ritaSiffror();
  ritaKvitto();
  ritaAutomat(t);
  ritaVagskylt(t);
  ritaKontrollbord(t, bordY);
  ritaFlygandeMynt(t);
}
function ritaSiffror() {
  spel.siffror = spel.siffror.filter((f) => {
    f.t += 1 / 60;
    skriv(f.s, Math.round(f.x), Math.round(f.y - f.t * 16), { align: 'c', color: f.farg, shadow: PAL.kontur });
    return f.t < 1.4;
  });
}
// kundens stjärnor stiger upp ur boxen när bilen kör ut
function ritaKvitto() {
  const k = spel.kvitto;
  if (!k) return;
  const a = (performance.now() - k.t) / 1600;
  if (a >= 1) { spel.kvitto = null; return; }
  const x0 = Math.round(V.W / 2 - k.n * 6), y0 = L.bay.y + 34 - Math.round(a * 6);
  for (let i = 0; i < k.n; i++) if (a * 6 > i * 0.4) bild(ikon('stjarna'), x0 + i * 12, y0);
}
// beställningen: en liten lapp uppe till vänster i boxen med kundens ansikte
function ritaBestallning(box) {
  const B = W.bil;
  if (!B || W.fas === 'tom') return;
  const s = T(D.BESTALL[B.bestall].namn), w = textW(s) + 24, x = box.x + 3, y = box.y + 3;
  rect(x, y, w, 14, PAL.kontur);
  rect(x + 1, y + 1, w - 2, 12, B.special ? PAL.gul0 : PAL.vit);
  rect(x + 1, y + 12, w - 2, 1, PAL.gr2);
  g.save(); g.beginPath(); g.rect(x + 2, y + 1, 14, 12); g.clip();
  bild(figur(utseende(B.modell * 7 + 3, 'kund'), 0, 0), x + 1, y + 1);
  g.restore();
  skriv(s, x + 19, y + 4, { color: PAL.ink });
  if (!B.special) return;
  const sw = textW('x3') + 18, sx = x + w + 2;
  rect(sx, y, sw, 14, PAL.kontur); rect(sx + 1, y + 1, sw - 2, 12, PAL.ora2);
  bild(ikon('stjarna'), sx + 1, y + 1); skriv('x3', sx + 14, y + 4, { color: PAL.vit });
}
// raden under boxen: tvättstegen som lampor på en ramp, och tunnelknappen
function ritaVerktygsrad(t) {
  const y = L.verktyg, w = V.W, B = W.bil;
  rect(0, y, w, 24, PAL.sten4); rect(0, y, w, 1, PAL.sten2); rect(0, y + 23, w, 1, PAL.kontur);
  if (!B || W.fas === 'tom' || W.fas === 'in') {
    skriv(koLangd() ? T(['Next car is coming…', 'Nästa bil kör in …']) : T(['Waiting for the next car…', 'Väntar på nästa bil …']), w / 2, y + 8, { align: 'c', color: PAL.sten1 });
    return;
  }
  const tunnel = lager.niva('tunnel') > 0 && W.fas === 'tvatt', bredd = tunnel ? w - 54 : w - 8, cell = Math.floor(bredd / B.steg.length);
  B.steg.forEach((namn, i) => {
    const cx = 4 + i * cell, aktiv = W.fas === 'tvatt' && i === W.steg, klart = W.fas !== 'tvatt' || i < W.steg;
    rect(cx, y + 3, cell - 2, 18, PAL.kontur);
    rect(cx + 1, y + 4, cell - 4, 16, aktiv ? PAL.bla3 : klart ? PAL.filt3 : PAL.sten3);
    rect(cx + 1, y + 4, cell - 4, 1, aktiv ? PAL.bla1 : klart ? PAL.filt1 : PAL.sten2);
    if (aktiv) {
      rect(cx + 1, y + 18, Math.round((cell - 4) * Math.min(1, tvatt.framsteg())), 2, PAL.gul1);
      if (Math.floor(t * 3) % 2) { px(cx + 2, y + 5, PAL.gul0); px(cx + cell - 5, y + 5, PAL.gul0); }
    }
    bild(ikon(namn), cx + 2, y + 6);
    const etikett = T(D.VERKTYG[namn].namn);
    if (textW(etikett) + 16 <= cell - 4) skriv(etikett, cx + 15, y + 8, { color: PAL.vit, shadow: PAL.kontur });
    if (klart) bild(ikon('bock'), cx + cell - 14, y + 6);
  });
  if (tunnel) knapp('tunnel', w - 49, y + 3, 45, 18, T(['Tunnel', 'Tunnel']), () => tvatt.startaTunnel(), { farg: 'ora', nyp: 2 });
}

// ---------- mynten flyger till LCD:n, som väntar in dem och räknar upp ----------
function lcdPunkt() { return { x: Math.round(V.W / 2 - 12), y: V.top + 14 }; }
function flygMynt(x, y, summa) {
  if (!summa) return;
  const t = performance.now() / 1000, antal = Math.min(6, 2 + Math.floor(Math.log10(summa + 1))), del = Math.floor(summa / antal);
  for (let i = 0; i < antal; i++) spel.mynt.flyger.push({ x, y, t0: t + i * 0.07, v: i < antal - 1 ? del : summa - del * (antal - 1), sida: (Math.random() - 0.5) * 30 });
  spel.mynt.iLuften += summa;
}
function ritaFlygandeMynt(t) {
  const mal = lcdPunkt(), m = spel.mynt, bildM = ikon('mynt');
  m.flyger = m.flyger.filter((f) => {
    const a = (t - f.t0) / 0.6;
    if (a < 0) return true;
    if (a >= 1) { m.iLuften = Math.max(0, m.iLuften - f.v); m.studs = t; return false; }
    const e = a * a * (3 - 2 * a), kx = f.x + f.sida, ky = f.y - 50, u = 1 - e;
    bild(bildM, Math.round(u * u * f.x + 2 * u * e * kx + e * e * mal.x - 6), Math.round(u * u * f.y + 2 * u * e * ky + e * e * mal.y - 6));
    return true;
  });
}
function saldoAttVisa() {
  const m = spel.mynt, mal = S.mynt - m.iLuften;
  if (m.visat == null || mal < m.visat) m.visat = mal;
  else if (mal > m.visat) m.visat = Math.min(mal, m.visat + Math.max(1, Math.ceil((mal - m.visat) * 0.18)));
  return m.visat;
}

// ---------- myntautomaten överst: menyknapp, mynt-LCD och stjärnmätare ----------
function ritaAutomat(t) {
  const y = V.top, h = AUTOMAT_H;
  rect(0, 0, V.W, y + h, PAL.sten4);
  rect(0, y + h - 2, V.W, 1, PAL.sten3); rect(0, y + h - 1, V.W, 1, PAL.kontur);
  for (let x = 6; x < V.W; x += 24) px(x, y + h - 4, PAL.sten3);
  // rund röd menyknapp till vänster med tre streck
  const nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === 'hud_install';
  rundKnapp(4, y + 3, 22, PAL.rod1, PAL.rod3, nere);
  for (let i = 0; i < 3; i++) rect(10, y + 9 + i * 4 + (nere ? 1 : 0), 10, 2, PAL.vit);
  zon('hud_install', 2, y + 1, 28, 26, () => visa('install'));
  // LCD:n med mynten i mitten
  const studs = t - spel.mynt.studs < 0.15, lw = 86, lx = Math.round(V.W / 2 - lw / 2) - 6;
  rect(lx, y + 4, lw, 20, PAL.kontur);
  rect(lx + 1, y + 5, lw - 2, 18, studs ? '#2f5a3a' : '#1f3a2a');
  rect(lx + 1, y + 5, lw - 2, 1, '#3c6a48');
  bild(ikon('mynt'), lx + 4, y + 8);
  skriv(tal(saldoAttVisa()), lx + lw - 5, y + 10, { align: 'r', color: studs ? '#e8ffd0' : '#9ae68a' });
  zon('hud_mynt', lx, y + 2, lw, 24, () => visa('butik'));
  // stjärnorna mot nästa plats
  const nasta = lager.nastaPlats(), stj = S.stj[S.plats], sx = lx + lw + 6, sw = V.W - sx - 4;
  bild(ikon('stjarna'), sx, y + 4);
  skriv(nasta ? `${tal(Math.min(stj, nasta.stj))}/${tal(nasta.stj)}` : tal(stj), sx + 14, y + 6, { color: PAL.gul0, shadow: PAL.kontur });
  stapel(sx, y + 18, sw, 5, nasta ? stj / nasta.stj : 1, PAL.gul2, PAL.kontur);
  if (nasta && stj >= nasta.stj) prick(V.W - 6, y + 5);
  zon('hud_stj', sx - 2, y + 2, sw + 4, 24, () => visa('platser'));
}
// en rund knapp (cirkel i bildpunkter, ljus överkant och mörk fot)
const cirklar = {};
function cirkel(d) {
  if (cirklar[d]) return cirklar[d];
  const r = d / 2, rader = [];
  for (let y = 0; y < d; y++) { const dy = y + 0.5 - r, halv = Math.floor(Math.sqrt(Math.max(0, r * r - dy * dy)) + 0.15); rader.push([Math.round(r - halv), halv * 2]); }
  return (cirklar[d] = rader);
}
function rundKnapp(x, y, d, yta, fot, nere) {
  const rader = cirkel(d), dy = nere ? 2 : 0;
  rader.forEach(([ox, bw], i) => { rect(x + ox, y + i + 2, bw, 1, PAL.kontur); });
  rader.forEach(([ox, bw], i) => { rect(x + ox, y + i + dy, bw, 1, PAL.kontur); });
  cirkel(d - 2).forEach(([ox, bw], i) => { rect(x + 1 + ox, y + 1 + i + dy, bw, 1, i > d - 7 ? fot : yta); });
  rect(x + Math.round(d / 2) - 3, y + 2 + dy, 4, 1, 'rgba(255,255,255,0.55)');
}

// ---------- vägskylten med dagens mål, och runda märken för gåvan, specialbilen och kompisarna ----------
function ritaVagskylt(t) {
  const y = V.top + AUTOMAT_H, h = SKYLT_H;
  rect(0, y, V.W, h, PAL.plo3);
  const markenAntal = specialenVantar() ? 3 : 2, mw = 22, skyltW = V.W - 8 - markenAntal * (mw + 3);
  const mal = lager.dagensMal(), del = Math.min(1, S.dag.bilar / mal);
  rect(4, y + 2, skyltW, h - 4, PAL.kontur);
  rect(5, y + 3, skyltW - 2, h - 6, PAL.bla3);
  rect(6, y + 4, skyltW - 4, h - 8, PAL.vit);
  rect(7, y + 5, skyltW - 6, h - 10, PAL.bla3);
  rect(7, y + 5, Math.round((skyltW - 6) * del), h - 10, PAL.bla2);
  skriv(T(['Day {0}: {1}/{2} cars', 'Dag {0}: {1}/{2} bilar'], S.dag.n, Math.min(S.dag.bilar, mal), mal), 4 + skyltW / 2, y + 8, { align: 'c', color: PAL.vit, shadow: PAL.kontur });
  zon('dag_mal', 4, y + 2, skyltW, h - 4, () => visa('info', { titel: T(['Today\'s goal', 'Dagens mål']), text: T(['Wash {0} cars to finish day {1}. Each day gives coins and stars, and stars open the next place.', 'Tvätta {0} bilar för att klara dag {1}. Varje dag ger mynt och stjärnor, och stjärnor öppnar nästa plats.'], mal, S.dag.n) }));
  let x = 4 + skyltW + 3;
  const marke = (id, ik, yta, fot, gor, lampa) => {
    const nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === id;
    rundKnapp(x, y + 1, mw - 2, yta, fot, nere);
    bild(ikon(ik), x + 4, y + 4 + (nere ? 2 : 0));
    zon(id, x - 1, y, mw, h, gor);
    if (lampa) prick(x + mw - 5, y + 3);
    x += mw + 3;
  };
  marke('tb_gava', 'gava', lager.gavaKlar() ? PAL.gul1 : PAL.gr2, lager.gavaKlar() ? PAL.gul3 : PAL.gr4, () => visa('gava'), lager.gavaKlar());
  if (specialenVantar()) {
    const sp = lager.specialIdag();
    marke('tb_special', 'stjarna', PAL.ora1, PAL.ora3, () => visa('info', { titel: T(['Today\'s special car', 'Dagens specialbil']), text: T(['Today a {0} comes to wash. It pays three times the price!', 'I dag kommer en {0} och vill bli tvättad. Den betalar tre gånger så mycket!'], T(D.BILAR[sp.modell].namn)) }));
  }
  marke('tb_vanner', 'vanner', PAL.bla1, PAL.bla3, () => visa('vanner'));
}
function specialenVantar() { return !lager.specialIdag().klar; }

// ---------- kontrollbordet längst ner: fyra runda knappar på en stålplåt och butiksautomaten ----------
function ritaKontrollbord(t, y) {
  const h = V.H - y;
  rect(0, y, V.W, h, PAL.sten4);
  rect(0, y, V.W, 1, PAL.sten2); rect(0, y + 1, V.W, 1, PAL.sten3);
  for (const sx of [3, V.W - 5]) { rect(sx, y + 4, 2, 2, PAL.sten2); px(sx, y + 4, PAL.sten0); }
  const butikW = 46, yta = V.W - 10 - butikW, cellW = Math.floor(yta / BORD.length);
  // etiketterna får breda ut sig mot grannarna (Equipment, Ausrüstung …) och klipps bara om de ändå krockar
  const namn = BORD.map((b) => T(b.namn)), bredd = namn.map((s) => textW(s));
  const vanster = BORD.map((b, i) => 6 + i * cellW + cellW / 2 - bredd[i] / 2);
  for (let i = 0; i < vanster.length; i++) vanster[i] = Math.max(vanster[i], i ? vanster[i - 1] + bredd[i - 1] + 3 : 2);
  for (let i = vanster.length - 1; i >= 0; i--) vanster[i] = Math.min(vanster[i], (i < vanster.length - 1 ? vanster[i + 1] - 3 : V.W - butikW - 7) - bredd[i]);
  BORD.forEach((b, i) => {
    const cx = 6 + i * cellW + cellW / 2, id = 'nav_' + b.id;
    const nere = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === id;
    rundKnapp(Math.round(cx - 12), y + 4, 24, PAL.gr1, PAL.gr3, nere);
    const ic = ikon(b.ikon);
    bild(ic, Math.round(cx - ic.width / 2), y + 9 + (nere ? 2 : 0));
    let s = namn[i];
    const fri = (i < BORD.length - 1 ? vanster[i + 1] - 3 : V.W - butikW - 7) - Math.max(2, vanster[i]);
    while (textW(s) > fri && s.length > 3) s = s.slice(0, -2) + '.';
    skriv(s, Math.round(Math.max(2, vanster[i])), y + 31, { color: PAL.sten0 });
    if (b.lampa()) prick(Math.round(cx + 9), y + 5);
    zon(id, Math.round(cx - cellW / 2), y + 2, cellW, 40, () => visa(b.ruta, b.ruta === 'bok' ? { sida: 0 } : {}));
  });
  // butiksautomaten: röd låda med myntspringa och skylt
  const bx = V.W - butikW - 4, nereB = skarm.pek.ner && skarm.pek.zon && skarm.pek.zon.id === 'nav_butik', by = y + 4 + (nereB ? 2 : 0);
  rect(bx, y + 6, butikW, 36, PAL.kontur);
  rect(bx, by, butikW, 36, PAL.kontur);
  rect(bx + 1, by + 1, butikW - 2, 34, PAL.rod2);
  rect(bx + 1, by + 1, butikW - 2, 1, PAL.rod0);
  rect(bx + 3, by + 3, butikW - 6, 12, PAL.gul1);
  skriv(T(['Shop', 'Butik']), bx + butikW / 2, by + 6, { align: 'c', color: PAL.kontur });
  rect(bx + butikW / 2 - 1, by + 18, 2, 8, PAL.kontur); rect(bx + butikW / 2 - 3, by + 17, 6, 1, PAL.rod3);
  bild(ikon('mynt'), bx + butikW / 2 - 17, by + 17);
  bild(ikon('gava'), bx + butikW / 2 + 5, by + 17);
  zon('nav_butik', bx - 2, y + 2, butikW + 4, 40, () => visa('butik'));
  const kvar = startpaketKvar();
  if (kvar && !lager.ager('startpaket')) {
    const s = rutor.timmar(kvar).replace(/ \d+ min$/, ''), lw = textW(s) + 5;
    rect(bx + butikW - lw, y - 2, lw, 9, PAL.kontur); rect(bx + butikW - lw + 1, y - 1, lw - 2, 7, PAL.ora2);
    skriv(s, bx + butikW - lw / 2, y - 1, { align: 'c', color: PAL.vit });
  }
}
function kanKopaUtrustning() { return ['skum', 'borste', 'skolj', 'flakt', 'vax'].some((k) => { const c = lager.utrKost(k); return c != null && S.mynt >= c; }); }
function kanPersonal() {
  const gk = lager.gataKost();
  if (gk != null && S.dag.n >= lager.gataDag() && S.mynt >= gk) return true;
  const gator = S.gator - 1 + (lager.ager('extragata') ? 1 : 0);
  return gator > lager.anstallda().length && S.mynt >= 500;
}
function kanFlyttaNu() { const n = lager.nastaPlats(); return !!n && S.stj[S.plats] >= n.stj && S.mynt >= n.kost; }

// ---------- korta meddelanden: en remsa ovanför kontrollbordet ----------
function ritaMeddelande(nu) {
  const m = spel.meddelande;
  if (!m) return;
  const a = (nu - m.t) / 1000;
  if (a > m.d) { spel.meddelande = null; return; }
  const golv = V.H - V.bot - BORD_H - 6;
  if (m.kop && !(S.kop.own && S.kop.own[m.kop])) {
    const kw = Math.min(V.W - 20, 176), kx = (V.W - kw) >> 1, ky = golv - 44;
    panel(kx, ky, kw, 44, 'mork');
    skriv(m.s, V.W / 2, ky + 6, { align: 'c', color: m.farg });
    const etikett = `${T(D.KOP[m.kop].namn)} · ${butik.priceText(m.kop) || D.KOP[m.kop].usd}`;
    knapp('toast_kop', kx + 6, ky + 18, kw - 12, 20, etikett, () => { spel.meddelande = null; kop(m.kop); }, { farg: 'gron', ikon: ikon('mynt'), ljud: 'tap' });
    return;
  }
  const rader = skarm.wrap(m.s, V.W - 30).slice(0, 2), w = Math.min(V.W - 16, Math.max(...rader.map(textW)) + 20);
  const x = (V.W - w) >> 1, h = 9 + rader.length * 11, y = golv - h + Math.round(Math.max(0, 0.15 - a) * 60);
  panel(x, y, w, h, 'mork');
  rader.forEach((r, i) => skriv(r, V.W / 2, y + 5 + i * 11, { align: 'c', color: m.farg }));
}

// ---------- fingret, bakgrunden och starten ----------
skarm.pekskarm({ tryck: (id) => guide.guideTryck(id), ljud(n) { ljud.vacka(); ljud.spela(n); }, sparning: () => ljud.vacka() });
document.addEventListener('visibilitychange', () => {
  const borta = document.hidden;
  ljud.tyst(borta);
  if (borta) { S.borta = Date.now(); lager.spara(true); skickaVecka(); return; }
  const res = lager.bortaTvatt();
  if (!res || guide.guideAktiv() || res.sek <= 600 || !(res.summa || !res.folk)) return;
  visa('bort', { res });
  if (res.antal) mat('borta_tvatt');
});
butik.startShop((k) => k && kopKlart(k));
notiser.startNotify((djup) => {
  if (djup === 'kassa') visa('personal');
  else if (lager.gavaKlar()) visa('gava');
});
function lasVersion() {
  uppd.appinfo().then((info) => {
    spel.versionsrad = ['Car Wash Tycoon ' + info.spel, info.app && 'app ' + info.app, info.vantar && T(['update ready', 'uppdatering klar'])].filter(Boolean).join(' · ');
  }).catch(() => {});
}
uppd.vidAppinfo(lasVersion); lasVersion();
if (lager.nySpelare) mat('ny_spelare');
// första bilen, eller det personalen gjorde medan spelaren var borta, och välkommen tillbaka-gåvan
(function forstaBilden() {
  if (guide.guideAktiv()) { GA.paus = true; laggIKo(forstaKund()); return; }
  const res = lager.nySpelare ? null : lager.bortaTvatt();
  if (res && (res.summa || res.sek > 3600)) { visa('bort', { res }); if (res.antal) mat('borta_tvatt'); }
  if (dagarBorta >= 3 && !lager.nySpelare) {
    const gava = Math.round({ 3: 400, 7: 800, 14: 1500 }[dagarBorta >= 14 ? 14 : dagarBorta >= 7 ? 7 : 3] * (1 + S.plats * 0.6));
    S.mynt += gava; lager.spara(true); mat('valkommen_tillbaka');
    visa('beloning', { titel: T(['Welcome back!', 'Välkommen tillbaka!']), ikon: 'gava', text: T(['The muddy cars missed you! A welcome-back gift: {0} coins.', 'De leriga bilarna har saknat dig! En välkommen-tillbaka-gåva: {0} mynt.'], tal(gava)) });
  }
  if (lager.gavaKlar() && !lager.nySpelare) visa('gava');
  if (S.dag.bilar >= lager.dagensMal()) setTimeout(dagenKlar, 600);
  setTimeout(visaErbjudande, 400);
})();
Object.assign(window, { __visa: visa, __stang: stang, __V: V, __L: L, __zon: skarm.zonAv, __guide: () => guide.guideSteg(), __tvattFramsteg: () => tvatt.framsteg() });

// ---------- bildrutan ----------
const TVATTSTEG = new Set(['skum', 'borste', 'resten']);
let sistaRuta = performance.now();
function ruta(nu) {
  const dt = Math.min(0.1, (nu - sistaRuta) / 1000), t = nu / 1000;
  sistaRuta = nu;
  const pausad = oppen(), steg = guide.guideSteg(), iTvatten = !steg || TVATTSTEG.has(steg);
  if (steg === 'mal') GA.paus = false;
  else if (steg && !TVATTSTEG.has(steg)) GA.paus = true;
  if (!pausad) {
    uppdateraGarage(dt, { guide: !!steg && TVATTSTEG.has(steg), specialIBox: !!(W.bil && W.bil.special) });
    if (L.bay && tvatt.tom() && koLangd()) { const kund = taFranKo(); if (kund) tvatt.nyBil(kund, L.bay.w - 6); }
  }
  if (L.bay) tvatt.uppdatera(pausad ? 0 : dt, L.bay, !pausad && iTvatten);
  ritaAllt(t);
  rutor.ritaRuta(t);
  guide.ritaGuide({ var: 'spel', ruta: R.namn }, t);
  ritaMeddelande(nu);
  skarm.zonerKlara();
  requestAnimationFrame(ruta);
}
skarm.anpassa();
window.addEventListener('resize', skarm.anpassa);
spelaMusik();
requestAnimationFrame(ruta);
setInterval(() => { if (!document.hidden) skickaVecka(); }, 12e4);
