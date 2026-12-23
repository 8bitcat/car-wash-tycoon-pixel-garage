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
- 2026-12-19 u3 Guiden: pratbubblan ligger ovanför arket när ett ark är öppet (täcker inte längre knapparna), Bengt säger att mynten är en gåva från honom, och guiden slutar med 150 mynt från Bengt + dagens gåva (150) = ~300 mynt och en påminnelse om Gåvan.
- 2026-12-19 u4 Butiken: Startpaketet först när 72-timmarsklockan går, annars Gyllene skum först, sedan Extra tvättgata, Biltvättskung, Lyxboxen och Myntspann (det köpta sist). Startpaketet visar tre små rutor (5 000 mynt, tvättare, båge), texten slutar före prisknappen. p4 i spelet: Myntspann ger 10 minuter av fabrikens intäkt i full takt, minst 3 000, och butiken visar summan; priset $0.99 är oförändrat.
- 2026-12-19 u5 Kassan är full: från dag 3 och högst en gång om dagen står en rad under Ta emot, «Med Gyllene skum hade det blivit +X» (dubbla summan), med köpknapp. Mäts med kassa_skum_visad och kassa_skum_tryck.
- 2026-12-19 m3/a4 Kassan: beloppet («+38»), dricksen och stjärnorna står på var sin rad och stiger i samma takt, så att stjärnorna aldrig skymmer beloppet.
- 2026-12-19 m8 Efter guiden: guiden slutar med ~300 mynt (Bengt 150 + dagens gåva, se u3), kameran åker ner till kassan när första bilen betalar efter guiden, och Runtom öppnas med det första område spelaren har råd med markerat (oftast skylten).
- 2026-12-19 m9 Dagens gåva: guiden nämner Gåvan i Bengts sista ruta och öppnar den när guiden är klar (u3), även när guiden hoppas över; från andra starten öppnas den av sig själv som förut.
- 2026-12-19 m11 Startpaketet visas bara efter Dag klar eller när starten är klar (Kassan är full, dagens gåva), aldrig när spelaren just stängt en hall, butiken eller ett annat ark.
- 2026-12-19 p1 Bana 2: bilen väljer den bana med ledig väntplats och minst bilar (förut alltid bana 1, så bana 2 stod tom 22 % av tiden), kundflödet dubblas med bana 2 (prov 3 min: 24 bilar med en bana, 47 med två; förut 25), och varje hall har en uppsättning personal som går till bilen som tvättas och delar upp sig när båda banorna är igång (förut ritades samma personal i båda banorna).
- 2026-12-19 p2 Mätning: butik_oppnad + butik_fran_<knapp|mynt|annat>, kop_tryck:<köp>:<butik|erbjudande|lapp|kassa>, kop_pris:<köp>:<cent>:<väg> vid genomfört köp, kop_svar:<köp>:<svar> när det inte gick igenom, och erbjudande_nej_<köp> när ett erbjudande stängs utan köp.
- 2026-12-19 p3 Fler spel: appar.8bitcat.io lyfter Car Wash Tycoon först i listan (före Kitebell Tower) i 14 dagar räknat från App Stores releaseDate; driftsatt 19 dec (version b6399a28), syns när spelet är ute.
- 2026-12-19 p6 App Store-sidan: första skärmbilden visar fabriken uppifrån med tre hallar och bilar i båda banorna (förut vägen och kön). Nyckelorden har redan car wash, factory, idle och tycoon (en). PPO-test när sidan har trafik.
- 2026-12-19 p5 Platser: när nästa plats är för dyr står «Du saknar X mynt» och en köpknapp under flyttknappen: Gyllene skum, eller Myntspann när Gyllene skum redan är köpt. Mäts med platser_kop_<köp> och kop_tryck:<köp>:platser.
- 2026-12-19 a1 Bilarna svänger: en 45°-bild (bilen åt höger vriden ett åttondels varv punkt för punkt, ingen utjämning) visas 7 bildpunkter före och efter varje hörn, in från gatan och ut från kassan. En bil stannar aldrig snett.
- 2026-12-19 a2 Kön på gatan: kön står i gatans nedre fil med 5 bildpunkters lucka efter varje bils längd (förut fast 34, så bussar gick in i varandra), och bilar som kör förbi eller ger upp kör i den övre filen bakom kön i stället för rakt igenom den.
- 2026-12-19 a6 Bygget: en ny hall växer upp ur byggplatsens grus på 2,2 s bakom en byggställning (planka och stolpar i trätoner), med damm vid kanten och glitter när den är klar. Kameran åker dit som förut.
- 2026-12-19 a7 Nyanställd: den nya personalen kommer gående in från kartans vänsterkant till sin plats i hallen i stället för att dyka upp där.
- 2026-12-19 a8 Liv runt fabriken: med Kafé står 1–2 gäster vid disken och vänder sig ibland om med en ångande kopp; med Personalrum tar en anställd kaffe framför dörren och vinkar ibland.
- 2026-12-19 a9 Dag klar: konfetti (90 lappar som vänder sig) regnar över kartan i 1,8 s och bilarna tutar två gånger innan arket Dag klar kommer (1,5 s).
- 2026-12-19 s1 Kundönskemål (förenklad): från bil 8 och två hallar har ungefär var sjätte kund en pratbubbla med en byggd halls ikon. Trycker spelaren på bilen när den står i den hallen blir önskan uppfylld (bock i bubblan) och bilen betalar dubbelt. Första gången förklarar en lapp det. Valde trycket i hallen framför att låta kunder gå före i kön, eftersom kön är en fil och bilar då skulle köra genom varandra. Mäts med onskan_ok/onskan_miss.
- 2026-12-19 s2 Lerdagen: en dag i veckan, från spelets dag 3, är lerdag. Vilken veckodag det blir följer veckonumret. Alla bilar är leriga, det kommer 30 % fler kunder och alla betalar 50 % mer. På kartan regnar det och himlen blir grå, och i toppen syns en blå moln-skylt. Första öppningen den dagen visar en lapp, och morgonen samma dag kommer en notis kl. 9. Valde 30 % fler kunder i stället för fler, eftersom kön annars växer förbi tålamodet. Provet (3 min): 29 bilar och 1 766 mynt, mot 22 bilar och 1 060 mynt en vanlig dag.
- 2026-12-19 s3 Förmän per hall: från dag 4 kan varje hall få en förman (2 500 × hallens kostnadsfaktor). Förmannen anställer och köper maskiner i sin hall själv, ett köp var femte sekund och efter tiden borta (högst 12 köp). Den köper bara när det finns minst dubbelt så mycket mynt som saken kostar, så att spelaren alltid har kvar hälften, och börjar i den långsammaste hallen. Tvätten när spelaren är borta ökar med andelen hallar som har förman (alla hallar = dubbelt). På kartan står förmannen med gul hjälm och skrivplatta nedanför sin hall. Valde en köpgräns i stället för en på/av-knapp, så att spelaren aldrig blir av med allt.
- 2026-12-19 s4 Personal med egenskaper: varje anställd har en fast egenskap ur namnet: snabb (+5 % fart i sin hall per nivå), glad (+10 % dricks per nivå) eller noggrann (+2 % betalt per nivå). Alla i hallen går upp i nivå (1–5) av bilarna de tvättar (20/80/180/320 bilar), också medan spelaren är borta, och spelet firar varje ny nivå. Hallrutan visar egenskapens ikon och nivån på varje ruta, och ett tryck öppnar Personalkortet med alla anställda, nivån, stapeln till nästa nivå och bonusen tillsammans. Valde fasta egenskaper ur namnet så att gamla sparfiler fungerar utan omvandling.
- 2026-12-19 s5 Bilboken: fem nya guldsidor, en per plats, med platsens tre bilar i guld. Från 30 tvättade bilar är var tjugonde vanlig bil guldfärgad; den blänker, betalar dubbelt och hamnar på guldsidan för platsen där den tvättades. En full guldsida ger en dekoration på gräsmattan vid infarten: blomsterrabatter, flaggstång, fontän, tvättarstaty och guldbil på sockel, och kameran visar den med glitter. De tre gamla sidorna står kvar som de var, så belöningar som redan hämtats påverkas inte. Boken visar nu sidnummer (x/8) och en guldsida för en plats som inte är öppen säger var den öppnas.
- 2026-12-19 s6 Franchise: när Lyxgatan är öppen visar Platser en franchise-rad. Spelaren kan sälja kedjan mot Glansmärken: roten ur (intäkt sedan förra starten / 50 000), alltså ungefär 5 märken första gången. Varje märke ger +10 % mynt för alltid och räknas in i myntfaktorn. Platser, hallar, personal, stjärnor, dagar och mynt börjar om (1 000 mynt i början). Köp, Bilboken, guldsidor, dekorationer, statistik och inställningar behålls. Knappen måste tryckas två gånger, spelet laddas om efter försäljningen och visar «En ny start!». Valde omladdning i stället för att nollställa allt i minnet, eftersom kartan, kön och kameran annars kan få kvar gamla värden.
- 2026-12-19 s7 Veckans tävling: veckans topplista har nu ett pris. De tre bästa när veckan är slut får Guldborste-pokalen, som står vid flaggan på gräsmattan (×N vid flera vinster). Topplistan visar priset och hur många pokaler spelaren har. Servern sparar nu poängen per vecka i en egen tabell, veckopoang (tio veckor), och har vägen GET /pott. Spelet frågar efter förra veckan när en ny vecka har börjat och delar ut pokalen en gång per vecka. Dessutom rättat: servern uppdaterade veckopoängen bara vid dagens första rapport, så topplistan låg efter. Nu räknas varje rapport. Servern är driftsatt (version 1fb07a2a).
- 2026-12-19 s8 Rusning: från 10 tvättade bilar visar kassans kiosk en skylt. «Rusning!» betyder att den är redo, «0:45» att den pågår och «42 min» tiden kvar till nästa. Ett tryck på kiosken ger 60 sekunder med dubbelt så många kunder, en gång i timmen (tiden sparas, så en omstart ger ingen ny). Under rusningen syns en röd banderoll överst med sekunderna, och remsan Kassan längst ner får en orange lapp «Rusning!» när den är redo. Provet: 28 nya kunder på 60 sekunder mot 14 utan.
- 2026-12-19: p7 Stjärnpersonal (nytt köp $1.99, +50 % fart i tre hallar) – byggt, kräver nytt bygge 1.0 (3) och inskick med köpet.
- 2026-12-19 kväll: 1.0 (3) inskickad till App Review (inskick 7f97340d) med alla rapportens 31 delar och 7 köp (Stjärnpersonal ny). Rekommenderade val: bygge 3 kopplas till 1.0 i stället för bygge 2, 6,9"-bilderna räcker (inga 6,5"), AI-ljudet följer inte med (inte godkänt), släpps efter godkännande, Kina avstängt.
- 2026-12-21 Levande biltvätt (Carls önskan 20 dec, släpps som 1.0.4 med självuppdatering; bygge 3 hos App Review rörs inte):
  - Kassan står längst fram, i en kiosk mellan banorna med en kassör som vänder sig mot bilen och håller ut kortläsaren. Bilen betalar tvätten och dricksen där (stjärnorna kommer av tiden i kön som förut). Önskemålets dubbla betalning, Bilboken och dagens mål räknas när föraren hämtar bilen längst ner. Valde att dela betalningen så, eftersom önskemålet avgörs i hallen efter kassan.
  - Föraren kliver ur vid kassan och går längs en gångväg till vänster om hallarna ner till väntrummet vid upphämtningen. Där sitter hen (6 stolar, sedan 4 ståplatser, sedan kö på gångvägen) och går ut till bilen när den är i sista hallen. Bilen väntar högst 8 s på föraren. Valde väntrummet längst ner i stället för vid kassan, så att promenaden sker medan bilen tvättas och inte bromsar banan. Provet (banprov, 3 min, två banor): 50 bilar före och efter.
  - Väntrummet (förut Kafé) har 4 nivåer: stolar, kaffeautomat, snacksautomat, tv-hörna (60 000). Kaffe ger 25 % och snacks 35 % av platsens pris när en kund köper, bara medan spelet är öppet.
  - Nya områden: Korvkiosk (1 200/8 000/40 000, förbipasserande köper för 40 % av platsens pris × nivå) och Lekplats (4 000/20 000/90 000, +10 % dricks per nivå, barn på gunga, i sandlåda, rutschkana och studsmatta). Folk promenerar på trottoarerna, en del med hund.
  - Tvätthallen: för hand har tvättarna hink och svamp och går till kranen och fyller hinken när den är tom. Maskin 1 heter nu Högtryckstvätt (förut Högtrycksbåge, även i guiden och startpaketets text i spelet; köpets text i App Store Connect är oförändrad): en vagn vid väggen, slang och lans, två tvättare sprutar på bilen. Maskin 2: roterande borstar på båda sidor och en rulle över taket, mycket skum och skumpölar på golvet. Maskin 3: borsttunneln med regnbågsskum. Sköljhallen för hand sprutar med slang.
  - Hamnen: brygga under lekplatsen och väntrummet. Allt nytt är ritat i Drömgården-stilen med P.kontur(). Nya texter i 15 språk (tools/i18n/nya-liv.py).

