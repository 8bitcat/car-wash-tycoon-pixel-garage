// Car Wash Tycoon: Pixel Garage – start, bildrutan och allt som binder ihop tvättboxen, kön, gatorna, rutorna, ljudet
// och appen. Farbror Bengts sjaskiga tvättbox vid landsvägen i Glimmersby ska bli stadens största biltvättkedja.
import { VERSION, WEB, APP_STORE_ID, BUNDLE, STATS_APP } from './config.js';
import { T, tal } from './sprak.js';
import { g, V, PAL, anpassa, rect, px, bild, panel, skriv, textW, LINE, knapp, zon, zonerKlara, zonAv, pekskarm, stapel, prick, skaka, senastTryckt } from './skarm.js';
import * as GR from './grafik.js';
import { S, nySpelare, spara, markeraDag, speldagar, idag, ager, myntFaktor, geMynt, geStj, plats, nastaPlats, gavaKlar, taGava, svitNu,
  dagensMal, raknaBil, nastaDag, laggIBoken, bokAntal, specialIdag, bortaTvatt, niva, utrKost, gataKost, gataDag, veckaNu, anstallda } from './lager.js';
import { PLATSER, BILAR, BESTALL, VERKTYG, KOP, SIDOR, SPECIAL_F, DRICKS_PER_STJARNA, DAG_STJARNOR, dagBelonning, dagMal, UTR } from './data.js';
import { L, layout, ritaScen, rensaCache } from './scen.js';
import { W, tvattHandelser, nyBil, uppdatera as uppdateraTvatt, rita as ritaTvatt, ritaHand, tom as boxTom, steget, framsteg, stjarnor, startaTunnel } from './tvatt.js';
import { GA, garageHandelser, uppdateraGarage, taFranKo, laggIKo, forstaKund, koLangd } from './garage.js';
import { figur, utseende } from './figurer.js';
import { R, visa, stang, oppen, ritaRuta, handlingar, timmar } from './rutor.js';
import * as ljud from './ljud.js';
import { ritaGuide, guideTryck, guideHandelse, guideHandlingar, guideAktiv, guideSteg, guideDel, startaOm } from './guide.js';
import { startShop, buy, restore, priceText } from './shop.js';
import { startNotify, canAsk, askOnce, declineAsk, notisOn, setNotis } from './notify.js';
import { happyMoment } from './rate.js';
import { shareInvite } from './share.js';
import { vanner } from './vanner.js';
import { startaAppuppdatering, appinfo, vidAppinfo } from './appupdate.js';

startaAppuppdatering();           // inom 15 s, annars rullar Capgo tillbaka
const st8 = (h) => { try { window.stats8?.h(h); } catch { /* ingen statistik */ } };
try { window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false, forsta: new Date(S.skapad).toISOString().slice(0, 10) }); } catch { /* ok */ }
if (!S.nick) {
  const a = ['Sudsy', 'Shiny', 'Bubbly', 'Speedy', 'Sparkly', 'Foamy', 'Lucky', 'Sunny', 'Turbo', 'Happy', 'Glossy', 'Breezy'];
  const b = ['Washer', 'Scrubber', 'Polisher', 'Driver', 'Racer', 'Detailer', 'Rinser', 'Mechanic', 'Waxer', 'Boss'];
  S.nick = `${a[Math.floor(Math.random() * a.length)]} ${b[Math.floor(Math.random() * b.length)]} ${10 + Math.floor(Math.random() * 90)}`; spara();
}
// välkommen tillbaka (grundregel 15): en gåva efter 3, 7 eller 14 dagar borta
const borta = (() => { const sista = S.dagar[S.dagar.length - 1]; if (!sista || sista === idag()) return 0; return Math.round((new Date(idag() + 'T12:00') - new Date(sista + 'T12:00')) / 864e5); })();
markeraDag();
if (!S.sett.ab) { S.sett.ab = true; st8('ab_' + S.ab); spara(); }

const G = { flygMynt: [], iLuften: 0, visMynt: null, myntStuds: 0, toast: null, vanLista: [], topp: null, fler: [], info: '', flyt: [], stjStuds: 0, kundGickT: 0 };
window.__G = G; window.__S = S; window.__R = R; window.__W = W; window.__GA = GA;
const openUrl = (u) => { try { const Br = window.Capacitor?.Plugins?.Browser; if (Br?.open) Br.open({ url: u }); else window.open(u, '_blank'); } catch { window.open(u, '_blank'); } };
function toast(s, f = PAL.vit, o = {}) { G.toast = { s, f, t: performance.now(), d: 2.6, ...o }; }
function flyttext(x, y, s, farg = PAL.gul1) { G.flyt.push({ x, y, s, farg, t: 0 }); }
const musikNu = () => ljud.musik(ager('lyxbox') ? 'lyx' : 'garage');

