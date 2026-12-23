# Car Wash Tycoon: Pixel Garage – överlämning (2026-12-22)

Fönstret stängs för att spara minne. Inget arbete pågår: inga bakgrundsskal, ingen vakt, inget i byggkön eller
grafikkortets kö (job-000357, bygget av 1.0.1, är klart).

## Balansrundan 23 dec (klar på grenen `balans`, inte släppt)
- Ny ekonomi, ett erbjudande per pass, ingen klocka, gåvobonus som aldrig nollas och en rättad frysning vid flytt. Detaljer och siffror: sista raden i BESLUT.md.
- Bygger på master 9126ed1 (1.0.16). Släpps som självuppdatering 1.0.17. 1.0.2 är ute i App Store (granskning.json 22 dec 23:39), kolla `node granskning.mjs` i balansagenten precis före släppet.
- Ändra inte priser, krav eller bortavaro utan att mäta om.

## Omritningen 22 dec (klar, ute i 1.0.16)
- Ritad av Opus 5.6 (claude-opus-5-6). Släppt som självuppdatering 1.0.16 (tagg v1.0.16), ingen version granskades.
- Före och efter, 36 vyer: https://kingensdator.taildec823.ts.net/rapport/car-wash-tycoon-pixel-garage-omritning/
- Ny kod: `js/konst.js` (material och natur), `js/ikonbilder.js` (ikonerna, även de stora i verktygslådan). Bilder: `node tools/omrit.mjs efter [regex]`.
- App Store-bilderna och ikonen är omgjorda och går ut med 1.0.2 (`tools/storebilder-alla.sh`, `tools/ikon.html`).
- Gamla prov från ett annat spel som faller även på 1.0.15: `prov.mjs`, `status0prov.mjs`, `kop-prov.mjs`, `utan-nat.mjs` (de söker `__qm`). Start utan nät är provad för 1.0.2 (bygget i app/www, inga fel). Låtsasköp är inte provade.

## Läget nu
- **1.0 är ute i App Store** sedan 21 dec (READY_FOR_SALE, 174 länder, Kina avstängt). Alla 7 köp APPROVED.
- **1.0.1 (bygge 4) är ute i App Store** sedan 21 dec kväll (inskick `0227cba6`). Bussdepån och alla 8 köp APPROVED.
  Med i inskicket: det nya köpet `bussdepa` (Bussdepå, $2.99, id 6850329519, 15 språk, granskningsbild), 180 nya
  skärmbilder (15 språk × 6 iPhone 6,9" + 6 iPad 13"), Nyheter på 15 språk och granskningsnoter som nämner Bussdepån.
- **1.0.2 (bygge 5)**: ny ikon, 180 nya bilder med rubriker, Nyheter på 15 språk. **Inskickad 22 dec 18:08** (inskick `126e84ac`), väntar på granskning, släpps efter godkännande.
- **TestFlight:** bygge 5 (1.0.2) VALID och IN_BETA_TESTING, INSTALLED.
- **Självuppdateringen** står på **1.0.16** (tagg v1.0.16). Bussdepå-koden finns redan där, men köpet syns bara när
  App Store svarar med produkten (`KOP.bussdepa.ny` → `shop.finns`). Appen 1.0 visar alltså inget köp som inte går att göra.