## 2026-12-21 (kväll) – 1.0.5 Storlinjen, kassan längst bak, trefärgat ljus, längre tvätt
Carl: «lägga till en ny bana eller linje som kan ta emot bussar. Sen lastbilar och spårvagnar.. massa. Lägg kassan längst bak.
Ljussignalerna byter aldrig färg … folk sätter sig aldrig i fikarummet. Det ska ta längre tid att tvätta en bil.»
- **Storlinjen** (ny plats i Runtom, 12 000 / 60 000 / 200 000): en lång tvätthall under utfarten där fordonen kör igenom från
  vänster till höger. Nivå 1 bussar (stadsbuss, turistbuss, ledbuss), nivå 2 lastbilar (lastbil med släp, tankbil) och en borstportal
  som åker längs fordonet, nivå 3 spårvagn på räls och en sköljbåge. Tre egna tvättare (två med långa borstar, en med lans/puts),
  rödljus vid infarten, tryck på fordonet hjälper till. Betalar `bilPris` (fordonets storlek f 4–6,6), räknas i dagens mål och
  Bilboken (ny sida 9 «Bussar, lastbilar och spårvagnar», 150 000 mynt), tjänar också medan spelaren är borta. Kod: `js/stor.js`,
  ritningen i `karta.js` (storMark/storHall/ritaStor), fordonen i `bilar.js`. Prov: `node tools/storprov.mjs [1-3]`.
