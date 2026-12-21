// Båtar, flyg, tröska, mc och traktor på kartan. node tools/allaprov.mjs <plats> <linjer 0–5> <bat>
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const plats = +(process.argv[2] || 2), stor = +(process.argv[3] || 5), bat = +(process.argv[4] || 2);
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')));
pg.on('console', (m) => { if (m.type() === 'error') console.log('KONSOL', m.text()); });
for (const u of ['stats', 'appar', 'carwash']) await pg.route(`**/${u}.8bitcat.io/**`, (r) => r.fulfill({ status: 503, body: '' }));
const fab = { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 2 }, skolj: { folk: ['Sigge'], m: 1 } }, o: { kafe: 2, ...Object.fromEntries(['buss', 'last', 'sparv', 'tag', 'flyg'].slice(0, stor).map((k) => [k, 1])), bat, bana: 1, kalk: 1 } };
const fabs = {}; for (let i = 0; i <= plats; i++) fabs[i] = fab;
await pg.addInitScript(([fabs, plats]) => localStorage.setItem('carwash.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 900000, tvattade: 120, dag: { n: 7, bilar: 0 }, sessioner: 5,
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true }, plats, platser: Array.from({ length: plats + 1 }, (_, i) => i), fab: fabs,
})), [fabs, plats]);
await pg.goto(`http://127.0.0.1:${port}/?lang=sv&notch=1`);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__sim(90); });
for (let k = 0; k < 4; k++) {
  await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__sim(25); window.__K.y = 99999; window.__K.mal = null; });
  if (process.env.TVING) await pg.evaluate(([m, k]) => {
    const F = window.__F, L = window.__FL;
    const lk = Object.keys(L.lin).find((k) => window.__F[k] && m === 28 ? k === 'flyg' : k === 'buss');
    F[lk].length = 0;
    F[lk].push({ id: 'T' + m, modell: m, linje: lk, x: 112, y: L.lin[lk] + 48, rikt: 'hoger', fas: 'jobb', arbete: 0.2 + k * 0.25, l: Math.round(36 * Math.sqrt(m === 28 ? 9 : 5)), lera: 0.5, skum: k < 2 ? 1 : 0, vat: k === 2 ? 0.7 : 0, glans: k > 2 ? 1 : 0, vantat: 0, t: 0, special: false, guld: false, betalt: false });
  }, [+process.env.TVING, k]);
  await pg.waitForTimeout(600);
  await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
  const info = await pg.evaluate(() => JSON.stringify({ stor: ['buss', 'last', 'sparv', 'tag', 'flyg'].flatMap((k) => window.__F[k]).map((b) => [b.modell, b.fas, +(b.arbete || 0).toFixed(2)]), bat: (window.__F.bat || []).map((b) => [b.modell, b.fas, +(b.arbete || 0).toFixed(2)]), banor: window.__F.bilar?.map?.((b) => b.modell) }));
  console.log(k, info);
  await pg.screenshot({ path: `shots/alla-p${plats}-${k}.png` });
}
await pg.evaluate(() => { window.__K.y = 0; window.__K.mal = null; });
await pg.waitForTimeout(500);
await pg.screenshot({ path: `shots/alla-p${plats}-topp.png` });
await br.close(); srv.close();
