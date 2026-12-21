// Rutan Runtom med de nya områdena: node tools/omrprov.mjs <sprak>
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const sprak = process.argv[2] || 'sv';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message));
for (const u of ['stats.8bitcat.io', 'appar.8bitcat.io', 'carwash.8bitcat.io']) await pg.route(`**/${u}/**`, (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript(() => localStorage.setItem('carwash.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 30000, tvattade: 60, dag: { n: 5, bilar: 0 }, sessioner: 5,
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true }, plats: 0, platser: [0],
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 0 } }, o: { skylt: 1, kafe: 2 } } },
})));
await pg.goto(`http://127.0.0.1:${port}/?lang=${sprak}&notch=1`);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__visa('omraden', {}); });
await pg.waitForTimeout(500);
await pg.screenshot({ path: `shots/omr-${sprak}.png` });
// rullat längst ner (Storlinjen och Bana 2) och bilbokens nya sida
await pg.mouse.move(195, 500); await pg.mouse.wheel(0, 1500); await pg.waitForTimeout(400);
await pg.screenshot({ path: `shots/omr-${sprak}-2.png` });
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__visa('bok', { sida: 8 }); });
await pg.waitForTimeout(400);
await pg.screenshot({ path: `shots/omr-${sprak}-bok.png` });
console.log(`shots/omr-${sprak}.png`);
await br.close(); srv.close();