- **Kassan längst bak** (tolkning av «längst bakningen»): kiosken står nu mellan banorna vid upphämtningen. Föraren kliver ur vid en
  gul avlämningsruta längst fram, och vid kassan kliver hen in och betalar genom rutan innan bilen kör ut. Billigt att flytta tillbaka.
- **Ljuset** har tre lampor: grönt när hallen är ledig eller nästa bil kör in, gult (blinkar) när bilen i hallen snart är klar, rött
  annars. Förut var det rött så fort hallen hade en bil, alltså nästan alltid.
- **Väntrummet:** förarna gick till upphämtningen redan när bilen körde in i sista hallen (med en hall direkt), så de hann aldrig sitta.
  Nu går de när det som är kvar av tvätten tar ungefär lika lång tid som promenaden.
- **Längre tvätt:** `TID_F = 1.5` – hallarna tar 1,5 gånger längre tid, kunderna kommer i samma takt och varje bil betalar 1,5 gånger
  mer, så intäkten per minut är densamma. Tålamodet 45 → 65 s och stjärngränserna följer med. banprov: 17+17 bilar på 3 min (förut 25+25).
- Prov: guideprov sv «inga fel», kolla.mjs utan fel, i18n koll 13 språk × 430 texter.

## 2026-12-21 (sent) – 1.0.6 långsammare tvätt och kalkyleraren
Carl: «Nej det ska gå långsammare. Och flaskhals tippset då får man anställa en kalkylerare.»
- `TID_F` 1,5 → **3** (tre gånger originalet): hallarna, kunderna (`takt × TID_F` i koden, takten i PLATSER är tillbaka på
  originalvärdena), tålamodet (`45 × TID_F`) och betalningen följer med, så intäkten per minut är oförändrad. Storlinjen
  `STOR_SEK` 6 → 4,5 (en stadsbuss tar 54 s på nivå 1). banprov: 8+7 bilar på 3 min (25+25 i 1.0.4, 17+17 i 1.0.5).
