// Car Wash Tycoon – siffrorna: platserna, bilarna, beställningarna, utrustningen, gatorna, personalen, dagens mål,
// dagens gåva och köpen. Allt som går att balansera ligger här (tools/sim.mjs räknar på det).

// ---------- platserna (Glimmersby) ----------
// pris = grundpris för en tvätt, stj = stjärnor som krävs på förra platsen, kost = mynt för att flytta in,
// bilar = bilmodellerna som kommer dit, takt = sekunder mellan två kunder i grunden
export const PLATSER = [
  { id: 'vag', namn: ['Country Road', 'Landsvägen'], pris: 20, stj: 0, kost: 0, bilar: [0, 1, 2], takt: 8.5, himmel: 0 },
  { id: 'centrum', namn: ['Town Square', 'Centrum'], pris: 34, stj: 40, kost: 2500, bilar: [3, 4, 5], takt: 7.5, himmel: 1 },
  { id: 'hamn', namn: ['Harbour', 'Hamnen'], pris: 55, stj: 120, kost: 12000, bilar: [6, 7, 4], takt: 7, himmel: 2 },
  { id: 'rally', namn: ['Rally Track', 'Rallybanan'], pris: 85, stj: 280, kost: 45000, bilar: [8, 9, 1], takt: 6.5, himmel: 3 },
  { id: 'lyx', namn: ['Luxury Lane', 'Lyxgatan'], pris: 130, stj: 560, kost: 150000, bilar: [10, 11, 3], takt: 6, himmel: 4 },
];

// ---------- bilmodellerna (Bilboken) ----------
// typ styr formen (bilar.js), f = hur stor bilen är (mer att tvätta = mer betalt och längre tid), lera = hur smutsig
export const BILAR = [
  { namn: ['Muddy Pickup', 'Lerig pickup'], typ: 'pickup', farg: 'rod', f: 1.0, lera: 0.62 },
  { namn: ['Family Wagon', 'Familjekombi'], typ: 'kombi', farg: 'gron', f: 1.0, lera: 0.5 },
  { namn: ['Tiny Hatch', 'Liten halvkombi'], typ: 'mini', farg: 'bla', f: 0.85, lera: 0.5 },
  { namn: ['Town Taxi', 'Stadstaxi'], typ: 'taxi', farg: 'gul', f: 1.0, lera: 0.4 },
  { namn: ['Minibus', 'Minibuss'], typ: 'buss', farg: 'ora', f: 1.2, lera: 0.45 },
  { namn: ['Bakery Van', 'Bagarbil'], typ: 'skap', farg: 'vit', f: 1.15, lera: 0.42 },
  { namn: ['Harbour Truck', 'Hamnlastbil'], typ: 'last', farg: 'bla', f: 1.5, lera: 0.6 },
  { namn: ['Fish Van', 'Fiskbil'], typ: 'skap', farg: 'turkos', f: 1.15, lera: 0.55 },
  { namn: ['Rally Car', 'Rallybil'], typ: 'rally', farg: 'bla', f: 1.05, lera: 0.75 },
  { namn: ['Dune Buggy', 'Sandbuggy'], typ: 'buggy', farg: 'ora', f: 0.95, lera: 0.8 },
  { namn: ['Limousine', 'Limousin'], typ: 'limo', farg: 'svart', f: 1.45, lera: 0.32 },
  { namn: ['Sports Car', 'Sportbil'], typ: 'sport', farg: 'lila', f: 1.05, lera: 0.32 },
  // dagens specialbilar (betalar tre gånger så mycket)
  { namn: ['Ice Cream Van', 'Glassbil'], typ: 'glass', farg: 'ljusbla', f: 1.2, lera: 0.5, special: true },
  { namn: ['Vintage Car', 'Veteranbil'], typ: 'veteran', farg: 'gradde', f: 1.0, lera: 0.55, special: true },
  { namn: ['Fire Engine', 'Brandbil'], typ: 'brand', farg: 'rod', f: 1.6, lera: 0.55, special: true },
];
export const SPECIAL = [12, 13, 14];
// Bilbokens sidor: en full sida ger en belöning en gång
export const SIDOR = [
  { namn: ['Country and town', 'Landet och stan'], bilar: [0, 1, 2, 3, 4, 5], pris: { typ: 'borste' } },
  { namn: ['Harbour, rally and luxury', 'Hamn, rally och lyx'], bilar: [6, 7, 8, 9, 10, 11], pris: { typ: 'mynt', mynt: 40000 } },
  { namn: ['Special cars', 'Specialbilar'], bilar: [12, 13, 14], pris: { typ: 'mynt', mynt: 25000 } },
];

