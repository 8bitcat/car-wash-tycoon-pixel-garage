# Car Wash Tycoon: Pixel Garage – överlämning (2026-12-21)

Sessionen «Pixel car wash fabrik spel» stängs för att spara minne. Inget arbete pågår, inga bakgrundsjobb, ingen vakt.

## Läget nu
- **21 dec kväll: 1.0 ute i App Store** (alla 7 köp APPROVED). **1.0.1 (4) hos App Review** (inskick `0227cba6`, AFTER_APPROVAL)
  med det nya köpet `bussdepa` $2.99 och 180 nya bilder. Självuppdateringen står på 1.0.15. Bussdepån syns i spelet först när
  App Store svarar med produkten (`KOP.bussdepa.ny`). Rapporten 21 dec: 21/21 klara. Nästa: godkänd → inget att göra
  (AFTER_APPROVAL); avslag → APPLE-FEL.md, rätta, nytt bygge (`MSYS_NO_PATHCONV=1` före `jobb.mjs kor` i Git Bash).
- **1.0 (3) ligger hos App Review**: inskick `7f97340d`, släpps efter godkännande (AFTER_APPROVAL). Kina avstängt, 174 länder.
- **7 köp i samma inskick**, alla READY_TO_SUBMIT med granskningsbild och 15 språk: `startpaket` 1.99, `myntficka` 0.99,
  `lyxbox` 2.99, `extragata` 3.99, `gyllene` 4.99, `allt` 24.99, `personalpaket` 1.99 (Stjärnpersonal, ny).
- **TestFlight:** bygge 3 VALID och IN_BETA_TESTING, Carl INSTALLED.
- **Självuppdateringen** står på **1.0.7 «Alla»** (21 dec kväll): motorcyklar, mopeder och traktorer på banorna, skördetröska och
  flygplanshangar (Storlinjen nivå 4), båttvätt i Hamnen (prov `tools/allaprov.mjs`). 1.0.6: Kalkylerare och `TID_F` 3.
- Före det **1.0.5 «Storlinjen»** (21 dec kväll): bussar, lastbilar och spårvagnar på en egen linje under
  utfarten (`js/stor.js`, prov `tools/storprov.mjs`), kassan längst bak, trefärgat ljus, förare som sitter, tvätten 1,5× längre (`TID_F`).
- Före det 1.0.4 «Levande biltvätt» (21 dec): kassan längst fram med kassör,
  förare som går till väntrummet (kaffe- och snacksautomat, TV), lekplats, korvkiosk, högtryckstvätt som sprutar, borstar med skum,
  tvättare som hämtar vatten i hink. App Review-bygget 3 har 1.0.3-koden; 1.0.4 når appen via självuppdateringen.
- **Rapporten** (https://kingensdator.taildec823.ts.net/rapport/car-wash-tycoon-pixel-garage/): Carls 31 val byggda, framsteg 31/31.
- **Servern** `carwash.8bitcat.io` (Worker + Durable Object): topplistan, vänner, push och veckopotten (`/pott`), version 1fb07a2a.

## Klart
- Spelet ombyggt till biltvättsfabrik uppifrån i Drömgårdens stil: kö vid rödljus, hallar, tvättare/putsare, maskiner, platser.
- Rapportens delar: UX u1–u5, spelmoment m3/m8/m9/m11, försäljning p1–p7, animationer a1/a2/a4/a6–a9, utbyggnad s1–s8
  (kundönskemål, lerdag, förmän, personalens egenskaper och nivåer, guldsidor och dekorationer, franchise med Glansmärken,
  veckopott med Guldborste-pokal, rusning vid kassan). Släppta som 1.0.2 och 1.0.3 + Stjärnpersonal i bygge 3.
- Guiden i 15 språk, likhetskollen mot TCG 13–14 % (gräns 30 %), syntljud (AI-ljudet följer inte med, ej godkänt av Carl).

## Väntar på
- **Apple** (App Review för 1.0 + 7 köp). Inget i byggkön eller grafikkortets kö.

## Nästa steg när tornet väcker
1. **Godkänd:** inget att göra för att släppa (AFTER_APPROVAL). Kolla `node app/tools/asc-app.mjs koll`, skriv en rad i BESLUT.md,
   `python fas.py slappt "1.0 ute i App Store <datum>"` och `klart.mjs --typ slappt`. Spara release-memory.
2. **Frågor eller avslag:** svara i Resolution Center. Läs `D:\GamesProjects\APPLE-FEL.md`, rätta, nytt bygge via byggkön
   (`jobb.mjs ny --ko bygg …` + `jobb.mjs kor bygg:<nr> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/car-wash-tycoon-pixel-garage/ios-linux/bygg.sh carwash 1.0`),
   sedan `asc-testflight.mjs --bundle io.eightbitcat.carwashtycoonpixelgarage`, `asc-app.mjs bygge`, `koll`, `skicka`.
   Vid 4.3 (likhet): visa likhetskollen mot TCG (13–14 %) och beskriv det egna: fabriken med rödljus, hallar, förmän, lerdag,
   franchise och veckopokal.
3. **Ändra aldrig priset** på köpen efter godkännande.

## Öppna frågor (Carls)
- AI-ljudet (job-000303, ligger i `audio/`) väntar på Carls godkännande. Släpps med självuppdatering om han säger ja
  (build.mjs tar bara med det när det är godkänt).

## Var bevisen finns
- `BESLUT.md`: en rad per del och de rekommenderade valen vid inskicket. `KÖRLOGG.md` för tidigare steg.
- `bygg-1.0-3.log`: bygget (inskickskoll 0 fel, VALID 19:11). Skärmbilder från proven i `shots/`, prov i `tools/*prov.mjs`.
- Git: 39df372 (1.0.5, tagg v1.0.5), 9d3d9f0 (Storlinjen), d77d734 (1.0.4, tagg v1.0.4), ded3cb7 (levande biltvätt), 41ffc5a (inskick), 8184118 (Stjärnpersonal), d360be1 (1.0.3), 3be3c55 (1.0.2).

## Verktyg och kod (kort)
- Kod: `js/fabrik.js` (simulering), `js/folk.js` (förarna i väntrummet), `js/miljo.js` (kassa, väntrum, lekplats, korvkiosk, gatan),
  `js/karta.js` (kartan), `js/lager.js` (spelläget), `js/rutor.js` (paneler), `js/data.js`.
- Prov: `node tools/guideprov.mjs <sprak>`, `node tools/livprov.mjs` (skärmbilder av livet på tomten), `window.__sim(sek)` spolar fram fabriken, `?testkop=1` testar köp i webbläsaren.
- Självuppdatering: `node tools/slapp.mjs <ver> "<text>"`; pushen misslyckas med standardkontot – kör `bash tools/push.sh origin master` och `bash tools/push.sh origin v<ver>`.
- Språk: `tools/i18n/nya-rapport.py` → `node tools/i18n-lagg.mjs tools/i18n/nya-rapport.json` → `node tools/i18n.mjs koll`.
- Server: `bash tools/server-deploy.sh` (läser själv Cloudflare-token).