- **Kalkylerare** (ny plats i Runtom, först i listan, 500 mynt, en nivå): utan henne syns ingen flaskhals – inte lappen på
  hallen, inte den röda rutan i hallens ruta och inte den röda raden i Hallar. I stället står ett grått tips i hallrutan
  (från två hallar) om att anställa en kalkylerare. Med henne syns allt som förut. Hon sitter i ett litet kontor till höger
  under korvkiosken och räknar, och var tionde sekund går hon ner längs hallarnas högra sida till flaskhalsen med sitt block
  och en klocka i pratbubblan. Rekommenderat val: billig (500), så att nya spelare kan ta den tidigt.
- 15 språk (tools/i18n/nya-kalk.py). Prov: guideprov sv «inga fel», kolla.mjs utan fel.

## 2026-12-21 (kväll) – 1.0.7 «Alla»: mc, moped, traktor, skördetröska, båtar och flygplan
Carl: «Kan man tvätta andra saker än bilarna nu?» → fyra idéer → «Alla».
- **Motorcykel och moped** kommer ibland på de vanliga banorna (7 % resp. 6 % av kunderna från bil 5), små och snabba.
- **Traktor** (12 %) bara på Landsvägen, lerig. **Skördetröskan** kör genom Storlinjen nivå 1, bara på Landsvägen.
- **Båttvätt** (ny plats, bara i Hamnen, 15 000 / 70 000): en kanal med tvättbrygga under Storlinjen. Nivå 1 motorbåt och
  segelbåt, nivå 2 fiskebåt och en sprutbåge över vattnet. Tjänar också medan spelaren är borta.
- **Flygplanet**: Storlinjen får nivå 4, en hangar (600 000), där flygplanet tvättas. Rekommenderat val: dyr toppnivå,
  så att den blir ett långsiktigt mål efter spårvagnen.
- Bilboken: två nya sidor, «Motorcyklar och lantbruk» (40 000) och «Båtar och flyg» (250 000).
- 13 nya texter i 15 språk (tools/i18n/nya-alla.py). Prov: guideprov sv «inga fel», banprov 8+8 bilar på 3 min, kolla.mjs exit 0,
  i18n koll 446 texter i alla språk, allaprov (tools/allaprov.mjs) med båtar, flyg och tröska i hallen.

