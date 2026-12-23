// Car Wash Tycoon – siffrorna: platserna, bilarna, hallarna med personal och maskiner, områdena runt fabriken,
// dagens mål, dagens gåva och köpen. Allt som går att balansera ligger här (tools/sim.mjs räknar på det).
//
// Spelet: biltvätten är en fabrik sedd uppifrån. Bilarna kommer på gatan, väntar vid rödljuset och kör sedan genom
// hallarna i tur och ordning: tvätt, skölj, tork, puts, vax och interiör. I början tvättar och putsar gubbarna för
// hand; maskinerna (högtrycksbåge, borstar, tunnel …) gör det mycket snabbare. Varje byggd hall höjer priset för en bil.

// ---------- platserna (Glimmersby) ----------
// pris = vad en bil betalar för Tvätthallen (de andra hallarna lägger till sin del), stj = stjärnor som krävs på förra
// platsen, kost = mynt för att öppna fabriken där, dyr = så många gånger dyrare allt i fabriken är där (utöver priset per bil), bilar = modellerna som kommer dit, takt = sekunder mellan kunderna
export const PLATSER = [
  { id: 'vag', namn: ['Country Road', 'Landsvägen'], pris: 20, stj: 0, kost: 0, dyr: 1, bilar: [0, 1, 2], takt: 9, mark: 0 },
  { id: 'centrum', namn: ['Town Square', 'Centrum'], pris: 34, stj: 300, kost: 30000, dyr: 1.3, bilar: [3, 4, 5], takt: 8, mark: 1 },
  { id: 'hamn', namn: ['Harbour', 'Hamnen'], pris: 55, stj: 4000, kost: 750000, dyr: 2.5, bilar: [6, 7, 4], takt: 7.5, mark: 2 },
  { id: 'rally', namn: ['Rally Track', 'Rallybanan'], pris: 85, stj: 8500, kost: 4000000, dyr: 3.5, bilar: [8, 9, 1], takt: 7, mark: 3 },
  { id: 'lyx', namn: ['Luxury Lane', 'Lyxgatan'], pris: 130, stj: 14000, kost: 13000000, dyr: 5.5, bilar: [10, 11, 3], takt: 6.5, mark: 4 },
];
// kraven före balansrundan (23 dec 2026): en sparfil från en äldre version behåller dem för platsen den är på väg till
export const PLATSER_FORR = [[0, 0], [60, 6000], [160, 30000], [340, 110000], [640, 350000]];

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
  // linjerna (Carl 21 dec: «stor linjen ska vara uppdelad över alla olika»): fältet med linjens namn = nivån som krävs
  { namn: ['City Bus', 'Stadsbuss'], typ: 'stadsbuss', farg: 'rod', f: 4.0, lera: 0.45, buss: 1 },
  { namn: ['Coach', 'Turistbuss'], typ: 'turist', farg: 'bla', f: 4.4, lera: 0.5, buss: 1 },
  { namn: ['Bendy Bus', 'Ledbuss'], typ: 'ledbuss', farg: 'gron', f: 5.2, lera: 0.45, buss: 2 },
  { namn: ['Truck and Trailer', 'Lastbil med släp'], typ: 'trailer', farg: 'rod', f: 5.6, lera: 0.65, last: 1 },
  { namn: ['Tanker', 'Tankbil'], typ: 'tank', farg: 'ora', f: 4.8, lera: 0.6, last: 2 },
  { namn: ['Tram', 'Spårvagn'], typ: 'sparvagn', farg: 'gul', f: 6.6, lera: 0.35, sparv: 1 },
  // Carl 21 dec: «alla» – motorcyklar och mopeder på banorna, lantbruk på Landsvägen (bara = platsen), båtar i Hamnens
  // båttvätt (bat = nivån som krävs) och flygplanet i Storlinjens hangar (nivå 4)
  { namn: ['Motorbike', 'Motorcykel'], typ: 'mc', farg: 'svart', f: 0.5, lera: 0.5 },
  { namn: ['Moped', 'Moped'], typ: 'moped', farg: 'turkos', f: 0.4, lera: 0.35 },
  { namn: ['Tractor', 'Traktor'], typ: 'traktor', farg: 'gron', f: 1.3, lera: 0.95, bara: 0 },
  { namn: ['Combine Harvester', 'Skördetröska'], typ: 'trosk', farg: 'gul', f: 5.0, lera: 0.95, buss: 1, bara: 0 },
  { namn: ['Motorboat', 'Motorbåt'], typ: 'motorbat', farg: 'vit', f: 1.6, lera: 0.4, bat: 1 },
  { namn: ['Sailboat', 'Segelbåt'], typ: 'segel', farg: 'ljusbla', f: 2.0, lera: 0.35, bat: 1 },
  { namn: ['Fishing Boat', 'Fiskebåt'], typ: 'fiske', farg: 'rod', f: 2.6, lera: 0.7, bat: 2 },
  { namn: ['Airplane', 'Flygplan'], typ: 'flyg', farg: 'vit', f: 9.0, lera: 0.3, flyg: 1 },
  // Tåglinjen (Carl 21 dec: «och tåg har en egen»)
  { namn: ['Commuter Train', 'Pendeltåg'], typ: 'pendel', farg: 'gron', f: 7.4, lera: 0.4, tag: 1 },
  { namn: ['Freight Train', 'Godståg'], typ: 'godstag', farg: 'bla', f: 8.6, lera: 0.7, tag: 2 },
];
// linjerna under utfarten, i den ordning de öppnas; varje linje är ett eget köp i Runtom (OMR) med två nivåer.
// tema styr hallens utseende: portal = borstportal redan på nivå 1, bage = sköljbåge redan på nivå 1, rals, hangar
export const LINJER = [
  { k: 'buss', modeller: [15, 16, 17, 24], takt: 22, tema: {} },
  { k: 'last', modeller: [18, 19], takt: 24, tema: { portal: true } },
  { k: 'sparv', modeller: [20], takt: 26, tema: { bage: true, rals: true } },
  { k: 'tag', modeller: [29, 30], takt: 30, tema: { portal: true, bage: true, rals: true } },
  { k: 'flyg', modeller: [28], takt: 34, tema: { hangar: true } },
];
export const LINJEID = LINJER.map((l) => l.k);
export const STORA = LINJER.flatMap((l) => l.modeller);
export const BATAR = [25, 26, 27];
// små kunder på banorna: så ofta en kund kommer på motorcykel, moped eller (på Landsvägen) traktor
export const MC = 21, MOPED = 22, TRAKTOR = 23, SMA_CHANS = [0.07, 0.06, 0.12];
// Storlinjen: sekunder per tvätt = STOR_SEK × fordonets storlek / nivåns fart, och ett nytt fordon ungefär så här ofta
export const STOR_SEK = 4.5, STOR_FART = [1, 1.7], STOR_TAKT = 22;
export const SPECIAL = [12, 13, 14];
// Bilbokens sidor: en full sida ger en belöning en gång
export const SIDOR = [
  { namn: ['Country and town', 'Landet och stan'], bilar: [0, 1, 2, 3, 4, 5], pris: { typ: 'borste' } },
  { namn: ['Harbour, rally and luxury', 'Hamn, rally och lyx'], bilar: [6, 7, 8, 9, 10, 11], pris: { typ: 'mynt', mynt: 40000 } },
  { namn: ['Special cars', 'Specialbilar'], bilar: [12, 13, 14], pris: { typ: 'mynt', mynt: 25000 } },
  // guldsidorna (rapporten s5): en per plats med platsens tre bilar i guld. En full sida ger en dekoration vid fabriken.
  { guld: true, plats: 0, bilar: [0, 1, 2], pris: { typ: 'dekor', dekor: 'blommor' } },
  { guld: true, plats: 1, bilar: [3, 4, 5], pris: { typ: 'dekor', dekor: 'flagga' } },
  { guld: true, plats: 2, bilar: [6, 7, 4], pris: { typ: 'dekor', dekor: 'fontan' } },
  { guld: true, plats: 3, bilar: [8, 9, 1], pris: { typ: 'dekor', dekor: 'staty' } },
  { guld: true, plats: 4, bilar: [10, 11, 3], pris: { typ: 'dekor', dekor: 'guldbil' } },
  { namn: ['Buses, trucks and trams', 'Bussar, lastbilar och spårvagnar'], bilar: [15, 16, 17, 18, 19, 20], pris: { typ: 'mynt', mynt: 150000 } },
  { namn: ['Bikes and farm', 'Motorcyklar och lantbruk'], bilar: [21, 22, 23, 24], pris: { typ: 'mynt', mynt: 40000 } },
  { namn: ['Boats, trains and planes', 'Båtar, tåg och flyg'], bilar: [25, 26, 27, 29, 30, 28], pris: { typ: 'mynt', mynt: 250000 } },
];
export const GULD_CHANS = 0.05;      // var tjugonde vanliga bil är guldfärgad (från 30 tvättade bilar) och betalar dubbelt
export const DEKOR = {
  blommor: ['Flower beds', 'Blomsterrabatter'], flagga: ['Flag pole', 'Flaggstång'], fontan: ['Fountain', 'Fontän'],
  staty: ['Washer statue', 'Tvättarstaty'], guldbil: ['Golden car on a pedestal', 'Guldbil på sockel'],
};
export const SPECIAL_F = 3;

