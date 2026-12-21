// Livet i fabriken: laddar en fabrik som kommit en bit, låter den gå och tar bilder uppifrån och ner.
// node tools/livprov.mjs [namn] [nivå 0|1|2]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const namn = process.argv[2] || 'liv', niva = +(process.argv[3] || 2);
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => console.log('FEL', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')));
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
const fab = niva === 0
  ? { h: { tvatt: { folk: ['Majken'], m: 0 } }, o: {} }
  : niva === 1
  ? { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 0 } }, o: { skylt: 1, kafe: 1 } }
  : { h: { tvatt: { folk: ['Majken', 'Bengt', 'Ines'], m: 3 }, skolj: { folk: ['Sigge', 'Omar'], m: 2 }, tork: { folk: ['Kalle'], m: 1 }, puts: { folk: ['Lova'], m: 0 } }, o: { skylt: 3, kafe: 3, rast: 2, bana: 1 } };
const ex = process.argv[4] ? JSON.parse(process.argv[4]) : {};
Object.assign(fab.o, ex);
if (process.argv[6] != null) fab.h.tvatt.m = +process.argv[6];
if (process.argv[7]) fab.h.tvatt.folk = process.argv[7].split(',');
await pg.addInitScript(([fab, PLATS]) => localStorage.setItem('carwash.spar', JSON.stringify({
  v: 1, guide: { klar: true, steg: null }, mynt: 900000, tvattade: 120, dag: { n: 7, bilar: 0 }, sessioner: 5,
  gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true }, plats: PLATS, platser: [0, 1, 2, 3, 4], fab: { [PLATS]: fab },
})), [fab, +(process.env.PLATS || 0)]);
await pg.goto(`http://127.0.0.1:${port}/?lang=sv&notch=1&sim=${process.argv[5] || 25}`);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__sim(+(new URLSearchParams(location.search).get('sim') || 25)); });
await pg.waitForTimeout(600);
const H = await pg.evaluate(() => window.__FL.H);
const bara = process.env.BARA ? +process.env.BARA : null;
for (let y = bara ?? 0, i = 0; y < (bara != null ? bara + 1 : H); y += 300, i++) {
  await pg.evaluate((y) => { while (window.__R.namn) window.__stang(); window.__K.y = y; window.__K.mal = null; }, y);
  await pg.waitForTimeout(350);
  await pg.screenshot({ path: `shots/${namn}-${i}.png` });
  console.log(`shots/${namn}-${i}.png`);
  for (let f = 1; f < +(process.env.FRAMES || 1); f++) { await pg.waitForTimeout(450); await pg.screenshot({ path: `shots/${namn}-${i}-${f}.png` }); }
}
await br.close(); srv.close();
