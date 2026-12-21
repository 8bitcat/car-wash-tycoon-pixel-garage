// Storlinjen: ett fordon av varje sort i hallen (skummat, sköljt, blankt) och bilder av linjen.
// node tools/storprov.mjs [nivå 1–3]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const niva = +(process.argv[2] || 3);
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')));
for (const u of ['stats', 'appar', 'carwash']) await pg.route(`**/${u}.8bitcat.io/**`, (r) => r.fulfill({ status: 503, body: '' }));
const fab = { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 2 }, skolj: { folk: ['Sigge'], m: 1 } }, o: { kafe: 2, stor: niva } };
await pg.addInitScript((fab) => localStorage.setItem('carwash.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 900000, tvattade: 120, dag: { n: 7, bilar: 0 }, sessioner: 5,
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true }, plats: 0, platser: [0], fab: { 0: fab },
})), fab);
await pg.goto(`http://127.0.0.1:${port}/?lang=sv&notch=1`);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__sim(20); window.__K.y = 99999; window.__K.mal = null; });
const modeller = [15, 16, 17, 18, 19, 20].filter((m) => niva >= 3 || m < 20).filter((m) => niva >= 2 || m < 18);
let i = 0;
for (const m of modeller) {
  for (const p of [0.25, 0.7, 0.95]) {
    await pg.evaluate(([m, p]) => {
      const F = window.__F, L = window.__FL, l = Math.round(36 * Math.sqrt([4, 4.4, 5.2, 5.6, 4.8, 6.6][m - 15]));
      F.stor.length = 0;
      F.stor.push({ id: 'T' + m, modell: m, stor: true, x: 112, y: L.stor + 48, rikt: 'hoger', fas: 'jobb', arbete: p, l, lera: 0.6 * (1 - Math.min(1, p / 0.55)), skum: p < 0.55 ? 1 : p < 0.85 ? 0.4 : 0, vat: p > 0.55 && p < 0.95 ? 0.7 : 0, glans: p > 0.85 ? 1 : 0, vantat: 0, t: 0, special: false, guld: false });
    }, [m, p]);
    await pg.waitForTimeout(700);
    await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
    await pg.waitForTimeout(120);
    const f = `shots/stor${niva}-${m}-${Math.round(p * 100)}.png`;
    await pg.screenshot({ path: f, clip: { x: 0, y: 1688 / 2 - 260, width: 390, height: 200 } });
    console.log(f); i++;
  }
}
await br.close(); srv.close();