// ---------- en tvättad bil i din egen box ----------
function betalning(r, manuell) {
  const B = BILAR[r.modell], best = BESTALL[r.bestall];
  const bas = PLATSER[S.plats].pris * B.f * best.f * (r.special ? SPECIAL_F : 1);
  const stj = manuell ? stjarnor(r) : 3;
  const dricks = manuell ? bas * Math.max(0, stj - 2) * DRICKS_PER_STJARNA * (S.borste ? 1.2 : 1) : 0;
  return { stj, bas: Math.round(bas * myntFaktor()), dricks: Math.round(dricks * myntFaktor()), summa: Math.round((bas + dricks) * myntFaktor()) };
}
tvattHandelser({
  ljud: (n) => ljud.spela(n),
  steg: (s) => { guideHandelse(s); if (S.tvattade === 0) st8('steg_' + s); },
  inne: () => {},
  klar: (r) => {
    const p = betalning(r, true);
    geMynt(p.summa); geStj(p.stj);
    S.tvattade++; spara();
    ljud.spela('kassa');
    const bx = L.bay.x + L.bay.w / 2, by = L.bay.y + 20;
    flyttext(bx, by, '+' + tal(p.summa), PAL.gul1);
    if (p.dricks) flyttext(bx, by + 11, T(['Tip +{0}', 'Dricks +{0}'], tal(p.dricks)), PAL.filt0);
    G.stjar = { n: p.stj, t: performance.now() };
    skickaMynt(bx, by, p.summa);
    if (S.tvattade === 1) { st8('forsta_vinst'); st8('forsta_bil'); }
    if (S.tvattade === 3) st8('tre_bilar');
    guideHandelse('bil_klar');
    efterBil(r, p.stj);
  },
  tom: () => {},
});
// det som händer efter varje tvättad bil (egen eller personalens): Bilboken, specialbilen och dagens mål
function efterBil(r, stj) {
  const bok = laggIBoken(r.modell);
  const kort = [];
  if (r.special) {
    S.special.klar = true; spara(); st8('specialbil');
    kort.push(['nybil', { modell: r.modell, titel: T(['Today\'s special car!', 'Dagens specialbil!']), text: T(['The {0} paid three times the price. Come back tomorrow for a new one!', '{0} betalade tre gånger så mycket. I morgon kommer en ny!'], T(BILAR[r.modell].namn)) }]);
  } else if (bok.ny && !guideAktiv() && S.tvattade > 1) {
    kort.push(['nybil', { modell: r.modell, titel: T(['New in the Car Book!', 'Ny i Bilboken!']), text: T(['{0}: {1} of {2} cars collected.', '{0}: {1} av {2} bilar samlade.'], T(BILAR[r.modell].namn), bokAntal(), BILAR.length) }]);
  }
  if (bok.sida >= 0) {
    const s = SIDOR[bok.sida];
    st8('bok_sida_' + bok.sida); ljud.spela('cheer');
    kort.push(['beloning', { titel: T(['Car Book page complete!', 'En sida i Bilboken är full!']), ikon: s.pris.typ === 'borste' ? 'borste' : 'mynt',
      text: s.pris.typ === 'borste' ? T(['You earned the Golden Brush: +20% tips and a wider brush, forever.', 'Du fick Gyllene borsten: +20 % dricks och en bredare borste, för alltid.']) : T(['{0} coins from the Car Book club!', '{0} mynt från Bilboksklubben!'], tal(s.pris.mynt)),
      sedan: () => happyMoment('bok', speldagar()) }]);
  }
  if (raknaBil() && !G.dagVisad) dagKlar();
  for (const [n, d] of kort) visa(n, d);
}
function dagKlar() {
  const n = S.dag.n, mynt = Math.round(dagBelonning(n, S.plats) * myntFaktor());
  G.dagVisad = true;
  geMynt(mynt); geStj(DAG_STJARNOR);
  ljud.spela('levelup'); st8('dag_klar_' + Math.min(n, 30));
  visa('dagklar', { n, bilar: S.dag.bilar, mynt, stj: DAG_STJARNOR, nasta: dagMal(n + 1), sedan: () => {
    nastaDag(); G.dagVisad = false;
    happyMoment('dag', speldagar());
    if (canAsk() && !S.sett.notisFragad) { S.sett.notisFragad = true; spara(); visa('notis'); }
    rapportera();
    setTimeout(erbjudanden, 300);
  } });
}

// ---------- kön och gatorna med personal ----------
garageHandelser({
  autoKlar: (bil, summa, i) => {
    geMynt(summa); geStj(1); S.auto++; S.tvattade++; spara();
    const gw = Math.floor((V.W - 8) / Math.max(2, Math.min(5, GA.gator.length + (gataKost() != null ? 1 : 0))));
    const x = 4 + i * gw + gw / 2, y = L.gator + 10;
    flyttext(x, y, '+' + tal(summa), PAL.gul1); skickaMynt(x, y, summa);
    ljud.spela('coins');
    if (S.auto === 1) st8('forsta_auto');
    efterBil(bil, 3);
  },
  gick: (k) => {
    ljud.spela('horn');
    const nu = performance.now();
    if (nu - G.kundGickT > 15000 && !oppen()) { G.kundGickT = nu; toast(T(['A customer got tired of waiting and drove off!', 'En kund tröttnade på att vänta och åkte iväg!']), PAL.ora0); }
    st8('kund_gick');
  },
  full: () => {
    if (!S.erbj.gata && !ager('extragata') && !guideAktiv() && S.tvattade >= 5) { S.erbj.gata = true; spara(); setTimeout(() => visaE('extragata', { skal: T(['The queue is full and customers are leaving! One more lane washes them right away.', 'Kön är full och kunderna åker iväg! En gata till tvättar dem direkt.']) }), 200); }
  },
  ny: () => {},
});

