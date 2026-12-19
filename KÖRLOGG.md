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
