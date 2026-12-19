# BESLUT – Car Wash Tycoon: Pixel Garage

Rekommenderade val som togs utan att fråga (uppdraget 2026-12-19: «fråga inte Carl, ta de rekommenderade valen»). En rad per beslut.

- 2026-12-19 Namnet «Car Wash Tycoon: Pixel Garage» var ledigt och är reserverat i App Store Connect (Apple ID 6849529494, bundle io.eightbitcat.carwashtycoonpixelgarage). App ID:ts namn saknar kolon, eftersom Apple inte godtar specialtecken där.
- 2026-12-19 Grund: infrastrukturen kommer från TCG Card Shop (Capacitor, canvas, stats8, Fler spel, kompisserver, självuppdatering, StoreKit, 15 språk, bygget i WSL), som gick hela vägen till inskick i dag. Tycoon-logiken (kö, kunder, personal, uppgraderingar) följer Pixel Pizza. Spelet, grafiken och texterna är nya.
- 2026-12-19 Likhetskoll 47 % mot TCG Card Shop (gräns 30 %) → gränssnittet skrivs om i egen stil (emaljskyltar, rutor som glider upp nerifrån) innan något bygge skickas in.
- 2026-12-19 Ljud: AI-ljudet görs på grafikkortet (cw_kedja, gpu:81, vakt var 5:e minut i kedjan + stoppvakt i `kor`), men 1.0 skickas in med syntljudet om Carl inte har godkänt ljuden på ljudbibliotekssidan. AI-ljudet släpps då med en självuppdatering efter hans ja.
- 2026-12-19: 4.3-likheten sänkt från 47 % till 14 % mot TCG (5 % Supermarket, 12 % Ski Resort; likhetskoll.py mot alla 91 spelmappar, högsta 14 %). Nytt utseende: myntautomat-remsa, vägskylt för dagens mål, kontrollbord med runda knappar och en butiksautomat, ark som glider upp underifrån, egna ikoner (pollett, garage, handkontroll), egen guide med farbror Bengt i pratbubbla, nya figurer och egen syntmusik. font.js och kit.js är kvar som delade bibliotek (Drömgården-kitet är föreskrivet).
- 2026-12-19: Kategori Games → Simulation + Casual. Åldersgräns 4+ med lootBox = false (alla köp har fast innehåll).
- 2026-12-19: Publikt repo 8bitcat/car-wash-tycoon-pixel-garage med GitHub Pages för integritets- och supportsidan (samma upplägg som TCG). Ingen hemlighet i repot (kontrollerat före push).
- 2026-12-19: 1.0 skickas in med syntljudet. AI-ljudet (job-000303) släpps senare med självuppdatering när Carl godkänt det på ljudbibliotekssidan.
- 2026-12-19: Butiksbilder: 1 skölj på Hamnen, 2 skum på lerig bil vid Rallybanan, 3 glansen, 4 Bilboken, 5 Platser, 6 Personal. iPhone 6,9" + iPad 13" på 15 språk (6,5" hoppas över, 6,9" räcker).
- 2026-12-19: Inskicket pausat. Spelet byggs om till en biltvättsfabrik av en annan session (enligt Carls önskan via sessionen «Pixel car wash fabrik spel»).
- 2026-12-19 kväll: Carl bad om en biltvättsfabrik i School Tycoon-stil. Gjort så: bilarna kör genom sex hallar i tur och ordning, varje hall höjer priset, den långsammaste hallen avgör takten. Hallarna byggs i ordning och öppnar dag 1–5. Upp till tre i personalen per hall och tre maskinnivåer (×1,8, ×2,9, ×4,6). Områden: reklamskylt, väntrum och kafé, personalrum, bana 2.
- 2026-12-19 kväll: Köpen behåller pris och id. Innehållet följer fabriken: Startpaketet ger en extra tvättare och en högtrycksbåge (i stället för skumkanon), Extra tvättgata ger bana 2 på alla platser. Texterna i ASC uppdateras, priserna rörs inte.
- 2026-12-19 kväll: Gyllene borsten (Bilbokens första sida) ger +20 % dricks; «bredare borste» togs bort eftersom fingerskrubbningen är borta.
- 2026-12-19 kväll: Borta-tvätten ger 40 % av vad fabriken och kunderna klarar (var 70 % av fabriken), eftersom 3 timmar gav 27 000 mynt dag 3.
- 2026-12-19 kväll: AI-ljudet följer med bygget först när `audio/GODKANT` finns. 1.0 (2) skickas med syntljudet.
- 2026-12-19 kväll: Butiksbilder bara iPhone 6,9" och iPad 13" (6,5" behövs inte).
- 2026-12-19 kväll (rapporten u1): lapparna på kartan visar flaskhalsen (röd, sekunder per bil) och det billigaste köpet som går att göra i hallen (grön). Tomterna visar kort namn och pris. Kassaremsan syns bara när kassan är utanför bild. Gåva och Vänner fick text, specialbilen en bil som ikon. Tomterna flyttade in 2–3 bp så att 430-skärmen visar dem hela.
- 2026-12-19 kväll: Apprapporten klar i tornet (https://kingensdator.taildec823.ts.net/rapport/car-wash-tycoon-pixel-garage/). Carl valde alla 31 förslag; de byggs i hans ordning och går ut med självuppdatering efter godkännandet. 1.0 (2) skickas in som den är (byggd före u1).
- 2026-12-19 u2 Hallrutan: anställ-knappen säger «Anställ en tvättare · 900», flaskhalsen förklaras med vad köpet ger i sekunder (och vilken hall som blir flaskhals efteråt), en vanlig hall pekar till flaskhallen med «Dit >», grå knapp får raden «Du saknar X mynt», och rutorna Hall, Hallar, Runtom och Platser är lika höga som innehållet.
