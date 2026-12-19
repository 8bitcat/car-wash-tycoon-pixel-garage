// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, utan rubriker.
//   node tools/storebilder.mjs [en|sv|de…] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken med köpen, 1242×2208)
//   node tools/storebilder.mjs alla → alla 15 språk
// Bilderna: 1 skölj av skummet på Hamnen med full kö, 2 skummet på en lerig bil på Rallybanan, 3 glansen och mynten, 4 Bilboken,
// 5 platserna, 6 personalen på gatorna.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 9100 + Math.floor(Math.random() * 300);
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'iphone65', 'ipad'];

// en spelare som kommit en bit: platsen p öppnad, tre gator med personal, utrustning, halva Bilboken
function spar(p = 2) {
  const nu = Date.now(), d = new Date(), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const bok = { 0: 14, 1: 11, 2: 9, 3: 8, 4: 6, 5: 5, 6: 4, 7: 2, 8: 3, 12: 1 };
  return {
    v: 1, skapad: nu - 9 * 864e5, mynt: 18450,
    plats: p, platser: [0, 1, 2, 3].filter((i) => i <= Math.max(p, 2)), stj: [160, 140, 96, 40, 0],
    utr: { skum: 3, borste: 3, skolj: 2, flakt: 2, vax: 2, skylt: 2, kaffe: 1 },
    gator: 3, personal: { majken: 3, bengt: 2 }, dag: { n: 9, bilar: 11 }, bok, sidor: { 0: nu - 3e8 }, borste: true,
    special: { dag: idag, klar: true, modell: 12 },
    tvattade: 186, auto: 240, intakt: 61200, gick: 12, vecka: { v: '', n: 0 },
    gava: { i: 5, sista: idag }, svit: { n: 6, sista: idag, bast: 6, forlat: '' }, borta: nu,
    kop: { own: {}, tx: [] }, erbj: { start: nu - 4e8, startSedd: true, gata: true, gyllene: true },
    guide: { steg: 6, del: 0, klar: true }, dagar: [idag], sessioner: 30, nick: 'Sudsy Racer 42',
    ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true }, ab: 'a',
  };
}

const fel = [];
const srv = await startServer(PORT);
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] }, deviceScaleFactor: E.dpr });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  const plats = process.env.PLATS ? +process.env.PLATS : 2;
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('lagd')) { localStorage.setItem('carwash.spar', JSON.stringify(s)); sessionStorage.setItem('lagd', '1'); } }, spar(plats));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${enh.startsWith('iphone') || IAP ? '&notch=1' : ''}`);
  await pg.waitForFunction(() => !!window.__G && !!window.__zon, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  const stang = () => ev(() => { while (window.__R.namn) window.__stang(); });
  await pg.waitForTimeout(600); await stang();
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  if (IAP) {
    await ev(() => window.__visa('butik', {}));
    await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  async function tryck(id, vanta = 250) {
    for (let f = 0; f < 40; f++) {
      const p = await ev((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [r.left + (z.x + z.w / 2) * r.width / v.W, r.top + (z.y + z.h / 2) * r.height / v.H]; }, id);
      if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(vanta); return true; }
      await pg.waitForTimeout(100);
    }
    throw new Error('hittar inte ' + id);
  }
  let n = 0;
  const bild = async (vanta, nr) => { await pg.waitForTimeout(vanta); await pg.screenshot({ path: path.join(mapp, `${enh}-${nr}.png`) }); n++; };

  // drar fingret över bilen tills steget `mal` har kommit till andelen `del` (0–1); fingret hålls kvar när det är klart
  const skarm = (x, y) => ev(([x, y]) => { const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [r.left + x * r.width / v.W, r.top + y * r.height / v.H]; }, [x, y]);
  async function tvatta(mal, del) {
    await pg.waitForFunction(() => window.__W.fas === 'tvatt', null, { timeout: 60000 });
    for (let k = 0; k < 160; k++) {
      const st = await ev(() => { const W = window.__W; return { fas: W.fas, steg: W.bil && W.bil.steg[W.steg], x: W.x, b: W.bil && { w: W.bil.b.w, h: W.bil.b.h }, golv: window.__L.bay.golv }; });
      if (st.fas !== 'tvatt') return;
      const y = st.golv - st.b.h + st.b.h * (0.2 + (k % 5) * 0.16);
      const a = await skarm(st.x + 2, y), b = await skarm(st.x + st.b.w - 2, y);
      await pg.mouse.move(a[0], a[1]); await pg.mouse.down();
      await pg.mouse.move(b[0], b[1], { steps: 8 });
      const klar = st.steg === mal && (await ev(() => window.__tvattFramsteg())) >= del;
      if (klar) { await pg.mouse.move((a[0] + b[0]) / 2, a[1] - 6, { steps: 3 }); return; }
      await pg.mouse.up();
    }
  }
  // 1. skölj av skummet med full kö och personal på gatorna
  await pg.waitForTimeout(plats === 2 ? 22000 : 4000); await stang();
  if (plats === 2) {
    await tvatta('skolj', 0.5);
    await bild(200, 1); await pg.mouse.up();
    // 3. glansen när bilen är klar
    await tvatta('vax', 2); await pg.waitForFunction(() => window.__W.fas === 'glans', null, { timeout: 20000 }).catch(() => {});
    await bild(700, 3); await stang();
    // 4. Bilboken
    await ev(() => window.__visa('bok', { sida: 0 })); await bild(600, 4); await stang();
    // 5. platserna
    await ev(() => window.__visa('platser', {})); await bild(600, 5); await stang();
    // 6. personalen
    await ev(() => window.__visa('personal', {})); await bild(600, 6); await stang();
  } else {
    // 2. skummet på en lerig bil på Rallybanan (bildnumret 2 sätts av anroparen)
    await tvatta('skum', 0.25); await bild(200, 2); await pg.mouse.up();
  }
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
await br.close(); srv.close();
if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exitCode = 1; }