## 2026-12-21 (kväll) – apprapport för 1.0.6
- Ny apprapport i tornet (https://kingensdator.taildec823.ts.net/rapport/car-wash-tycoon-pixel-garage/), 21 förslag med nya id (nu1–nu5, nm1–nm4, na1–na3, ns1–ns5, np1–np4) så att de inte krockar med 19 dec-rapportens 31 byggda delar. Den gamla rapporten ligger kvar under rapport/car-wash-tycoon-pixel-garage/2026-12-19/. Granskad på en ren kopia av HEAD 1.0.6 (1418599), eftersom 1.0.7 byggdes samtidigt i arbetskopian. Ingen kod i appen ändrad. Största fynden: utan Kalkylerare lockar hallrutan till köp i fel hall, dagens mål och rusningen följde inte med TID_F = 3, och tomterna kapas vid 430.

## 2026-12-21 (natt) – Carls 21 val ur rapporten, och Storlinjen uppdelad
- **nu1 Kalkyleraren som knapp i hallrutan:** utan kalkylerare står en gul ruta «Vilken hall bromsar? Kalkyleraren räknar ut
  det.» med «Anställ · 500» direkt, i stället för den grå texten som skickade till Runtom. «Efter köpet»-raden säger en gång
  att hela fabriken går så fort som den långsammaste hallen. Med kalkylerare syns de gröna köplapparna på kartan bara på
  flaskhalsen. Prov: köpet i rutan ger kalk 1 och rutan visar direkt att Torkhallen bromsar (28,6 s).
- **Storlinjen uppdelad (Carl: «stor linjen ska vara uppdelad över alla olika», «så spårvagnar har en egen», «bussar har en
  egen», «lastbilar har en egen», «flygplan har en egen», «och tåg har en egen»):** fem egna linjer under utfarten, var och
  en med eget köp i Runtom och två nivåer (nivå 2 tvättar 1,7 gånger fortare och ger det som saknas av borstportal och
  sköljbåge). Busslinjen 12 000 / 50 000 (stadsbuss, turistbuss, skördetröska på Landsvägen; nivå 2 ledbuss),
  Lastbilslinjen 40 000 / 120 000 (lastbil med släp; nivå 2 tankbil), Spårvagnslinjen 120 000 / 320 000, Tåglinjen
  300 000 / 750 000 (nytt: pendeltåg; nivå 2 godståg) och Flyghangaren 600 000 / 1 500 000.
  Rekommenderade val: linjerna öppnas i tur och ordning (buss → lastbil → spårvagn → tåg → flyg), och bara nästa linje
  syns som byggplats på kartan, så att kartan inte fylls med fem tomma tomter. Skördetröskan stannar på Busslinjen så att
  den finns kvar tidigt på Landsvägen. Egna färger per linje (orange, röd, gul, grön, blå), egen skylt och egen personal.
  En gammal sparfil flyttas över: Storlinjen nivå 1 → buss, 2 → + lastbil, 3 → + spårvagn, 4 → + tåg och flyg.
  Bilbokens sida «Båtar, tåg och flyg» har nu sex fordon (31 totalt). Prov: tools/linjeprov.mjs (alla fem i gång,
  flytten av en nivå 3-sparfil, Runtom med Flyghangaren låst) och allaprov i Hamnen, «inga fel».
- **nu2 Tomterna vid 430:** prislapparna på tomterna hålls inom skärmen (i stället för att flytta tomterna), så att de syns
  hela på alla telefoner. Prov vid 430 och 390: Skylt, Lekplats, Korvkiosk, Kalkylerare och Rast hela.
- **nu3 Runtom på en skärm:** en rad per område med en kort mening, hela texten vid tryck på raden. Ordning: Nytt (gul list
  och röd lapp, en gång per öppning, t.ex. Busslinjen och nästa linje som låses upp), det spelaren har råd med (billigast
  först), för dyrt, låsta linjer («Bygg X först») och sist det färdiga. Alla 13 rader ryms vid 390.
- **nu4 En remsa för kassan och rusningen:** «▼ Kassan | Rusning redo!» i samma remsa med två egna tryckytor (rusningsdelen
  startar rusningen direkt), och kioskens tryckyta klipps så att den aldrig ligger under remsan. Prov: inga överlapp.
- **nu5 Butiken vid 430:** två rader per köp (namn och pris överst, texten eller Stella/Rocco/Mio under över hela bredden);
  lappen «Populärast»/«Bäst värde» får egen rad när namnet är långt. Allt inklusive Återställ köp ryms vid 430.
  Erbjudandet är lika högt som innehållet.
- **nm1 Dagens mål:** `dagMal = min(20, 3 + dag)` i stället för `min(60, 4 + 3·dag)`, en tredjedel eftersom tvätten tar
  TID_F = 3 gånger längre. Dag 4 = 7 bilar (förut 16), så att en dag tar 2–3 minuter.
- **nm2 Rusningen:** varar 60 s × TID_F = 3 minuter (texten säger «i 3 minuter»). Prov rusprov: 8 nya bilar med, 6 utan.
- **nm3 Kalkylerartipset under guiden:** den gula rutan i hallrutan syns inte medan guiden pågår. Efter guiden, när det finns
  två hallar och spelaren har råd, kommer en gång «Från Bengt: Vilken hall bromsar? …» med knappen Visa (öppnar Runtom
  med Kalkyleraren utfälld). Flikordet för Runtom i varje språk är taget från spelets egen översättning.
- **nm4 Kalkylerarens ögonblick:** köpet stänger rutan, kameran åker till kontoret, hon reser sig efter ~1 s, går dubbelt så
  fort som vanligt till flaskhalsen och kameran följer (tills spelaren drar i kartan). Där står i 6 s en pratbubbla
  «Torkhallen bestämmer takten!» under hennes fötter, så att den inte hamnar under hallens lappar.
- **na1 Linjerna i Hamnen:** linjens väg går över en träbro (30 punkter) över vattnet, och nästa fordon rullar in först
  när det i hallen är halvvägs klart, så att kön inte står och väntar ute vid kanten.
- **na2 Rusningsskylten:** står på en stolpe ovanför korvkioskens markis i stället för på kassörens huvud, och ritas inte
  alls när kassaremsan redan säger «Rusning redo!».
- **na3 Rusningen syns direkt:** trycket på kiosken skickar genast in 4 bilar i kön (upp till köns gräns), kameran åker
  till gatan och bilarna tutar en i taget. Prov rusprov: 5 bilar i kön direkt efter trycket, kameran mot gatan.
- **ns1 Uppdrag från företag:** från dag 3 (efter guiden) ringer varje dag (telefonens datum) ett företag om en bilmodell på
  platsen («Taxibolaget: Tvätta 4 × Stadstaxi»), och ett till om en linje är byggd («Stadsbussarna: Tvätta 3 fordon på
  busslinjen»; utan linje från dag 6 ett andra bilföretag). Klart uppdrag = 2 × bilarnas pris extra (3 gånger allt som
  allt) + 10 stjärnor (linje 15). Skrivplattan i listen (lampa tills den öppnats) visar korten med framsteg; «Uppdrag 2/4»
  stiger över bilen. Uppdragen byts vid midnatt och vid flytt. Plattan försvinner när allt är klart, och dagskylten
  kortas till «Dag 7: 3/10» när listen blir trång. Prov: tools/uppdragprov.mjs (sv, de; 390 och 430).
- **ns2 Kalkyleraren i nivåer:** 500 / 4 000 / 15 000. Nivå 2: köpet (anställa eller maskin, alla hallar) som ger flest
  bilar i timmen per mynt räknas fram genom att prova köpet i kapaciteten (`bastaKop`). Det får lappen på hallen med en
  studsande gul pil (grå lapp när mynten inte räcker) och en gul rad «Bästa köpet: +N bilar i timmen» över knappen.
  Köpet av nivå 2 åker till den hallen. Nivå 3: förmansdelen visar hur många timmar borta förmannen behöver för att
  tjäna in sin lön (`formanTimmar`, samma räkning som bortaTvatt). Hennes moment på kartan visas bara vid nivå 1.
  Prov: tools/kalkprov.mjs.
- **ns3 Saltdagar på vintern:** december–februari snöar det två dagar i veckan (två och fyra dagar efter veckans lerdag,
  så de krockar aldrig). Samma effekt som lerdagen (`vaderdagNu`: 30 % fler kunder, 50 % mer betalt) från dag 3. Bilarna
  (även linjernas fordon) får ett vitt saltdamm i stället för lera, marken får snödrivor (i kartans cache), snöflingor
  singlar ner med ett ljust dis, listen får en blå snöflinga med förklaring, en lapp första gången på dagen och en
  morgonnotis (id 407) dagen före. Prov: tools/saltprov.mjs (klockan ställd på en saltdag i januari), lerprov oförändrat.
- **ns4 Stamkunder:** tio namngivna stamkunder (`js/stam.js`), två per plats med en egen bil ur platsens modeller och
  alltid samma förare. Från tvättad bil 12 är 8 % av de nya kunderna en stamkund som inte redan varit där samma speldag.
  Varje betalning räknas: nivå 1–5 vid 1/4/10/20/35 besök och +10 % av priset i dricks per nivå. Första besöket ger rutan
  «En ny stamkund!» med Visa till hennes/hans sida, sedan kommer «Doris är tillbaka med sin Familjekombi!», ett hjärta
  över bilen och en lapp vid ny nivå. Bilboken har en sista sida «Stamkunder» (okända visar vilken plats de kommer till).
  Prov: tools/stamprov.mjs (sv, de).
- **ns5 Veckans utmaning:** tre mål per vecka (måndag–söndag, `js/utmaning.js`): alltid «Tvätta 150 bilar» och två till
  bland det som går nu (7 dagar, 4 uppdrag, 3 rusningar, 3 guldbilar, 5 stamkundsbesök, 15 fordon på linjerna). Alla tre
  ger ett Glansmärke (+10 % mynt för alltid, samma märke som franchisen). Målen står under dagens uppdrag i
  skrivplattans ruta (plattan syns tills veckans märke är vunnet), varje klart mål ger en lapp, och veckans topplista har
  en rad «Veckans utmaning · 1/3» med Visa. Ordet för märket följer spelets befintliga översättning i alla språk.
  Prov: tools/utmprov.mjs, uppdragprov uppdaterat.
- **np1 Mätning:** händelserna skickar värdet som en hink i namnet. `dag_klar_sek:<180` (+ `dag_klar_sek_d<n>`) räknar
  bara dagar som började i samma session, `rusning_bilar:<9` räknar bilarna som betalade medan rusningen pågick, och
  `kalk_kopt_min:<20` (`kalk_kopt_min2/3` för nivåerna) räknar speltid. Speltiden sparas nu i `S.spelSek`, och 1.0.14
  är första versionen som räknar den. Prov: tools/matprov.mjs.
- 2026-12-21 · np2 (rapporten): köpknapp vid linjerna i «Runt biltvätten». När en linje går att bygga men mynten inte
  räcker visar raden «Du saknar X mynt» och en grön knapp till Gyllene skum (eller Myntficka/Myntspann om Gyllene skum
  redan är köpt). Knappen köper direkt via butikens köp och skickar `linje_kop_<köp>`. Inga nya texter behövdes.
  Samtidigt: i en utfälld rad gick texten in under prisknappen (fanns förut), nu börjar texten under knappen.
  Prov: tools/linjekopprov.mjs (390 och 430).
- 2026-12-21 · np4 (rapporten) Bussdepå, nytt engångsköp $2.99 (`bussdepa`): Busslinjen på nivå 2 på alla platser
  (`omr('buss')` ger minst 2) och en fjärde busstvättare, Märta, som skrubbar i otakt med Vasa; bussarna tvättas 50 %
  fortare (`DEPA_FART`, även i borta-intäkten). Säljs i butiken (märkt Nytt) och vid Busslinjen i Runtom när mynten inte
  räcker (före Gyllene skum). Köpet har `ny: true` och syns bara när App Store svarar med produkten, så att appen 1.0 som
  får koden med självuppdateringen aldrig visar ett köp som inte går att göra. Tacket stänger nu också Runtom och Platser,
  annars köade det bakom rutan. Rekommenderade val: namnet «Bussdepå»/«Bus Depot», priset från rapporten. Prov:
  tools/depaprov.mjs. Köpet läggs in i App Store Connect med asc-iap.mjs och skickas med 1.0.1.
- 2026-12-21: asc-iap.mjs hade kvar TCG Card Shops Review Notes, och de sju första köpen godkändes med den texten. Nu står
  Car Washs egen text där, och den följer med Bussdepån. De godkända köpen rörs inte.
- 2026-12-21 kväll: **1.0 ute i App Store** (READY_FOR_SALE, 174 länder, alla 7 köp APPROVED). Tornet väckte 18:21. Nästa
  version 1.0.1 påbörjad direkt: Bussdepån (np4, nytt köp READY_TO_SUBMIT) och nya App Store-bilder på 15 språk (np3).
  Rekommenderade val: What's New räknar upp allt sedan 1.0 (levande biltvätt, fem linjer, båttvätt, uppdrag, Kalkyleraren,
  saltdagar, stamkunder, veckans utmaning, Bussdepån); namnet behålls (appen står inte i NAMNVAL.md); släpps efter godkännande.