// ---------- hallarna (i den ordning bilarna kör genom dem) ----------
// andel = hallens del av priset (Tvätthallen = 1), sek = sekunder för en bil (f = 1) med en gubbe för hand,
// kost/dag = vad hallen kostar och vilken dag den går att bygga, folk = vad hennes personal kallas,
// maskiner = tre nivåer; f = hur många gånger snabbare hallen blir med maskinen
export const HALLAR = [
  { id: 'tvatt', namn: ['Wash Hall', 'Tvätthallen'], andel: 1.0, sek: 13, kost: 0, dag: 1, folk: 'tvattare', ikon: 'skum',
    text: ['Foam and scrub off the mud.', 'Skum och skrubba bort leran.'],
    maskiner: [
      { namn: ['Pressure washer', 'Högtryckstvätt'], kost: 450, f: 1.8 },
      { namn: ['Rotating brushes', 'Roterande borstar'], kost: 3500, f: 2.9 },
      { namn: ['Brush tunnel', 'Borsttunnel'], kost: 24000, f: 4.6 }] },
  { id: 'skolj', namn: ['Rinse Hall', 'Sköljhallen'], andel: 0.45, sek: 8, kost: 700, dag: 1, folk: 'tvattare', ikon: 'skolj',
    text: ['Rinse away the foam. Cars pay more.', 'Skölj bort skummet. Bilarna betalar mer.'],
    maskiner: [
      { namn: ['Rinse arch', 'Sköljbåge'], kost: 900, f: 1.8 },
      { namn: ['Side jets', 'Sidomunstycken'], kost: 5500, f: 2.9 },
      { namn: ['Rain wall', 'Regnvägg'], kost: 32000, f: 4.6 }] },
  { id: 'tork', namn: ['Dry Hall', 'Torkhallen'], andel: 0.5, sek: 10, kost: 2400, dag: 2, folk: 'tvattare', ikon: 'flakt',
    text: ['Towels first, big blowers later.', 'Handdukar först, stora fläktar sedan.'],
    maskiner: [
      { namn: ['Blowers', 'Fläktar'], kost: 2200, f: 1.8 },
      { namn: ['Dryer arch', 'Torkbåge'], kost: 12000, f: 2.9 },
      { namn: ['Hot air tunnel', 'Varmluftstunnel'], kost: 60000, f: 4.6 }] },
  { id: 'puts', namn: ['Polish Shop', 'Putshallen'], andel: 0.8, sek: 15, kost: 7500, dag: 3, folk: 'putsare', ikon: 'vax',
    text: ['Polishers make every car shine.', 'Putsarna får varje bil att glänsa.'],
    maskiner: [
      { namn: ['Polishing machine', 'Polermaskin'], kost: 6000, f: 1.8 },
      { namn: ['Polishing arms', 'Polerarmar'], kost: 30000, f: 2.9 },
      { namn: ['Polishing robot', 'Polerrobot'], kost: 140000, f: 4.6 }] },
  { id: 'vax', namn: ['Wax Hall', 'Vaxhallen'], andel: 0.8, sek: 13, kost: 20000, dag: 4, folk: 'putsare', ikon: 'glans',
    text: ['A coat of wax. Customers love it.', 'Ett lager vax. Kunderna älskar det.'],
    maskiner: [
      { namn: ['Wax sprayer', 'Vaxspruta'], kost: 15000, f: 1.8 },
      { namn: ['Wax arch', 'Vaxbåge'], kost: 70000, f: 2.9 },
      { namn: ['Ceramic robot', 'Keramikrobot'], kost: 300000, f: 4.6 }] },
  { id: 'inne', namn: ['Interior', 'Interiören'], andel: 1.0, sek: 17, kost: 55000, dag: 5, folk: 'stadare', ikon: 'dammsugare',
    text: ['Vacuum and wipe inside the car.', 'Dammsug och torka inuti bilen.'],
    maskiner: [
      { namn: ['Big vacuum', 'Industridammsugare'], kost: 40000, f: 1.8 },
      { namn: ['Steam cleaner', 'Ångtvätt'], kost: 180000, f: 2.9 },
      { namn: ['Cleaning robot', 'Städrobot'], kost: 700000, f: 4.6 }] },
];
export const HALLID = HALLAR.map((h) => h.id);
// personalen i en hall: 1 gubbe följer med hallen, högst 3. Pris för gubbe nr 2 och 3 (gånger hallens faktor nedan)
export const FOLK_MAX = 3;
export const FOLK_KOST = [0, 160, 900];
export const FOLK_F = [0, 1, 1.75, 2.35];        // hur snabbt n gubbar jobbar tillsammans
export const HALL_KOSTF = [1, 1.6, 3, 7, 18, 45]; // hallens personal blir dyrare längre in i fabriken
export const ROLL = {
  tvattare: ['washer', 'tvättare'],
  putsare: ['polisher', 'putsare'],
  stadare: ['cleaner', 'städare'],
};
// namnen på de anställda (var och en får ett eget utseende)
export const NAMN = ['Majken', 'Bengt', 'Sigge', 'Kalle', 'Ines', 'Omar', 'Lova', 'Pelle', 'Saga', 'Ali', 'Greta', 'Nils',
  'Tove', 'Arvid', 'Maja', 'Elis', 'Ebbe', 'Juno', 'Vera', 'Otto'];