- **Rapporten 21 dec** (https://kingensdator.taildec823.ts.net/rapport/car-wash-tycoon-pixel-garage/): 21/21 klara i framsteg.

## Klart (21 dec)
- Självuppdateringar 1.0.8–1.0.15: fem egna linjer (nu1), UX nu2–nu5, dagmål/rusning/Kalkylerare nm1–nm4, animationer
  na1–na3, uppdrag från företag (ns1), Kalkyleraren i tre nivåer (ns2), saltdagar med snö (ns3), stamkunder (ns4), veckans
  utmaning (ns5), mätning (np1), köpknapp vid linjerna (np2), Bussdepån (np4, kod).
- 1.0.1 med Bussdepå-köpet och nya bilder (np3) inskickad.

## Väntar på
- Apples granskning av 1.0.2 (inskick `126e84ac`). Inga nya köp i den. Under tiden går inga självuppdateringar ut: ändringar byggs till TestFlight som 1.0.2 nästa byggnummer.

## Nästa steg när tornet väcker
1. **1.0.2 godkänd:** inget att göra för att släppa (AFTER_APPROVAL). Kolla `node app/tools/asc-app.mjs koll` och
   `node app/tools/asc-iap.mjs lista` (bussdepa APPROVED), skriv en rad i BESLUT.md, `python fas.py slappt "1.0.2 ute <datum>"`,
   `klart.mjs --typ slappt`, spara release-memory. Bussdepån syns då av sig själv i alla appar med 1.0.15 eller senare.
2. **Frågor eller avslag:** svara i Resolution Center. Läs `D:\GamesProjects\APPLE-FEL.md`, rätta, nytt bygge via byggkön:
   `jobb.mjs ny --ko bygg …`, sedan i Git Bash
   `MSYS_NO_PATHCONV=1 node D:/GamesProjects/kontrolltorn/app/jobb/jobb.mjs kor <jobb> -- wsl.exe -d Ubuntu -- bash /mnt/d/GamesProjects/car-wash-tycoon-pixel-garage/ios-linux/bygg.sh carwash 1.0.2`
   (utan `MSYS_NO_PATHCONV=1` blir sökvägen `C:/Program Files/Git/mnt/d/…` och jobbet faller med exit 127).
   Därefter `node app/tools/asc-testflight.mjs --bundle io.eightbitcat.carwashtycoonpixelgarage`, `asc-app.mjs bygge`, `koll`, `skicka`.
   Avslag bara på köpet: rätta det med `asc-iap.mjs` och skicka om.
3. **Ändra aldrig priset** på köp som är ute.

## Öppna frågor (Carls)
- AI-ljudet (job-000303, i `audio/`) väntar fortfarande på Carls godkännande (build.mjs tar bara med det när `audio/GODKANT` finns).
- De sju första köpen godkändes med TCG Card Shops granskningsnoter (fel text kopierad i asc-iap.mjs). Nu rättat för nya köp;
  de godkända köpen är inte ändrade.

## Var bevisen finns
- `BESLUT.md`: en rad per del och de rekommenderade valen vid varje inskick.
- `bygg-1.0.1.log` (git-ignorerad, ligger i mappen): bygget, inskickskoll 0 fel, VALID 17:48.
- Prov: `tools/depaprov.mjs` (Bussdepån), `tools/linjekopprov.mjs`, `tools/matprov.mjs`, `tools/utmprov.mjs`, `tools/stamprov.mjs`,
  `tools/saltprov.mjs`, `tools/kalkprov.mjs`, `tools/uppdragprov.mjs`, `tools/guideprov.mjs`. Skärmbilder i `shots/`.
- Butiksbilder: `app/store/skarmbilder/<språk>/` (`node tools/storebilder.mjs alla`), granskningsbilden `app/store/iap/granskning.jpg`
  (`node tools/storebilder.mjs iap`).
- Git: 11ccda0 (inskick 1.0.1), 86d1d5c (1.0.1 förbereds), 7a3fc4e (1.0.15), 7149579 (Bussdepån), b0cc83d (1.0.14).

## Verktyg och kod (kort)
- Kod: `js/fabrik.js` (simulering), `js/stor.js` (linjerna och båttvätten), `js/folk.js`, `js/miljo.js`, `js/karta.js`,
  `js/lager.js` (spelläget), `js/rutor.js` (paneler), `js/data.js` (KOP, OMR, LINJER), `js/shop.js` (StoreKit),
  `js/uppdrag.js`, `js/stam.js`, `js/utmaning.js`.
- Självuppdatering: `node tools/slapp.mjs <ver> "<text>"`, sedan `bash tools/push.sh origin master` och `bash tools/push.sh origin v<ver>`.
- Språk: `tools/i18n/nya-<id>.py` → `node tools/i18n-lagg.mjs tools/i18n/nya-<id>.json` → `node tools/i18n.mjs koll` (13 ✓).
  Köpens namn i ASC: `tools/i18n/butik-<id>.json` (`iap`), Nyheter: `store.whatsNew` (`tools/i18n/nytt-1.0.1.py`).
- App Store Connect: `app/tools/asc-app.mjs` (koll, version, bilder --om, granskning, nyversion, bygge, skicka),
  `app/tools/asc-iap.mjs` (lista, allt), `app/tools/asc-testflight.mjs`.
- Server: `bash tools/server-deploy.sh`.