- 2026-12-21 kväll: **1.0.1 (4) inskickad till App Review** (inskick 0227cba6) med Bussdepån (np4). Bygget gjordes hemma
  (job-000357, VALID 17:48, inskickskoll 0 fel), TestFlight: bygge 4 IN_BETA_TESTING och Carl INSTALLED. 180 nya bilder
  (np3: 15 språk × 6 iPhone 6,9" + 6 iPad 13"), Nyheter på 15 språk, granskningsnoterna nämner Bussdepån. Släpps efter
  godkännande. Rekommenderade val: inga 6,5"-bilder (som 1.0), bilderna byts helt (`bilder --om`).
- 2026-12-21 kväll: **1.0.1 ute i App Store** (READY_FOR_SALE, tornet väckte 21:21). Alla 8 köp APPROVED, även Bussdepån
  (`bussdepa`), som nu syns av sig själv i appar med självuppdatering 1.0.15 eller senare. Ingen ny version att skicka in:
  allt byggt ligger redan i självuppdateringen, och inget kräver nytt bygge.
- 2026-12-22 Omritningen (OMRITNING.md, Opus 5.6) klar och släppt som självuppdatering 1.0.16: mark, gator, hallar, linjer, maskiner, natur per plats, kassa, väntrum, lekplats, korvkiosk, fordon, figurer, ikoner, verktygslåda och rutor. Före och efter: https://kingensdator.taildec823.ts.net/rapport/car-wash-tycoon-pixel-garage-omritning/ Rekommenderade val: spelets egen stil och samma mått behålls, inga nya köp eller priser, App Store-bilderna tas om i nästa appversion.
- 2026-12-22: **1.0.2 (5) förberedd** direkt efter omritningen (OMRITNING.md punkt 6: ikonen och App Store-bilderna visade gammal
  grafik, ingen version granskades). Ny appikon och startbild (röd bil i skummet), 180 nya bilder på 15 språk med rubriker (K27),
  Nyheter på 15 språk. Bygget gjordes hemma (job-000415, VALID 16:18, inskickskoll 0 fel), TestFlight: bygge 5 IN_BETA_TESTING och
  INSTALLED. Rekommenderade val: rubrikerna står överst på bilden, inga 6,5"-bilder, namnet behålls (står inte i NAMNVAL.md),
  släpps efter godkännande.
