// Stamkunderna (rapporten ns4): en stamkund kommer, betalar, blir ny stamkund med en sida i Bilboken, kommer tillbaka
// med hjärta över bilen och går upp i nivå. node tools/stamprov.mjs [språk]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const lang = process.argv[2] || 'sv';
fs.mkdirSync('shots', { recursive: true });
let fel = 0;
const koll = (ok, s) => { console.log(ok ? 'OK ' : 'FEL', s); if (!ok) fel++; };
const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => { console.log('SIDFEL', e.message); fel++; });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript((s) => { if (!sessionStorage.getItem('i')) { localStorage.setItem('carwash.spar', JSON.stringify(s)); sessionStorage.setItem('i', '1'); } }, {
  v: 1, guide: { klar: true, steg: null }, mynt: 3000, tvattade: 40, dag: { n: 5, bilar: 0 }, sessioner: 5, stj: [40, 0, 0, 0, 0],
  gava: { i: 3, sista: idag() }, erbj: { startSedd: true, start: 0 }, special: { dag: idag(), klar: true, modell: 12 }, uppdrag: { dag: idag(), plats: 0, lista: [], sedd: true },
  sett: { uppdragDag: idag(), lerdag: idag() },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 1 } }, o: { skylt: 1 } } } });
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
await pg.waitForTimeout(1500);
// kör tills en stamkund har betalat; nästa speldag direkt när dagen är klar, så att de kan komma igen
const forst = await pg.evaluate(() => {
  const S = window.__S, sedda = [];
  for (let i = 0; i < 30 * 3000; i++) {
    while (window.__R.namn) { if (window.__R.namn === 'info' && /stam/i.test(JSON.stringify(window.__R.data.titel))) sedda.push(window.__R.data.titel); if (window.__R.namn === 'dagklar') { const d = window.__R.data; window.__stang(); d.sedan && d.sedan(); } else window.__stang(); }
    window.__sim(1 / 30);
    if (Object.keys(S.stam).length) break;
  }
  const i = +Object.keys(S.stam)[0];
  return { i, s: S.stam[i], kunder: window.__F.bilar.length };
});
koll(forst.s && forst.s.besok === 1, `första stamkunden ${forst.i}: ${JSON.stringify(forst.s)}`);
await pg.waitForTimeout(300);
const ruta = await pg.evaluate(() => { for (let k = 0; k < 6 && window.__R.namn && window.__R.namn !== 'info'; k++) window.__stang(); return window.__R.namn === 'info' ? window.__R.data.titel : null; });
koll(!!ruta, `rutan om ny stamkund: ${ruta}`);
await pg.screenshot({ path: `shots/stam-ny-${lang}.png` });
// nio besök till: nästa besök ger nivå 3
await pg.evaluate((i) => { while (window.__R.namn) window.__stang(); window.__S.stam[i] = { besok: 9, dag: -1 }; }, forst.i);
const igen = await pg.evaluate((i) => {
  let sag = false;
  for (let k = 0; k < 30 * 6000; k++) {
    while (window.__R.namn) { if (window.__R.namn === 'dagklar') { const d = window.__R.data; window.__stang(); d.sedan && d.sedan(); } else window.__stang(); }
    window.__sim(1 / 30);
    const b = window.__F.bilar.find((x) => x.stam === i);
    if (b && !sag && b.fas === 'ko') { sag = true; return { kom: true }; }
  }
  return { kom: false };
}, forst.i);
koll(igen.kom, 'stamkunden kommer tillbaka');
await pg.evaluate(async () => { const k = await import('/js/karta.js'); k.visaRad(0); });
await pg.waitForTimeout(900);
await pg.screenshot({ path: `shots/stam-hjarta-${lang}.png` });
const niva = await pg.evaluate(async (i) => {
  const st = await import('/js/stam.js');
  for (let k = 0; k < 30 * 900 && window.__S.stam[i].besok < 10; k++) { while (window.__R.namn) window.__stang(); window.__sim(1 / 30); }
  return { besok: window.__S.stam[i].besok, niva: st.stamNiva(i) };
}, forst.i);
koll(niva.besok === 10 && niva.niva === 3, `tionde besöket ger nivå ${niva.niva}`);
await pg.evaluate(async (i) => { const d = await import('/js/data.js'); while (window.__R.namn) window.__stang(); window.__S.stam[(i + 2) % 10] = { besok: 36, dag: -1 }; window.__visa('bok', { sida: d.SIDOR.length }); }, forst.i);
await pg.waitForTimeout(600);
await pg.screenshot({ path: `shots/stam-bok-${lang}.png` });
console.log(fel ? `${fel} fel` : 'inga fel');
process.exit(fel ? 1 : 0);
