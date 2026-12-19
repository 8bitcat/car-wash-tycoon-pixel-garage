# BESLUT – Car Wash Tycoon: Pixel Garage

Rekommenderade val som togs utan att fråga (uppdraget 2026-12-19: «fråga inte Carl, ta de rekommenderade valen»). En rad per beslut.

- 2026-12-19 Namnet «Car Wash Tycoon: Pixel Garage» var ledigt och är reserverat i App Store Connect (Apple ID 6849529494, bundle io.eightbitcat.carwashtycoonpixelgarage). App ID:ts namn saknar kolon, eftersom Apple inte godtar specialtecken där.
- 2026-12-19 Grund: infrastrukturen kommer från TCG Card Shop (Capacitor, canvas, stats8, Fler spel, kompisserver, självuppdatering, StoreKit, 15 språk, bygget i WSL), som gick hela vägen till inskick i dag. Tycoon-logiken (kö, kunder, personal, uppgraderingar) följer Pixel Pizza. Spelet, grafiken och texterna är nya.
- 2026-12-19 Likhetskoll 47 % mot TCG Card Shop (gräns 30 %) → gränssnittet skrivs om i egen stil (emaljskyltar, rutor som glider upp nerifrån) innan något bygge skickas in.
- 2026-12-19 Ljud: AI-ljudet görs på grafikkortet (cw_kedja, gpu:81, vakt var 5:e minut i kedjan + stoppvakt i `kor`), men 1.0 skickas in med syntljudet om Carl inte har godkänt ljuden på ljudbibliotekssidan. AI-ljudet släpps då med en självuppdatering efter hans ja.
- 2026-12-19: 4.3-likheten sänkt från 47 % till 14 % mot TCG (5 % Supermarket, 12 % Ski Resort; likhetskoll.py mot alla 91 spelmappar, högsta 14 %). Nytt utseende: myntautomat-remsa, vägskylt för dagens mål, kontrollbord med runda knappar och en butiksautomat, ark som glider upp underifrån, egna ikoner (pollett, garage, handkontroll), egen guide med farbror Bengt i pratbubbla, nya figurer och egen syntmusik. font.js och kit.js är kvar som delade bibliotek (Drömgården-kitet är föreskrivet).