// ---------- erbjudanden (G2 Startpaketet, köpen där spelaren möter dem) ----------
const START_H = 72;
const startKvar = () => (S.erbj.start ? Math.max(0, S.erbj.start + START_H * 3600e3 - Date.now()) : 0);
function visaE(k, data = {}) { if (ager(k)) return; st8('erbjudande_visat'); st8('erbj_' + k); visa('erbjudande', { k, ...data }); }
function erbjudanden() {
  if (oppen() || guideAktiv()) return;
  const sess = S.ab === 'b' ? 2 : 3;
  if (!ager('startpaket') && S.dag.n >= 2 && S.sessioner >= sess && !S.erbj.start) { S.erbj.start = Date.now(); spara(); }
  if (startKvar() && !S.erbj.startSedd && !ager('startpaket')) { S.erbj.startSedd = true; spara(); visaE('startpaket', { kvar: startKvar, skal: T(['A one-time offer for new car wash owners!', 'Ett engångserbjudande för nya biltvättsägare!']) }); }
}

// ---------- köpen ----------
async function kop(k) {
  if (ager(k)) return;
  st8('kop_tryck_' + k);
  const r = await buy(k);
  if (r === 'ok') { st8(`kop:${k}:d${speldagar()}`); kopt(k); }
  else if (r === 'web') visa('info', { titel: T(['In the app', 'I appen']), text: T(['Purchases are made in the iPhone and iPad app.', 'Köpen görs i appen på iPhone och iPad.']) });
  else if (r === 'pending') toast(T(['Waiting for approval…', 'Väntar på godkännande …']));
  else if (r === 'error') toast(T(['The purchase did not go through.', 'Köpet gick inte igenom.']), PAL.rod0);
}
function kopt(k) {
  ljud.spela('kassa');
  if (R.namn === 'erbjudande' || R.namn === 'butik') stang();
  if (k === 'lyxbox' || k === 'allt') { rensaCache(); musikNu(); }
  visa('beloning', { titel: T(['Thank you!', 'Tack!']), ikon: 'gava', text: T(['{0} is yours. Enjoy your car wash!', '{0} är din. Lycka till med biltvätten!'], T(KOP[k].namn)) });
}

