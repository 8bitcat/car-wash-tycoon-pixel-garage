// Uppdrag från företag (rapporten ns1): dagens uppdrag syns i listen, rutan visar dem, en tvättad bil räknas och ett
// klart uppdrag betalar. node tools/uppdragprov.mjs [språk]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const lang = process.argv[2] || 'sv';
fs.mkdirSync('shots', { recursive: true });
const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const spar = (linje) => ({ v: 1, guide: { klar: true, steg: null }, mynt: 3200, tvattade: 40, dag: { n: 7, bilar: 3 }, sessioner: 4,
  stj: [38, 0, 0, 0, 0], gava: { i: 3, sista: idag() }, erbj: { startSedd: true, start: 0 }, special: { dag: idag(), klar: true, modell: 12 },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 1 }, tork: { folk: ['Kalle'], m: 1 } }, o: linje ? { skylt: 1, buss: 1 } : { skylt: 1 } } } });
let fel = 0;
const koll = (ok, s) => { console.log(ok ? 'OK ' : 'FEL', s); if (!ok) fel++; };
for (const [w, h, linje] of [[390, 844, false], [430, 932, true]]) {
  const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true });
  pg.on('pageerror', (e) => { console.log('SIDFEL', e.message); fel++; });
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('i')) { localStorage.setItem('carwash.spar', JSON.stringify(s)); sessionStorage.setItem('i', '1'); } }, spar(linje));
  await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
  await pg.waitForTimeout(300);
  const lista = await pg.evaluate(() => window.__S.uppdrag && window.__S.uppdrag.lista);
  koll(lista && lista.length === 2 && (lista[1].typ === 'linje') === linje, `${w}: två uppdrag ${JSON.stringify(lista?.map((u) => [u.typ, u.k, u.mal, u.mynt]))}`);
  await pg.screenshot({ path: `shots/uppdrag-lista-${w}-${lang}.png` });
  const p = await pg.evaluate(() => { const z = window.__zon('tb_uppdrag'); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [r.left + (z.x + z.w / 2) * r.width / v.W, r.top + (z.y + z.h / 2) * r.height / v.H]; });
  koll(!!p, `${w}: skrivplattan i listen`);
  if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(500); }
  koll(await pg.evaluate(() => window.__R.namn === 'uppdrag' && window.__S.uppdrag.sedd), `${w}: rutan öppnas och uppdragen är sedda`);
  await pg.screenshot({ path: `shots/uppdrag-ruta-${w}-${lang}.png` });
  await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
  // det första uppdraget: en bil kvar, kör tills den bilen är tvättad
  const r = await pg.evaluate(() => {
    const u = window.__S.uppdrag.lista[0]; u.n = u.mal - 1;
    const fore = window.__S.mynt;
    for (let i = 0; i < 30 * 600 && !u.klar; i++) { if (window.__R.namn) window.__stang(); window.__sim(1 / 30); }
    // belöningen kan stå i kön bakom t.ex. «Ny i Bilboken»: stäng det som ligger före
    for (let i = 0; i < 5 && window.__R.namn && window.__R.namn !== 'beloning'; i++) window.__stang();
    return { klar: u.klar, mer: window.__S.mynt - fore, belopp: u.mynt, ruta: window.__R.namn };
  });
  koll(r.klar && r.mer >= r.belopp && r.ruta === 'beloning', `${w}: uppdraget klart, +${r.mer} mynt (uppdraget ${r.belopp}), ruta ${r.ruta}`);
  await pg.waitForTimeout(600);
  await pg.screenshot({ path: `shots/uppdrag-klart-${w}-${lang}.png` });
  await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
  if (linje) {
    const l = await pg.evaluate(() => {
      const u = window.__S.uppdrag.lista[1]; u.n = u.mal - 1;
      for (let i = 0; i < 30 * 900 && !u.klar; i++) { if (window.__R.namn) window.__stang(); window.__sim(1 / 30); }
      return u.klar;
    });
    koll(l, `${w}: linjeuppdraget räknar bussarna`);
    await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
    await pg.waitForTimeout(300);
    // plattan står kvar för veckans utmaning (ns5), och försvinner när den också är klar
    koll(await pg.evaluate(() => !!window.__zon('tb_uppdrag')), `${w}: plattan står kvar för veckans utmaning`);
    await pg.evaluate(() => { window.__S.utmaning.pris = true; });
    await pg.waitForTimeout(300);
    koll(await pg.evaluate(() => !window.__zon('tb_uppdrag')), `${w}: plattan försvinner när allt är klart`);
  }
  await pg.close();
}
console.log(fel ? `${fel} fel` : 'inga fel');
process.exit(fel ? 1 : 0);