// ---------- områdena runt fabriken ----------
export const OMR = {
  kafe: { kort: ['Waiting room', 'Väntrum'], namn: ['Waiting room', 'Väntrum'], text: ['Customers wait 30% longer per level. Level 2 adds a coffee machine and level 3 a snack machine, where customers buy while they wait. Level 4: a TV corner.', 'Kunderna väntar 30 % längre per nivå. Nivå 2 ger en kaffeautomat och nivå 3 en snacksautomat, där kunderna handlar medan de väntar. Nivå 4: en tv-hörna.'], kost: [350, 2500, 14000, 60000], ikon: 'kaffe' },
  skylt: { kort: ['Sign', 'Skylt'], namn: ['Big sign', 'Reklamskylt'], text: ['+20% more customers per level.', '+20 % fler kunder per nivå.'], kost: [300, 1800, 9000, 40000], ikon: 'skylt' },
  korv: { kort: ['Hot dogs', 'Korvkiosk'], namn: ['Hot dog stand', 'Korvkiosk'], text: ['People walking by stop for a hot dog. Each level sells more.', 'Folk som går förbi stannar och köper varmkorv. Varje nivå säljer mer.'], kost: [1200, 8000, 40000], ikon: 'korv' },
  rast: { kort: ['Break room', 'Rast'], namn: ['Staff room', 'Personalrum'], text: ['All staff work 10% faster per level.', 'All personal jobbar 10 % snabbare per nivå.'], kost: [1500, 9000, 45000], ikon: 'personal' },
  lek: { kort: ['Playground', 'Lekplats'], namn: ['Playground', 'Lekplats'], text: ['Kids play while the car is washed: +10% tips per level.', 'Barnen leker medan bilen tvättas: +10 % dricks per nivå.'], kost: [4000, 20000, 90000], ikon: 'lek' },
  kalk: { kort: ['Calculator', 'Kalkylerare'], namn: ['Calculator', 'Kalkylerare'], text: ['Hire a calculator who works out which hall is the bottleneck. She shows it on the map and in the halls, and walks over with her notepad. Level 2: an arrow points at the purchase that gives the most cars per coin. Level 3: she works out when a foreman pays off.', 'Anställ en kalkylerare som räknar ut vilken hall som är flaskhalsen. Hon visar det på kartan och i hallarna och går dit med sitt block. Nivå 2: en pil pekar på köpet som ger flest bilar per mynt. Nivå 3: hon räknar ut när en förman lönar sig.'], kost: [500, 4000, 15000], ikon: 'kalk' },
  buss: { kort: ['Bus line', 'Busslinjen'], namn: ['Bus line', 'Busslinjen'], text: ['A long wash hall for city buses and coaches (and combines on the Country Road). Level 2: bendy buses, a brush gantry and a rinse arch, and it washes faster.', 'En lång tvätthall för stadsbussar och turistbussar (och skördetröskor på Landsvägen). Nivå 2: ledbussar, en borstportal och en sköljbåge, och den tvättar fortare.'], kost: [12000, 50000], ikon: 'buss' },
  last: { kort: ['Truck line', 'Lastbilslinjen'], namn: ['Truck line', 'Lastbilslinjen'], text: ['A truck wash with a brush gantry for trucks with trailers. Level 2: tankers and a rinse arch, and it washes faster.', 'En lastbilstvätt med borstportal för lastbilar med släp. Nivå 2: tankbilar och en sköljbåge, och den tvättar fortare.'], kost: [40000, 120000], ikon: 'last', kraver: 'buss' },
  sparv: { kort: ['Tram line', 'Spårvagnslinjen'], namn: ['Tram line', 'Spårvagnslinjen'], text: ['Tram rails through a wash hall with a rinse arch. Level 2: a brush gantry, and it washes faster.', 'Spårvagnsräls genom en tvätthall med sköljbåge. Nivå 2: en borstportal, och den tvättar fortare.'], kost: [120000, 320000], ikon: 'sparv', kraver: 'last' },
  tag: { kort: ['Train line', 'Tåglinjen'], namn: ['Train line', 'Tåglinjen'], text: ['A railway through a long wash hall for commuter trains. Level 2: freight trains, and it washes faster.', 'En järnväg genom en lång tvätthall för pendeltåg. Nivå 2: godståg, och den tvättar fortare.'], kost: [300000, 750000], ikon: 'tag', kraver: 'sparv' },
  flyg: { kort: ['Hangar', 'Flyghangaren'], namn: ['Airplane hangar', 'Flyghangaren'], text: ['A hangar where airplanes are washed. Level 2: a brush gantry and a rinse arch, and it washes faster.', 'En hangar där flygplan tvättas. Nivå 2: en borstportal och en sköljbåge, och den tvättar fortare.'], kost: [600000, 1500000], ikon: 'flyg', kraver: 'tag' },
  bat: { kort: ['Boat wash', 'Båttvätt'], namn: ['Boat wash', 'Båttvätt'], text: ['Only in the Harbour: a canal with a wash pier. Level 1: motorboats and sailboats. Level 2: fishing boats and a spray arch over the water.', 'Bara i Hamnen: en kanal med en tvättbrygga. Nivå 1: motorbåtar och segelbåtar. Nivå 2: fiskebåtar och en sprutbåge över vattnet.'], kost: [15000, 70000], ikon: 'bat', plats: 2 },
  bana: { kort: ['Lane 2', 'Bana 2'], namn: ['Lane 2', 'Bana 2'], text: ['A second lane through every hall: twice as many cars.', 'En andra bana genom alla hallar: dubbelt så många bilar.'], kost: [25000], ikon: 'gata' },
};
export const OMRORDNING = ['kalk', 'skylt', 'kafe', 'korv', 'rast', 'lek', 'bana', 'buss', 'last', 'sparv', 'tag', 'flyg', 'bat'];
// väntrummets automater och korvkiosken: vad ett köp ger (gånger platsens pris)
export const KAFFE_F = 0.25, SNACKS_F = 0.35, KORV_F = 0.4, LEK_DRICKS = 0.1;

