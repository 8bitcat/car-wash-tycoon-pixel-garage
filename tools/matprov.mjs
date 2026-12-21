// Mätningen (rapporten np1): dag_klar_sek, rusning_bilar och kalk_kopt_min skickas. node tools/matprov.mjs
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
let fel = 0;
const koll = (ok, s) => { console.log(ok ? 'OK ' : 'FEL', s); if (!ok) fel++; };
const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => { console.log('SIDFEL', e.message); fel++; });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript((s) => {
  if (!sessionStorage.getItem('i')) { localStorage.setItem('carwash.spar', JSON.stringify(s)); sessionStorage.setItem('i', '1'); }
  window.__h = [];
  let st; Object.defineProperty(window, 'stats8', { get: () => st, set: (v) => { st = v; const h = v.h.bind(v); v.h = (x) => { window.__h.push(x); return h(x); }; }, configurable: true });
}, { v: 1, guide: { klar: true, steg: null }, mynt: 3000, tvattade: 40, dag: { n: 4, bilar: 0 }, sessioner: 5, stj: [40, 0, 0, 0, 0], spelSek: 600,
  gava: { i: 3, sista: idag() }, erbj: { startSedd: true, start: 0 }, special: { dag: idag(), klar: true, modell: 12 }, sett: { uppdragDag: idag(), lerdag: idag(), kalkTips: true },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 1 }, tork: { folk: ['Kalle'], m: 0 } }, o: { skylt: 1 } } } });
await pg.goto(`http://127.0.0.1:${port}/?lang=sv&notch=1`);
await pg.waitForTimeout(1500);
const harStats = await pg.evaluate(() => !!window.stats8);
console.log('stats8 laddad:', harStats);
// dagen: kör tills dagklar-rutan kommer
await pg.evaluate(() => { for (let i = 0; i < 30 * 900 && window.__R.namn !== 'dagklar'; i++) { if (window.__R.namn && window.__R.namn !== 'dagklar') window.__stang(); window.__sim(1 / 30); } });
// rusningen: starta med ett riktigt tryck, kör igenom den och lite till (bildrutorna räknar den, så vänta i realtid)
await pg.waitForTimeout(1900);   // dagklar-rutan kommer 1,5 s efter festen
await pg.evaluate(() => { while (window.__R.namn) { const d = window.__R.data; window.__stang(); d && d.sedan && d.sedan(); } window.__S.rusning = 0; });
await pg.waitForTimeout(600);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
await pg.evaluate(async () => { const f = await import('/js/fabrik.js'), k = await import('/js/karta.js'); k.visaRad(f.L.kassa + 10); });
await pg.waitForTimeout(1200);
const p = await pg.evaluate(() => { const z = window.__zon('rusning'); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [r.left + (z.x + z.w / 2) * r.width / v.W, r.top + (z.y + z.h / 2) * r.height / v.H]; });
if (p) await pg.mouse.click(p[0], p[1]);
await pg.waitForTimeout(300);
await pg.evaluate(() => { for (let i = 0; i < 30 * 200; i++) { while (window.__R.namn) window.__stang(); window.__sim(1 / 30); } window.__S.rusning = Date.now() - 2 * 3600e3; });
await pg.waitForTimeout(500);
// Kalkyleraren via knappen i hallrutan
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__visa('hall', { id: 'tork' }); });
await pg.waitForTimeout(600);
const k = await pg.evaluate(() => { const z = window.__zon('kalk_anst'); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [r.left + (z.x + z.w / 2) * r.width / v.W, r.top + (z.y + z.h / 2) * r.height / v.H]; });
if (k) await pg.mouse.click(k[0], k[1]);
await pg.waitForTimeout(500);
const h = await pg.evaluate(() => window.__h.filter((x) => /^(dag_klar_sek|rusning_bilar|kalk_kopt_min)/.test(x)));
console.log(h);
koll(h.some((x) => x.startsWith('dag_klar_sek:')), 'dag_klar_sek');
koll(h.some((x) => x.startsWith('rusning_bilar:')), 'rusning_bilar');
koll(h.some((x) => x.startsWith('kalk_kopt_min:<20')), 'kalk_kopt_min (10 min speltid + lite)');
console.log(fel ? `${fel} fel` : 'inga fel');
process.exit(fel ? 1 : 0);