// ---------- beställningarna ----------
export const BESTALL = {
  tvatt: { namn: ['Wash', 'Tvätt'], f: 1, steg: ['skum', 'borste', 'skolj', 'flakt'] },
  vax: { namn: ['Wash + Wax', 'Tvätt + Vax'], f: 1.6, steg: ['skum', 'borste', 'skolj', 'flakt', 'vax'] },
};
export const VERKTYG = {
  skum: { namn: ['Foam', 'Skum'] }, borste: { namn: ['Brush', 'Borste'] }, skolj: { namn: ['Rinse', 'Skölj'] },
  flakt: { namn: ['Dry', 'Fläkt'] }, vax: { namn: ['Wax', 'Vax'] },
};
// sekunder för fem stjärnor (för en bil med f = 1), och dricks per stjärna över två
export const PAR = { tvatt: 15, vax: 20 };
export const DRICKS_PER_STJARNA = 0.12;
export const SPECIAL_F = 3;

// ---------- utrustningen (nivåer) ----------
export const UTR = {
  skum: { namn: ['Foam cannon', 'Skumkanon'], text: ['A wider foam spray. Staff lanes wash faster.', 'Bredare skumstråle. Gatorna med personal tvättar snabbare.'], kost: [120, 600, 2000, 6500, 18000], ikon: 'skum' },
  borste: { namn: ['Rotating brushes', 'Roterande borstar'], text: ['Scrub off more mud with each swipe.', 'Skrubba bort mer lera i varje drag.'], kost: [250, 900, 3000, 9000, 26000], ikon: 'borste' },
  skolj: { namn: ['Pressure washer', 'Högtryck'], text: ['Rinse off the foam faster.', 'Skölj bort skummet snabbare.'], kost: [200, 750, 2500, 7500, 22000], ikon: 'skolj' },
  flakt: { namn: ['Air dryer', 'Fläkt'], text: ['Blow the car dry in no time.', 'Blås bilen torr på nolltid.'], kost: [180, 700, 2200, 7000, 20000], ikon: 'flakt' },
  vax: { namn: ['Wax robot', 'Vaxrobot'], text: ['Wider polish, and staff lanes wax every car (+30%).', 'Bredare polering, och gatorna med personal vaxar varje bil (+30 %).'], kost: [500, 2000, 7000, 20000, 50000], ikon: 'vax' },
  skylt: { namn: ['Big sign', 'Reklamskylt'], text: ['+15% more customers per level.', '+15 % fler kunder per nivå.'], kost: [300, 1500, 6000, 20000], ikon: 'skylt' },
  kaffe: { namn: ['Coffee corner', 'Kaffehörna'], text: ['Customers wait 25% longer per level.', 'Kunderna väntar 25 % längre per nivå.'], kost: [400, 2500, 10000], ikon: 'kaffe' },
  tunnel: { namn: ['Wash tunnel', 'Tvättunnel'], text: ['Send your car through the tunnel with one tap, and staff lanes wash 35% faster.', 'Skicka din bil genom tunneln med ett tryck, och gatorna med personal tvättar 35 % snabbare.'], kost: [30000], ikon: 'tunnel' },
};
export const UTRORDNING = ['skum', 'borste', 'skolj', 'flakt', 'vax', 'skylt', 'kaffe', 'tunnel'];