// ---------- rutornas handlingar ----------
handlingar({
  ljud: (n) => ljud.spela(n),
  visad: (namn) => {
    st8('ruta_' + namn);
    if (namn === 'butik') st8('butik_oppnad');
    if (namn === 'bok') ljud.spela('page');
    if (namn === 'vanner') { vanner.lista(idag()).then((l) => { G.vanLista = (l?.vanner || []); }).catch(() => {}); }
    if (namn === 'topp') { G.topp = null; rapportera(); vanner.topp(idag()).then((t) => { G.topp = t || { topp: [], cachad: true }; }).catch(() => { G.topp = { topp: [], cachad: true }; }); }
    if (namn === 'fler') hamtaFler();
    if (namn === 'uppgr' && guideSteg() === 'uppgr') { const c = utrKost('skum'); if (S.mynt < c) { S.mynt = c; spara(); } }
    if (namn === 'personal' && guideSteg() === 'gata') { const c = (gataKost() || 0) + 500; if (S.mynt < c) { S.mynt = c; spara(); } }
  },
  stangd: (namn) => { if (['butik', 'uppgr', 'personal', 'platser', 'bok', 'dagklar'].includes(namn)) setTimeout(erbjudanden, 50); },
  kopt: (k) => { ljud.spela('build'); st8('utr_' + k + '_' + niva(k)); toast(T(['{0} level {1}!', '{0} nivå {1}!'], T(UTR[k].namn), niva(k)), PAL.gul0); },
  saknas: (s) => {
    ljud.spela('warn');
    if (s) { toast(s, PAL.ora0); return; }
    skaka(senastTryckt());
    toast(T(['Not enough coins yet.', 'Inte tillräckligt med mynt än.']), PAL.ora0, { d: 4, kop: 'myntficka' });
    st8('mynt_saknas');
  },
  tunnelLas: () => { if (!S.erbj.gyllene && !ager('gyllene')) { S.erbj.gyllene = true; spara(); setTimeout(() => { if (R.namn === 'uppgr') stang(); visaE('gyllene', { skal: T(['Double coins from every car gets you to the tunnel much faster.', 'Dubbla mynt från varje bil tar dig till tunneln mycket snabbare.']) }); }, 900); } },
  nyGata: () => { ljud.spela('build'); st8('gata_' + S.gator); toast(T(['Lane {0} is open! Hire someone to run it.', 'Gata {0} är öppen! Anställ någon som sköter den.'], S.gator), PAL.gul0); },
  anstalld: (n) => { ljud.spela('cheer'); st8('anstalld_' + n); toast(T(['{0} is hired and starts washing!', '{0} är anställd och börjar tvätta!'], n.charAt(0).toUpperCase() + n.slice(1)), PAL.gul0); },
  tranad: (n) => { ljud.spela('levelup'); st8('tranad_' + n); toast(T(['{0} got faster!', '{0} blev snabbare!'], n.charAt(0).toUpperCase() + n.slice(1)), PAL.gul0); },
  flyttat: (i) => {
    ljud.spela('levelup'); st8('plats_' + i); rensaCache();
    GA.ko = []; G.dagVisad = false;
    visa('beloning', { titel: T(['Welcome to {0}!', 'Välkommen till {0}!'], T(PLATSER[i].namn)), ikon: 'plats', text: T(['New cars, bigger prices: {0} coins per wash. Your old car wash keeps earning money for you.', 'Nya bilar och högre priser: {0} mynt per tvätt. Din gamla biltvätt fortsätter att tjäna pengar åt dig.'], tal(PLATSER[i].pris)), sedan: () => { happyMoment('plats', speldagar()); rapportera(); } });
  },
  plats: (i) => { rensaCache(); GA.ko = []; st8('byt_plats_' + i); toast(T(PLATSER[i].namn), PAL.gul0); },
  toast: (s) => toast(s, PAL.gul0),
  startKvar,
  gava: () => {
    const res = taGava(); if (!res) return;
    ljud.spela('gift'); st8('gava');
    visa('beloning', { titel: T(['Daily gift!', 'Dagens gåva!']), ikon: 'gava', text: res.stj ? T(['{0} coins and {1} stars!', '{0} mynt och {1} stjärnor!'], tal(res.mynt), res.stj) : T(['{0} coins for the car wash!', '{0} mynt till biltvätten!'], tal(res.mynt)) });
    skickaMynt(V.W / 2, V.H / 2, res.mynt);
  },
  pris: (k) => priceText(k), kop,
  aterstall: async () => { const n = await restore(false); if (n === 'web') toast(T(['Purchases are made in the app.', 'Köpen görs i appen.'])); else if (n === 'error') toast(T(['Could not reach the App Store.', 'Kunde inte nå App Store.']), PAL.rod0); else toast(n ? T(['{0} purchases restored.', '{0} köp återställda.'], n) : T(['No purchases to restore.', 'Inga köp att återställa.'])); },
  nollstall: async () => { const r = await vanner.nollstall(); toast(r.ok ? T(['Friend code erased. You got a new one.', 'Kompiskoden är raderad. Du har fått en ny.']) : T(['No connection right now.', 'Inget nät just nu.'])); if (r.ok) G.vanLista = []; },
  minKod: () => vanner.kod(), bjudIn: () => { const k = vanner.kod(); if (k) { st8('bjud_in'); shareInvite(k); } else toast(T(['No connection right now.', 'Inget nät just nu.'])); },
  vanLista: () => G.vanLista,
  laggTill: async (kod) => { const r = await vanner.laggTill(kod); if (r?.ok) { G.vanLista = r.vanner || G.vanLista; toast(T(['Friend added!', 'Kompis tillagd!']), PAL.gul0); st8('van_tillagd'); } else toast({ kod: T(['No player has that code.', 'Ingen spelare har den koden.']), egen: T(['That is your own code.', 'Det är din egen kod.']), full: T(['Your friend list is full.', 'Kompislistan är full.']) }[r?.fel] || T(['No connection right now.', 'Inget nät just nu.']), PAL.rod0); },
  topp: () => G.topp,
  vaxlaMusik: () => { ljud.vaxlaMusik(); musikNu(); }, vaxlaLjud: () => ljud.vaxlaLjud(),
  notisPa: () => notisOn(), vaxlaNotis: () => setNotis(!notisOn()),
  guide: () => { startaOm(3); st8('guide_omstart'); },
  betyg: () => { st8('betyg_lank'); openUrl(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); },
  lank: (k) => openUrl(WEB + (k === 'privacy' ? 'privacy.html' : 'support.html')),
  versionsrad: () => G.info || `Car Wash Tycoon ${VERSION}`,
  flerLista: () => G.fler, oppnaApp: (a) => { st8('fler_spel_tryck'); openUrl(a.url); },
  notisJa: () => { askOnce(); }, notisNej: () => declineAsk(),
});
guideHandlingar({ st8, klar: () => { GA.paus = false; GA.nasta = 1; toast(T(['Your car wash is open. Good luck!', 'Din biltvätt är öppen. Lycka till!']), PAL.gul0); }, hoppad: () => { GA.paus = false; GA.nasta = 1; } });
// veckans tvättade bilar till topplistan och kompisarna
let sistRapport = 0;
function rapportera() {
  const nu = Date.now(); if (nu - sistRapport < 20000) return; sistRapport = nu;
  try { vanner.rapportera({ dag: idag(), stjarnor: S.vecka.v === veckaNu() ? S.vecka.n : 0, tips: S.tvattade, ledtradar: S.plats, streak: svitNu(), rang: S.plats + 1 }); } catch { /* inget nät */ }
}

