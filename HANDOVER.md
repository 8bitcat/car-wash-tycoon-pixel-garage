# Car Wash Tycoon: Pixel Garage – överlämning

Sessionen som äger spelet: «Car Wash Tycoon: Pixel Garage» (Claude Code i VS Code). Mål: TestFlight, sedan inskick
(AFTER_APPROVAL) enligt `C:\Users\palss\.claude\rules\appstore.md`. Uppdraget: `D:\GamesProjects\kontrolltorn\app\data\start-1797683138338.txt`.

## Läget 2026-12-19 14:40
- **App Store Connect:** appen finns (Apple-id 6849529494, bundle `io.eightbitcat.carwashtycoonpixelgarage`, App ID 893T42Z55L).
- **Spelet är spelbart** (`node tools/prov.mjs sv` → PROVET GODKÄNT). Det har skrubbmekaniken, kön, gatorna med personal,
  fem platser, Bilboken, dagens mål, gåvan, specialbilen, köpen, guiden i 6 steg och 15 språk.
- **Servern** `carwash.8bitcat.io` (Cloudflare Worker `carwash`) är driftsatt med APNS_KEY och TEST_NYCKEL. DNS:en
  var ny 14:00, och den lokala Windows-cachen hade inte hunnit med vid servertestet. Kör `node server/test.mjs` igen.
- **Ljudet:** `D:\GamesProjects\ai-ljud\cw_kedja.sh` står i GPU-kön (job-000303, gpu:81) och startades med `cw_start.cmd`.
  Loggen ligger i `cw-ljud.log`. Färdiga filer hamnar i `audio/music` och `audio/sfx`. Syntljud finns som reserv.
- **4.3(a)-kollen:** 47 % mot TCG Card Shop, gränsen är 30 %. Pågår nu: gränssnittet (skarm.js, rutor.js, font.js,
  main.js-plumbing, guide, ljud, figurer, sprak) skrivs om i en egen stil.
  `python D:/GamesProjects/mobilfabriken/ios-linux/likhetskoll.py car-wash-tycoon-pixel-garage tcg-card-shop-pack-opener ski-resort-tycoon-idle-slope pizzeria`

## Kvar
1. Likheten under 30 % (se ovan) och nya skärmbilder bredvid TCG:s och Ski Resorts.
2. Ljudet in i spelet när kedjan är klar.
3. Butiksbilder (`tools/storebilder.mjs`), granskningsvideo och granskningsbild för köpen.
4. Bygget via BYGGKO (`ios-linux/bygg.sh carwash 1.0`). `inskickskoll.py` ska ge 0 fel.
5. TestFlight: kör `app/tools/asc-testflight.mjs`. Carl ska stå som ACCEPTED/INSTALLED.
6. ASC: `asc-app.mjs` (info, version, granskning, pris, bilder), `asc-iap.mjs allt`, App Privacy
   (`apple-privacy.rb satt` + `privacy-statistik.rb lagg-till`), CHN avstängt.
7. Inskick: `asc-app.mjs skicka` (AFTER_APPROVAL), köpen i samma inskick. Kolla APPLE-FEL.md och NAMNVAL.md först.
8. sessioner.json, rapporter till tornet och App Store-läget, `klart.mjs`, fasfältet (`python fas.py <fas> "<text>"`).


## Läge 2026-12-19 ~14:30
- 1.0 (1) ligger i TestFlight. Kvar: storebilder (tools/storebilder-alla.sh, logg ../storebilder.log) → `node app/tools/asc-iap.mjs allt` (granskningsbilden)
  → `node app/tools/asc-app.mjs bilder` → `bygge` → `koll` → `skicka` (AFTER_APPROVAL, köpen i samma inskick) → `python fas.py inskickad …`.
- AI-ljudet (job-000303) släpps senare med självuppdatering efter Carls godkännande.

## Överlämnat 2026-12-19 ~15:40
Carl vill bygga om spelet från grunden till en biltvättsfabrik (sessionen «Pixel car wash fabrik spel» / kingensdator-wiggly-leaf tar över).
Inskicket av 1.0 väntar. 1.0 (1) står kvar i TestFlight. Det halvfärdiga Drömgården-arbetet ligger i 76cd9a3 (WIP).
AI-ljudet (job-000303) ligger i audio/ men är inte godkänt av Carl och följer med nästa bygge om mappen ligger kvar.

## Läge 2026-12-19 ~17:40 (sessionen «Pixel car wash fabrik spel»)
- Spelet är ombyggt till en biltvättsfabrik uppifrån i Drömgårdens stil (se KÖRLOGG och BESLUT, kväll).
- Kod: `js/fabrik.js` (simulering: kö, rödljus, hallar, kassa), `js/karta.js` (kartan, hallar, gubbar, maskiner), `js/data.js` HALLAR/OMR,
  `js/lager.js` fabrik-delen. Prov: `tools/guideprov.mjs <sprak>`, `tools/rutbilder.mjs <sprak>`, `tools/titta.mjs`.
  `window.__sim(sek)` spolar fram fabriken (butiksbilderna använder den).
- Bygge 1.0 (2) i byggkön (bygg:250). Efter VALID: `asc-testflight.mjs`, `asc-app.mjs bygge`, `koll`, `skicka` (AFTER_APPROVAL, köpen med).
- ASC-texterna och bilderna förs upp med `asc-app.mjs info|version|granskning|bilder --om` och `asc-iap.mjs allt` + `bild`.
- tools/prov.mjs och tools/sim.mjs hör till det gamla skrubbspelet och används inte längre.

## Läge 2026-12-19 ~20:20
- 1.0 (3) inskickad till App Review (inskick 7f97340d, AFTER_APPROVAL) med 7 köp. Rapportens 31 delar klara (31/31).
- Självuppdateringen på Pages står på 1.0.3; bygget har samma kod + Stjärnpersonal (köpet kräver bygget).
- Nästa: vänta på App Review. Avslag → läs APPLE-FEL.md, rätta, nytt bygge via byggkön.
- Svar till Apple i Resolution Center om de hör av sig. Vid 4.3 (likhet): likhetskollen mot TCG ligger på 13–14 %; beskriv det egna (biltvättsfabriken med rödljus, hallar, förmän, lerdag, franchise, veckopokal). Ändra aldrig priset på köpen efter godkännande.