// ---------- tvättgatorna och personalen ----------
// gata 1 är din egen. Gatorna 2–4 köps med mynt. Köpet Extra tvättgata ger en gata till med Kalle.
export const GATOR = [
  { kost: 0 }, { kost: 1200, dag: 1 }, { kost: 9000, dag: 3 }, { kost: 40000, dag: 6 },
];
export const PERSONAL = {
  majken: { namn: 'Majken', text: ['Fast and cheerful, always in her red cap.', 'Snabb och glad, alltid i röd keps.'], kost: 500 },
  bengt: { namn: 'Bengt', text: ['Uncle Bengt in his blue overalls. Slow but thorough.', 'Farbror Bengt i blå overall. Långsam men noggrann.'], kost: 3500 },
  sigge: { namn: 'Sigge', text: ['A rally fan who washes like a pit crew.', 'Rallyfantast som tvättar som ett depåteam.'], kost: 15000 },
  kalle: { namn: 'Kalle', text: ['Comes with the Extra Wash Lane.', 'Följer med Extra tvättgata.'], kost: 0, kop: 'extragata' },
};
export const PERSONALORDNING = ['majken', 'bengt', 'sigge', 'kalle'];
export const TRANING = [800, 3000, 10000, 30000];      // nästa nivå för en anställd (nivå 1 → 5)
export const AUTO_SEK = 22;          // sekunder per bil på en gata med personal (f = 1, ingen utrustning)
export const AUTO_BETALT = 0.75;     // en bil från en gata med personal betalar så här mycket av grundpriset
export const KO_MAX = 6;             // så många bilar får plats i kön
export const TALAMOD = 50;           // sekunder en kund väntar i kön
export const BORTA_MAX_H = 8;        // gatorna tjänar högst så här länge medan spelaren är borta
export const KEDJA_PER_MIN = 1.5;    // en tidigare plats tjänar grundpris × detta per minut (kedjan)

// ---------- dagens mål ----------
export const dagMal = (n) => Math.min(60, 4 + n * 3);
export const dagBelonning = (n, plats) => Math.round((60 + n * 40) * (1 + plats * 0.6));
export const DAG_STJARNOR = 5;

// ---------- dagens gåva (sju dagar, sedan börjar det om) ----------
export const GAVOR = [
  { mynt: 150 }, { mynt: 250 }, { mynt: 400 }, { mynt: 600 }, { mynt: 800, stj: 5, stor: true }, { mynt: 1200 }, { mynt: 2500, stj: 10, stor: true },
];

// ---------- köpen i App Store (usd = reservpris när App Store inte svarar) ----------
export const KOP = {
  startpaket: { namn: ['Starter Pack', 'Startpaket'], text: ['5,000 coins, Majken hired right away and a red foam cannon.', '5 000 mynt, Majken anställd direkt och en röd skumkanon.'], usd: '$1.99', mynt: 5000 },
  myntficka: { namn: ['Coin Bucket', 'Myntspann'], text: ['3,000 coins for new equipment.', '3 000 mynt till ny utrustning.'], usd: '$0.99', forbruk: true, mynt: 3000 },
  lyxbox: { namn: ['Deluxe Bay', 'Lyxboxen'], text: ['Neon signs, a checkered floor and rally music in your wash bay.', 'Neonskyltar, rutigt golv och rallymusik i tvättboxen.'], usd: '$2.99' },
  extragata: { namn: ['Extra Wash Lane', 'Extra tvättgata'], text: ['One more lane at every place, with Kalle who washes on his own.', 'En gata till på varje plats, med Kalle som tvättar själv.'], usd: '$3.99', popular: true },
  gyllene: { namn: ['Golden Foam', 'Gyllene skum'], text: ['Double coins from every car, forever.', 'Dubbla mynt från alla bilar, för alltid.'], usd: '$4.99' },
  allt: { namn: ['Car Wash King', 'Biltvättskung'], text: ['Golden Foam, the Extra Wash Lane, the Deluxe Bay and 100,000 coins.', 'Gyllene skum, Extra tvättgata, Lyxboxen och 100 000 mynt.'], usd: '$24.99', mynt: 100000, basta: true },
};
export const KOPORDNING = ['allt', 'startpaket', 'gyllene', 'extragata', 'lyxbox', 'myntficka'];