// «Fler spel från 8bitcat» (regel 9): App Store-listan från appar.8bitcat.io, reserv utan nät
const RESERV = [
  ['6818844405', 'Pixelcity: Life Sim'], ['6844266864', 'Add & Conquer'], ['6845627013', 'Kurvkungen'], ['6845551031', 'Survive the Sea'],
  ['6843474604', 'Moon Dust Inc'], ['6843512242', 'Last Fire: Survive the Night'], ['6839119728', 'Smartphone Empire: Tycoon'],
  ['6840295031', 'Imperium: Laws & Nations'], ['6843678986', '2011 Jupiter Incident Lite'], ['6846817380', 'Tinker Lane'],
];
const flerUrl = (id) => `https://apps.apple.com/app/id${id}?pt=129555837&ct=carwash-flerspel&mt=8`;
async function hamtaFler() {
  if (G.fler.length) return;
  const reserv = RESERV.map(([id, namn]) => ({ id, namn, ikon: `img/more/${id}.jpg`, url: flerUrl(id) }));
  let lista = reserv;
  try { const l = await window.flerspel8?.hamta({ app: STATS_APP, bundle: BUNDLE, reserv }); if (l?.length) lista = l; } catch { /* reserven */ }
  G.fler = lista.filter((a) => String(a.id) !== String(APP_STORE_ID)).map((a) => { const b = new Image(); b.src = a.ikon || `img/more/${a.id}.jpg`; return { ...a, url: flerUrl(a.id), bild: b }; });
}