// tvätten tar längre tid (Carl 21 dec: «det ska ta längre tid att tvätta en bil»): hallarna arbetar och kunderna kommer
// i den här takten (takt × TID_F), och bilarna betalar lika mycket mer, så att intäkten per minut blir densamma.
// 1,5 räckte inte (Carl 21 dec kväll: «nej det ska gå långsammare»), så nu 3.
export const TID_F = 3;
export const KO_MAX = 6;             // så många bilar får vänta (infarten och gatan)
export const TALAMOD = 45 * TID_F;   // sekunder en kund väntar i kön (följer tvättens takt)
export const BORTA_MAX_H = 8;        // fabriken tjänar högst så här länge medan spelaren är borta
// Utan spelaren: de första minuterna går det i BORTA_F av takten, sedan i BORTA_LANG, så att bortavaron ger högst ungefär
// dubbelt så mycket som spelandet (balansrundan 23 dec 2026, förut 0,4 hela tiden = 15 gånger spelandet)
export const BORTA_F = 0.4, BORTA_KORT_S = 1200, BORTA_LANG = 0.02;
export const KEDJA_PER_MIN = 0.5, KEDJA_FORR = 1.5;    // en tidigare plats tjänar grundpris × detta per minut (kedjan)
export const HJALP = 0.12;           // ett tryck på bilen i en hall: så stor del av jobbet gör spelaren själv
export const DRICKS_PER_STJARNA = 0.08;

