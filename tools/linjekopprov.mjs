// Köpknapp vid linjerna (rapporten np2): en för dyr linje i Runtom visar hur mycket som saknas och ett köp som hjälper.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const lang = process.argv[2] || 'sv';
let fel = 0;
const koll = (ok, s) => { console.log(ok ? 'OK ' : 'FEL', s); if (!ok) fel++; };
const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
for (const [w, h, kop] of [[390, 844, {}], [430, 932, { gyllene: true }]]) {
  const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true });
  pg.on('pageerror', (e) => { console.log('SIDFEL', e.message); fel++; });
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('i')) { localStorage.setItem('carwash.spar', JSON.stringify(s)); sessionStorage.setItem('i', '1'); } }, {
    v: 1, guide: { klar: true, steg: null }, mynt: 7000, tvattade: 60, dag: { n: 8, bilar: 0 }, sessioner: 5, stj: [40, 0, 0, 0, 0], kop: { own: kop, tx: [] },
    gava: { i: 3, sista: idag() }, erbj: { startSedd: true, start: 0 }, special: { dag: idag(), klar: true, modell: 12 }, sett: { uppdragDag: idag(), lerdag: idag() },
    fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 1 } }, o: { skylt: 1, kalk: 1 } } } });
  await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__visa('omraden', { markera: 'buss' }); });
  await pg.waitForTimeout(600);
  const z = await pg.evaluate(() => { const z = window.__zon('omr_kop_buss'), v = window.__V; return z ? { y: z.y + z.h, max: v.H - v.bot, s: null } : null; });
  koll(z && z.y <= z.max, `${w}: köpknappen vid busslinjen syns (${JSON.stringify(z)})`);
  await pg.screenshot({ path: `shots/linjekop-${w}-${lang}.png` });
  await pg.close();
}
console.log(fel ? `${fel} fel` : 'inga fel');
process.exit(fel ? 1 : 0);