// ---------- skärmen: överst stjärnor, mynt och meny, sedan dagens mål, scenen och längst ner fem knappar ----------
const NAV_H = 40, HUD_H = 26, TB_H = 22;
const NAV = [
  ['uppgr', 'uppgr', ['Equipment', 'Utrustning'], () => visa('uppgr')],
  ['personal', 'personal', ['Staff', 'Personal'], () => visa('personal')],
  ['platser', 'plats', ['Places', 'Platser'], () => visa('platser')],
  ['bok', 'bok', ['Car Book', 'Bilboken'], () => visa('bok', { sida: 0 })],
  ['butik', 'gava', ['Shop', 'Butik'], () => visa('butik')],
];
function ritaSpel(t) {
  const sy = V.top + HUD_H + TB_H, navY = V.H - V.bot - NAV_H, h = Math.max(250, navY - sy);
  if (L.sy !== sy || L.w !== V.W || L.h !== h) layout(sy, V.W, h);
  rect(0, 0, V.W, V.H, PAL.plo4);
  ritaScen(t, {
    bay: (b, tt) => { ritaTvatt(b, tt); ritaBestallning(b, tt); ritaHand(b, tt); },
    gata: () => visa('personal'),
    nyGata: () => visa('personal'),
  });
  ritaVerktyg(t);
  // flytande siffror
  G.flyt = G.flyt.filter((f) => { f.t += 1 / 60; skriv(f.s, Math.round(f.x), Math.round(f.y - f.t * 16), { align: 'c', color: f.farg, shadow: PAL.kontur }); return f.t < 1.4; });
  // stjärnorna från kunden
  if (G.stjar && performance.now() - G.stjar.t < 1600) {
    const a = (performance.now() - G.stjar.t) / 1600, n = G.stjar.n, sx = Math.round(V.W / 2 - n * 6), syy = L.bay.y + 34 - Math.round(a * 6);
    for (let i = 0; i < n; i++) if (a * 6 > i * 0.4) bild(GR.ikon('stjarna'), sx + i * 12, syy);
  }
  ritaHud(t);
  ritaToolbar(t);
  ritaNav(t, navY);
  ritaFlygMynt(t);
}
// beställningen i en liten skylt uppe till vänster i boxen
function ritaBestallning(b, t) {
  const B = W.bil;
  if (!B || W.fas === 'tom') return;
  const s = T(BESTALL[B.bestall].namn), w = textW(s) + 24, x = b.x + 3, y = b.y + 3;
  rect(x, y, w, 14, PAL.kontur); rect(x + 1, y + 1, w - 2, 12, B.special ? PAL.gul0 : PAL.gr0); rect(x + 1, y + 1, w - 2, 1, PAL.vit);
  const f = figur(utseende(B.modell * 7 + 3, 'kund'), 0, 0);
  g.save(); g.beginPath(); g.rect(x + 2, y + 1, 14, 12); g.clip(); bild(f, x + 1, y + 1); g.restore();
  skriv(s, x + 19, y + 4, { color: PAL.ink });
  if (B.special) { const sw = textW('x3') + 18; rect(x + w + 2, y, sw, 14, PAL.kontur); rect(x + w + 3, y + 1, sw - 2, 12, PAL.ora2); bild(GR.ikon('stjarna'), x + w + 3, y + 1); skriv('x3', x + w + 16, y + 4, { color: PAL.vit }); }
}
// raden under boxen: tvättstegen med det nuvarande upplyst, och tunneln
function ritaVerktyg(t) {
  const y = L.verktyg, w = V.W;
  rect(0, y, w, 24, PAL.plo3); rect(0, y, w, 1, PAL.plo1);
  const B = W.bil;
  if (!B || W.fas === 'tom' || W.fas === 'in') { skriv(koLangd() ? T(['Next car is coming…', 'Nästa bil kör in …']) : T(['Waiting for the next car…', 'Väntar på nästa bil …']), w / 2, y + 8, { align: 'c', color: PAL.gr3 }); return; }
  const steg = B.steg, harTunnel = niva('tunnel') > 0 && W.fas === 'tvatt';
  const tw = harTunnel ? w - 54 : w - 8, cw = Math.floor(tw / steg.length);
  steg.forEach((s, i) => {
    const x = 4 + i * cw, nu = i === W.steg && W.fas === 'tvatt', klart = i < W.steg || W.fas !== 'tvatt';
    rect(x, y + 3, cw - 2, 18, PAL.kontur);
    rect(x + 1, y + 4, cw - 4, 16, nu ? PAL.bla2 : klart ? PAL.filt2 : PAL.plo2);
    if (nu) { rect(x + 1, y + 4, Math.round((cw - 4) * Math.min(1, framsteg())), 2, PAL.gul1); if (Math.floor(t * 3) % 2) rect(x, y + 3, cw - 2, 1, PAL.gul1); }
    bild(GR.ikon(s), x + 2, y + 7);
    const namn = T(VERKTYG[s].namn);
    if (textW(namn) + 16 <= cw - 4) skriv(namn, x + 15, y + 9, { color: PAL.vit, shadow: PAL.kontur });
    if (klart) bild(GR.ikon('bock'), x + cw - 14, y + 7);
  });
  if (harTunnel) knapp('tunnel', w - 49, y + 3, 45, 18, T(['Tunnel', 'Tunnel']), () => startaTunnel(), { farg: 'ora', nyp: 2 });
}
// mynt som flyger till räknaren när en bil betalar. Räknaren väntar in mynten, räknar upp och studsar.
function skickaMynt(x, y, summa) {
  if (!summa) return;
  const t = performance.now() / 1000, n = Math.min(6, 2 + Math.floor(Math.log10(summa + 1)));
  for (let i = 0; i < n; i++) G.flygMynt.push({ x, y, t0: t + i * 0.07, v: i === n - 1 ? summa - Math.floor(summa / n) * (n - 1) : Math.floor(summa / n), dx: (Math.random() - 0.5) * 30 });
  G.iLuften += summa;
}
function ritaFlygMynt(t) {
  const tx = Math.round(V.W / 2 - 30), ty = V.top + 13, ik = GR.ikon('mynt');
  G.flygMynt = G.flygMynt.filter((m) => {
    const a = (t - m.t0) / 0.6;
    if (a >= 1) { G.iLuften = Math.max(0, G.iLuften - m.v); G.myntStuds = t; return false; }
    if (a < 0) return true;
    const e = a * a * (3 - 2 * a), cx = m.x + m.dx, cy = m.y - 50;
    const x = (1 - e) ** 2 * m.x + 2 * (1 - e) * e * cx + e * e * tx, y = (1 - e) ** 2 * m.y + 2 * (1 - e) * e * cy + e * e * ty;
    bild(ik, Math.round(x - 6), Math.round(y - 6));
    return true;
  });
}
function visatSaldo() {
  const mal = S.mynt - G.iLuften;
  if (G.visMynt == null || mal < G.visMynt) G.visMynt = mal;
  else if (mal > G.visMynt) G.visMynt = Math.min(mal, G.visMynt + Math.max(1, Math.ceil((mal - G.visMynt) * 0.18)));
  return G.visMynt;
}
function ritaHud(t) {
  const y = V.top;
  rect(0, 0, V.W, y + HUD_H, PAL.plo4); rect(0, y + HUD_H - 1, V.W, 1, PAL.plo2);
  // stjärnmätaren mot nästa plats
  const n = nastaPlats(), stj = S.stj[S.plats];
  bild(GR.ikon('stjarna'), 4, y + 4);
  skriv(n ? `${tal(Math.min(stj, n.stj))}/${tal(n.stj)}` : tal(stj), 18, y + 4, { color: PAL.gul0, shadow: PAL.kontur });
  stapel(18, y + 15, 48, 6, n ? stj / n.stj : 1, PAL.gul2, PAL.plo3);
  if (n && stj >= n.stj) prick(66, y + 4);
  zon('hud_stj', 2, y + 2, 68, 22, () => visa('platser'));
  // mynt
  const studs = t - G.myntStuds < 0.15 ? 2 : 0, mx = Math.round(V.W / 2 - 30);
  bild(GR.ikon('mynt'), mx - 6, y + 7 - studs);
  skriv(tal(visatSaldo()), mx + 9, y + 9 - studs, { color: studs ? PAL.vit : PAL.gul1, shadow: PAL.kontur });
  zon('hud_mynt', mx - 8, y + 2, 72, 22, () => visa('butik'));
  // menyn (paus, inställningar, guiden, språk)
  const ms = T(['Menu', 'Meny']), mw = Math.min(64, textW(ms) + 23);
  knapp('hud_install', V.W - mw - 3, y + 3, mw, 20, ms, () => visa('install'), { farg: 'plo', ikon: GR.ikon('install'), nyp: 3 });
}
// dagens mål, dagens gåva, specialbilen och kompisarna
function ritaToolbar(t) {
  const y = V.top + HUD_H;
  rect(0, y, V.W, TB_H, PAL.plo3); rect(0, y + TB_H - 1, V.W, 1, PAL.plo2);
  const knappar = 2 + (specialIdag().klar ? 0 : 1), kw = 26, malW = V.W - 8 - knappar * (kw + 3);
  const mal = dagensMal(), del = Math.min(1, S.dag.bilar / mal);
  rect(4, y + 3, malW, TB_H - 6, PAL.kontur); rect(5, y + 4, malW - 2, TB_H - 8, PAL.plo2);
  rect(5, y + 4, Math.round((malW - 2) * del), TB_H - 8, PAL.filt2); rect(5, y + 4, Math.round((malW - 2) * del), 1, PAL.filt0);
  skriv(T(['Day {0}: {1}/{2} cars', 'Dag {0}: {1}/{2} bilar'], S.dag.n, Math.min(S.dag.bilar, mal), mal), 4 + malW / 2, y + 7, { align: 'c', color: PAL.vit, shadow: PAL.kontur });
  zon('dag_mal', 4, y + 2, malW, TB_H - 4, () => visa('info', { titel: T(['Today\'s goal', 'Dagens mål']), text: T(['Wash {0} cars to finish day {1}. Each day gives coins and stars, and stars open the next place.', 'Tvätta {0} bilar för att klara dag {1}. Varje dag ger mynt och stjärnor, och stjärnor öppnar nästa plats.'], mal, S.dag.n) }));
  let x = 4 + malW + 3;
  knapp('tb_gava', x, y + 2, kw, TB_H - 4, '', () => visa('gava'), { farg: gavaKlar() ? 'gul' : 'papp', ikon: GR.ikon('gava'), nyp: 2 });
  if (gavaKlar()) prick(x + kw - 3, y + 3);
  x += kw + 3;
  if (!specialIdag().klar) {
    knapp('tb_special', x, y + 2, kw, TB_H - 4, '', () => visa('info', { titel: T(['Today\'s special car', 'Dagens specialbil']), text: T(['Today a {0} comes to wash. It pays three times the price!', 'I dag kommer en {0} och vill bli tvättad. Den betalar tre gånger så mycket!'], T(BILAR[specialIdag().modell].namn)) }), { farg: 'ora', ikon: GR.ikon('stjarna'), nyp: 2 });
    x += kw + 3;
  }
  knapp('tb_vanner', x, y + 2, kw, TB_H - 4, '', () => visa('vanner'), { farg: 'papp', ikon: GR.ikon('vanner'), nyp: 2 });
}
function ritaNav(t, y) {
  rect(0, y, V.W, V.H - y, PAL.plo4); rect(0, y, V.W, 1, PAL.plo1);
  const n = NAV.length, bw = Math.floor((V.W - 8) / n);
  NAV.forEach(([id, ik, namn, f], i) => {
    const x = 4 + i * bw;
    knapp('nav_' + id, x + 1, y + 3, bw - 2, NAV_H - 6, '', f, { farg: id === 'butik' ? 'ora' : 'papp', nyp: 2 });
    const ic = GR.ikon(ik);
    bild(ic, x + Math.floor((bw - ic.width) / 2), y + 6);
    let s = T(namn); while (textW(s) > bw - 4 && s.length > 3) s = s.slice(0, -1);
    skriv(s, x + bw / 2, y + 20, { align: 'c', color: id === 'butik' ? PAL.vit : PAL.ink });
    if (id === 'uppgr' && kanUppgradera()) prick(x + bw - 6, y + 4);
    if (id === 'personal' && kanPersonal()) prick(x + bw - 6, y + 4);
    if (id === 'platser' && nastaPlats() && S.stj[S.plats] >= nastaPlats().stj && S.mynt >= nastaPlats().kost) prick(x + bw - 6, y + 4);
    if (id === 'butik' && startKvar() && !ager('startpaket')) { const s2 = timmar(startKvar()).replace(/ \d+ min$/, ''), w = textW(s2) + 5; rect(x + bw - w - 2, y + 1, w, 9, PAL.kontur); rect(x + bw - w - 1, y + 2, w - 2, 7, PAL.ora2); skriv(s2, x + bw - 2 - w / 2, y + 2, { align: 'c', color: PAL.vit }); }
  });
}
const kanUppgradera = () => ['skum', 'borste', 'skolj', 'flakt', 'vax'].some((k) => { const c = utrKost(k); return c != null && S.mynt >= c; });
const kanPersonal = () => (gataKost() != null && S.dag.n >= gataDag() && S.mynt >= gataKost()) || (S.gator - 1 + (ager('extragata') ? 1 : 0) > anstallda().length && S.mynt >= 500);

