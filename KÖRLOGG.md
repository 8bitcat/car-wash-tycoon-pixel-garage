# Körlogg – Car Wash Tycoon: Pixel Garage

Bevis per klar deluppgift (commit, testutdata, exitkod).

| Tid (19 dec) | Deluppgift | Bevis |
|---|---|---|
| 10:30 | git-repo och koncept | `cecf710` |
| 11:00 | Namnet i ASC, App ID, App Privacy (tillfällig), mallen | `ny-app.mjs`: App ID 893T42Z55L, app 6849529494 SKAPAD |
| 13:40 | Spelet: tvätt, kö, gator, personal, platser, Bilboken, guide, rutor | `eb2fccf`; `node tools/prov.mjs sv` → PROVET GODKÄNT, 23 skärmbilder |
| 14:00 | Servern carwash.8bitcat.io | wrangler deploy, Version bcc6b8cd; `curl --resolve` → «Car Wash Tycoon – the …» |
| 14:00 | Ljudkedjan i GPU-kön | job-000303 (gpu:81), `cw_kedja.sh --torr` → TORR KLAR |
| 14:10 | Ikon, startbild, App Store-texter | `assets/ui/appicon.png`, commit efter `eb2fccf` |
| 14:35 | 15 språk i spelet och butiken, köpen på 15 språk | `node tools/i18n.mjs koll` → 13 × ✓; `ece1e23`; `prov.mjs de` och `fi` → GODKÄNT |
| 14:40 | Likhetskoll | 47 % mot TCG (FEL), 25 % Ski Resort, 1 % Pizzeria → omskrivning av gränssnittet pågår |

## 2026-12-19 eftermiddag
- Likhet mot TCG sänkt till 14 % (likhetskoll.py mot alla 91 mappar, högst 14 %). Commit 89a30f1.
- prov.mjs sv och de: PROVET GODKÄNT. server/test.mjs: SERVERTEST GODKÄNT (servern omdriftsatt, version e3ee335c).
- Bygge 1.0 (1): inskickskoll 0 fel, VALID 14:06, IN_BETA_TESTING i gruppen Intern. Carl INVITED → inbjudan skickad igen.
- ASC: info, version (15 språk), granskning, pris (174 länder, ingen Kina), App Privacy och statistik publicerade, 6 köp skapade (saknar granskningsbild).
- Pages: privacy.html och support.html svarar 200 (repo 8bitcat/car-wash-tycoon-pixel-garage).

## 2026-12-19 kväll – ombyggnaden till biltvättsfabrik (Carls önskan)
- Fabriken uppifrån: väg, kö vid rödljus, sex hallar i rad (tvätt, skölj, tork, puts, vax, insida), personal som skrubbar för hand, tre maskinnivåer per hall, områden runtom (skylt, kafé, personalrum, bana 2), fem platser. Commit 5dcb2f4.
- Drömgårdens stil i HUD och rutor (trä, pergament, hörnprydnader), ny appikon (Tvätthallen uppifrån, 64 bp ×16). Commits 69a517b, f66316c.
- Nya texter på 13 språk: `node tools/i18n.mjs koll` → 13 × ✓ (314 texter). Butikstexter på 15 språk omskrivna för fabriken.
- Guiden (hjälp → bygg → anställ → maskin → mål) genomspelad i sv, de och fi med `tools/guideprov.mjs`: inga sidfel, guiden slutar (null). Rättat: mynten till maskinsteget och meddelanderutans bredd (ed8c5f1).
- Likhetskoll mot alla mappar: högst 13 % (TCG Card Shop), 12 % Rollbrook och Burrowbright. Gräns 30 %.
- Butiksbilder: 15 språk × (iPhone 6,9" + iPad 13"), 6 bilder var, plus granskningsbilden för köpen (`tools/storebilder.mjs alla`, inga sidfel).
- Bygge 1.0 (2) står i byggkön (job-000324, bygg:250) och startar av sig själv.
