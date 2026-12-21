// Kalkyleraren i nivåer (rapporten ns2): nivå 2 pekar ut det bästa köpet på kartan och i hallen, nivå 3 räknar ut
// när förmannen lönar sig. node tools/kalkprov.mjs [språk]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const lang = process.argv[2] || 'sv';
fs.mkdirSync('shots', { recursive: true });
const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const spar = { v: 1, guide: { klar: true, steg: null }, mynt: 30000, tvattade: 60, dag: { n: 6, bilar: 2 }, sessioner: 6,
  stj: [48, 0, 0, 0, 0], gava: { i: 3, sista: idag() }, erbj: { startSedd: true, start: 0 }, special: { dag: idag(), klar: true, modell: 12 },
  sett: { uppdragDag: idag() }, uppdrag: { dag: idag(), plats: 0, lista: [], sedd: true },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 1 }, tork: { folk: ['Kalle'], m: 0 } }, o: { skylt: 1, kalk: 1 } } } };
let fel = 0;
const koll = (ok, s) => { console.log(ok ? 'OK ' : 'FEL', s); if (!ok) fel++; };
const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
pg.on('pageerror', (e) => { console.log('SIDFEL', e.message); fel++; });
await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
await pg.addInitScript((s) => { if (!sessionStorage.getItem('i')) { localStorage.setItem('carwash.spar', JSON.stringify(s)); sessionStorage.setItem('i', '1'); } }, spar);
await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
await pg.waitForTimeout(1500);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
const n1 = await pg.evaluate(async () => { const l = await import('/js/lager.js'); return { b: l.bastaKop(), kost: l.omrKost('kalk') }; });
koll(n1.b === null && n1.kost === 4000, `nivå 1: inget bästa köp, nivå 2 kostar ${n1.kost}`);
// köp nivå 2 i Runtom som spelaren gör
await pg.evaluate(() => window.__visa('omraden', { markera: 'kalk' }));
await pg.waitForTimeout(500);
await pg.screenshot({ path: `shots/kalk-runtom-${lang}.png` });
const kop = await pg.evaluate(async () => { const l = await import('/js/lager.js'); const ok = l.kopOmr('kalk'); return { ok, niva: l.omr('kalk'), b: l.bastaKop() }; });
koll(kop.ok && kop.niva === 2 && kop.b && kop.b.id === 'tork', `nivå 2: bästa köpet ${JSON.stringify(kop.b)}`);
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
await pg.evaluate(async (id) => { const f = await import('/js/fabrik.js'), k = await import('/js/karta.js'); const r = f.L.rader.find((x) => x.id === id); k.visaRad(r.y + 20); }, kop.b.id);
await pg.waitForTimeout(1300);
await pg.screenshot({ path: `shots/kalk-pil-${lang}.png` });
await pg.evaluate((id) => window.__visa('hall', { id }), kop.b.id);
await pg.waitForTimeout(600);
await pg.screenshot({ path: `shots/kalk-hall-${lang}.png` });
await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
const n3 = await pg.evaluate(async () => { const l = await import('/js/lager.js'); l.kopOmr('kalk'); return { niva: l.omr('kalk'), t: l.formanTimmar('tvatt') }; });
koll(n3.niva === 3 && n3.t > 0, `nivå 3: förmannen i Tvätthallen lönar sig efter ${n3.t?.toFixed(1)} h borta`);
await pg.evaluate(() => window.__visa('hall', { id: 'tvatt' }));
await pg.waitForTimeout(600);
// rulla ner till förmannen
await pg.evaluate(() => { window.__R.data.sy = 999; });
await pg.waitForTimeout(300);
await pg.screenshot({ path: `shots/kalk-forman-${lang}.png` });
console.log(fel ? `${fel} fel` : 'inga fel');
process.exit(fel ? 1 : 0);