// ---------- pekskärmen ----------
pekskarm({ tryck: (id) => guideTryck(id), ljud: (n) => { ljud.vacka(); ljud.spela(n); }, sparning: () => ljud.vacka() });
// ---------- appen i bakgrunden ----------
document.addEventListener('visibilitychange', () => {
  ljud.tyst(document.hidden);
  if (document.hidden) { S.borta = Date.now(); spara(true); rapportera(); return; }
  const res = bortaTvatt();
  if (res && !guideAktiv() && res.sek > 600 && (res.summa || !res.folk)) { visa('bort', { res }); if (res.antal) st8('borta_tvatt'); }
});
startShop((k) => { if (k) kopt(k); });
startNotify((djup) => { if (djup === 'kassa') visa('personal'); else if (gavaKlar()) visa('gava'); });
const visaInfo = () => appinfo().then((i) => { G.info = `Car Wash Tycoon ${i.spel}` + (i.app ? ` · app ${i.app}` : '') + (i.vantar ? ` · ${T(['update ready', 'uppdatering klar'])}` : ''); }).catch(() => {});
vidAppinfo(visaInfo); visaInfo();
if (nySpelare) st8('ny_spelare');
// första bilen, eller det personalen gjorde medan spelaren var borta, och välkommen tillbaka
{
  if (guideAktiv()) { GA.paus = true; laggIKo(forstaKund()); }
  const res = nySpelare ? null : bortaTvatt();
  if (res && !guideAktiv() && (res.summa || res.sek > 3600)) { visa('bort', { res }); if (res.antal) st8('borta_tvatt'); }
  if (borta >= 3 && !nySpelare) {
    const gava = Math.round((borta >= 14 ? 1500 : borta >= 7 ? 800 : 400) * (1 + S.plats * 0.6));
    S.mynt += gava; spara(true); st8('valkommen_tillbaka');
    visa('beloning', { titel: T(['Welcome back!', 'Välkommen tillbaka!']), ikon: 'gava', text: T(['The muddy cars missed you! A welcome-back gift: {0} coins.', 'De leriga bilarna har saknat dig! En välkommen-tillbaka-gåva: {0} mynt.'], tal(gava)) });
  }
  if (!guideAktiv() && gavaKlar() && !nySpelare) visa('gava');
  if (S.dag.bilar >= dagensMal() && !guideAktiv()) setTimeout(dagKlar, 600);
  if (!guideAktiv()) setTimeout(erbjudanden, 400);
}
window.__visa = visa; window.__stang = stang; window.__V = V; window.__L = L; window.__zon = zonAv; window.__guide = () => guideSteg();