// ---------- dagens mål ----------
// dagens mål i bilar (rapporten nm1): en tredjedel av förut, eftersom tvätten tar TID_F = 3 gånger längre; en dag tar 2–3 minuter
export const dagMal = (n) => Math.min(20, 3 + n);
export const dagBelonning = (n, plats) => Math.round((60 + n * 40) * (1 + plats * 0.6));
export const DAG_STJARNOR = 5;

// ---------- dagens gåva (sju dagar, sedan börjar det om) ----------
export const GAVOR = [
  { mynt: 150 }, { mynt: 250 }, { mynt: 400 }, { mynt: 600 }, { mynt: 800, stj: 5, stor: true }, { mynt: 1200 }, { mynt: 2500, stj: 10, stor: true },
];

// ---------- köpen i App Store (usd = reservpris när App Store inte svarar) ----------
export const KOP = {
  startpaket: { namn: ['Starter Pack', 'Startpaket'], text: ['5,000 coins, an extra washer and a pressure washer in the Wash Hall.', '5 000 mynt, en extra tvättare och en högtryckstvätt i Tvätthallen.'], usd: '$1.99', mynt: 5000 },
  personalpaket: { namn: ['Star Staff', 'Stjärnpersonal'], text: ['Three star employees who work 50% faster: Stella, Rocco and Mio.', 'Tre stjärnanställda som jobbar 50 % snabbare: Stella, Rocco och Mio.'], usd: '$1.99' },
  myntficka: { namn: ['Coin Bucket', 'Myntspann'], text: ['10 minutes of your factory\'s income (now {0} coins).', '10 minuter av fabrikens intäkt (nu {0} mynt).'], usd: '$0.99', forbruk: true, mynt: 3000 },
  lyxbox: { namn: ['Deluxe Bay', 'Lyxboxen'], text: ['Neon signs, checkered floors and rally music in every hall.', 'Neonskyltar, rutiga golv och rallymusik i alla hallar.'], usd: '$2.99' },
  extragata: { namn: ['Extra Wash Lane', 'Extra tvättgata'], text: ['Lane 2 through every hall at every place: twice as many cars.', 'Bana 2 genom alla hallar på alla platser: dubbelt så många bilar.'], usd: '$3.99' },
  gyllene: { namn: ['Golden Foam', 'Gyllene skum'], text: ['Double coins from every car, forever.', 'Dubbla mynt från alla bilar, för alltid.'], usd: '$4.99' },
  // Bussdepån (rapporten np4, 1.0.1): Busslinjen på nivå 2 på alla platser och en fjärde busstvättare, Märta.
  // ny: syns bara när App Store har köpet (appen 1.0 får koden med självuppdateringen innan köpet är godkänt)
  bussdepa: { namn: ['Bus Depot', 'Bussdepå'], text: ['The Bus line at level 2 at every place, plus a fourth bus washer: buses are washed 50% faster.', 'Busslinjen på nivå 2 på alla platser och en fjärde busstvättare: bussarna tvättas 50 % fortare.'], usd: '$2.99', ny: true },
  allt: { namn: ['Car Wash King', 'Biltvättskung'], text: ['Golden Foam, the Extra Wash Lane, the Deluxe Bay and 100,000 coins.', 'Gyllene skum, Extra tvättgata, Lyxboxen och 100 000 mynt.'], usd: '$24.99', mynt: 100000, basta: true },
};
export const KOPORDNING = ['allt', 'startpaket', 'gyllene', 'extragata', 'bussdepa', 'personalpaket', 'lyxbox', 'myntficka'];
export const DEPA_FART = 1.5, DEPA_NAMN = 'Märta';
// Stjärnpersonalen (köpet personalpaket, rapporten p7): en i var och en av de tre första hallarna, 50 % snabbare
export const STJARNOR = [{ namn: 'Stella', hall: 'tvatt' }, { namn: 'Rocco', hall: 'skolj' }, { namn: 'Mio', hall: 'tork' }];