- 2026-12-22 avbockat mot APPLE-FEL.md före 1.0.2: SDK, ikoner utan alfa och namnet på telefonen (inskickskoll), inga prisord utanför
  beskrivningen (2.3.7), inga andra plattformar i texterna (2.3.10), bilderna visar riktigt spel (2.3.3), det byggda spelet startar utan
  nät utan sidfel (2.1a, provat i webbläsare och inte på telefon), inga nya köp (3.1.1), likhetskollen under 30 % (4.3a), ljudets r.ok-fälla rättad.
- 2026-12-22 18:08: **1.0.2 (5) inskickad till App Review** (inskick 126e84ac, WAITING_FOR_REVIEW, AFTER_APPROVAL, 174 länder utan Kina). 180 bilder uppe. Uppladdningen tog lång tid eftersom den delade API-nyckeln fick 429 (timkvoten).
- 2026-12-23 **Balansrundan (grenen `balans`, inte släppt).** Mätt med balansagenten, tre frön, vanlig spelare (20 min om dagen):
  - Platserna kräver nu 300 / 4 000 / 8 500 / 14 000 stjärnor och 30 000 / 750 000 / 4 000 000 / 13 000 000 mynt, och allt i fabriken är `dyr` gånger dyrare på Centrum (1,3), Hamnen (2,5), Rallybanan (3,5) och Lyxgatan (5,5). Förut var allt köpt dag 3, nu öppnas sista platsen runt dag 20.
  - Bortavaron: 0,4 av takten i 20 minuter, sedan 0,02, högst 8 timmar. Kedjan tjänar 0,5 × priset per minut (förut 1,5). Den gav 15 gånger spelandet, nu 1,4.
  - Erbjudanden: högst ett per spelpass (lager.js erbjLedigt), ingen klocka på Startpaketet, inga lappar «Populärast» och «Bäst värde» (Biltvättskungen kostar mer än delarna var för sig, så lappen gick inte att försvara). Priserna på köpen är orörda.
  - Gåvobonusen växer med antalet hämtade gåvor och nollas aldrig.
  - Gamla sparfiler: fältet `bal` saknas → de gamla priserna gäller på platserna som redan är öppna och kraven för nästa plats är de gamla (`forrTill`), den pågående bortavaron räknas som förut en gång (`forrBorta`) och gåvobonusen går upp till den bästa sviten.
  - Rättat fel som fanns i 1.0.16: spelet frös vid en flytt om en förare var på väg till stol 4–6 i väntrummet (folk.js).
  - Nytt: `js/balans8.js` (händelserna niva, valuta_slut, inget_kop). Prov: `node tools/balansprov.mjs [språk]`. Den som vill ändra ekonomin mäter om först: `C:/GamesProjects/balansagenten` → `node agent.mjs carwashtycoonpixelgarage --fron 3` och `node krav.mjs carwashtycoonpixelgarage` (I BALANS 23 dec, alla sju köp med speleffekt provspelade).