// ---------- bildrutan ----------
let forra = performance.now();
function ritaToast(nu) {
  const tt = G.toast;
  if (!tt) return;
  const a = (nu - tt.t) / 1000;
  if (a > tt.d) { G.toast = null; return; }
  const rader = Math.min(2, Math.ceil((textW(tt.s) + 20) / (V.W - 20)));
  const w = Math.min(V.W - 20, textW(tt.s) + 20), x = Math.round((V.W - w) / 2), y = V.H - V.bot - NAV_H - 16 - rader * 11 + Math.round(Math.max(0, 0.15 - a) * 60);
  if (tt.kop && !S.kop.own?.[tt.kop]) {
    const kw = Math.min(V.W - 20, 176), kx = Math.round((V.W - kw) / 2), ky = V.H - V.bot - NAV_H - 50;
    panel(kx, ky, kw, 44, 'mork');
    skriv(tt.s, V.W / 2, ky + 6, { align: 'c', color: tt.f });
    knapp('toast_kop', kx + 6, ky + 18, kw - 12, 20, T(KOP[tt.kop].namn) + ' · ' + (priceText(tt.kop) || KOP[tt.kop].usd), () => { G.toast = null; kop(tt.kop); }, { farg: 'gron', ikon: GR.ikon('mynt'), ljud: 'tap' });
    return;
  }
  panel(x, y, w, 10 + rader * 11, 'mork');
  if (rader === 1) skriv(tt.s, V.W / 2, y + 6, { align: 'c', color: tt.f });
  else { const ord = tt.s.split(' '), half = Math.ceil(ord.length / 2); skriv(ord.slice(0, half).join(' '), V.W / 2, y + 5, { align: 'c', color: tt.f }); skriv(ord.slice(half).join(' '), V.W / 2, y + 16, { align: 'c', color: tt.f }); }
}
const TVATTSTEG = ['skum', 'borste', 'resten'];
function bildruta(nu) {
  const dt = Math.min(0.1, (nu - forra) / 1000); forra = nu;
  const t = nu / 1000;
  const paus = oppen();
  const gs = guideSteg(), guideTvatt = !gs || TVATTSTEG.includes(gs);
  if (gs && !TVATTSTEG.includes(gs) && gs !== 'mal') GA.paus = true;
  if (gs === 'mal') GA.paus = false;
  if (!paus) {
    uppdateraGarage(dt, { guide: !!gs && TVATTSTEG.includes(gs), specialIBox: !!W.bil?.special });
    if (boxTom() && koLangd() && L.bay) { const k = taFranKo(); if (k) nyBil(k, L.bay.w - 6); }
  }
  if (L.bay) uppdateraTvatt(paus ? 0 : dt, L.bay, !paus && guideTvatt);
  ritaSpel(t);
  ritaRuta(t);
  ritaGuide({ var: 'spel', ruta: R.namn }, t);
  ritaToast(nu);
  zonerKlara();
  requestAnimationFrame(bildruta);
}
anpassa();
addEventListener('resize', anpassa);
musikNu();
requestAnimationFrame(bildruta);
setInterval(() => { if (!document.hidden) rapportera(); }, 120000);
