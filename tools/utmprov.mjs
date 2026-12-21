// Veckans utmaning (rapporten ns5): tre mål, räknas när bilar tvättas, dagar klaras och rusningar startas, och alla tre
// ger ett Glansmärke. node tools/utmprov.mjs [språk]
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
  v: 1, guide: { klar: true, steg: null }, mynt: 3000, tvattade: 40, dag: { n: 6, bilar: 0 }, sessioner: 5, stj: [40, 0, 0, 0, 0],
  gava: { i: 3, sista: idag() }, erbj: { startSedd: true, start: 0 }, special: { dag: idag(), klar: true, modell: 12 }, sett: { uppdragDag: idag(), lerdag: idag() },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 1 } }, o: { skylt: 1, buss: 1 } } } });
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
const u = await pg.evaluate(async () => (await import('/js/utmaning.js')).utmaningen());
koll(u && u.mal.length === 3 && u.mal[0].typ === 'bilar', `tre mål: ${JSON.stringify(u?.mal.map((m) => [m.typ, m.mal]))}`);
// sätt målen nära klart: bilar 1 kvar, de andra klara utom ett
const r = await pg.evaluate(() => {
  const u = window.__S.utmaning, marken = window.__S.franchise.marken || 0;
  u.mal[0].n = u.mal[0].mal - 1; u.mal[1].n = u.mal[1].mal; u.mal[1].klar = true; u.mal[2].n = u.mal[2].mal; u.mal[2].klar = true;
  let ruta = null;
  for (let i = 0; i < 30 * 300 && !u.pris; i++) { while (window.__R.namn) window.__stang(); window.__sim(1 / 30); }
  for (let k = 0; k < 6 && window.__R.namn && window.__R.namn !== 'beloning'; k++) window.__stang();
  ruta = window.__R.namn;
  return { pris: u.pris, marken: (window.__S.franchise.marken || 0) - marken, ruta };
});
koll(r.pris && r.marken === 1 && r.ruta === 'beloning', `alla tre klara: +${r.marken} Glansmärke, ruta ${r.ruta}`);
await pg.waitForTimeout(500);
await pg.screenshot({ path: `shots/utm-klar-${lang}.png` });
// rutan under skrivplattan med en ny vecka halvvägs
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); const u = window.__S.utmaning; u.pris = false; u.mal.forEach((m, i) => { m.klar = i === 1; m.n = i === 1 ? m.mal : Math.floor(m.mal / 2); }); });
await pg.evaluate(() => window.__visa('uppdrag'));
await pg.waitForTimeout(600);
await pg.screenshot({ path: `shots/utm-ruta-${lang}.png` });
const h = await pg.evaluate(() => { const z = window.__zon('ok_uppdrag'); return z ? [z.y + z.h, window.__V.H - window.__V.bot] : null; });
koll(h && h[0] <= h[1], `OK-knappen syns (${h})`);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__visa('topp'); });
await pg.waitForTimeout(900);
await pg.screenshot({ path: `shots/utm-topp-${lang}.png` });
koll(await pg.evaluate(() => !!window.__zon('topp_utm')), 'raden i topplistan');
console.log(fel ? `${fel} fel` : 'inga fel');
process.exit(fel ? 1 : 0);
