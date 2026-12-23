// Balansrundan (23 dec 2026): erbjudandena högst ett per pass och utan klocka, gåvobonusen går aldrig ner, flytten med fullt
// väntrum stannar inte spelet, och rutorna får plats på alla språk. node tools/balansprov.mjs [språk,språk …]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const srv = await startServer(0), port = srv.address().port, br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const SPRAK = (process.argv[2] || 'sv,de,fr,fi,ms').split(','); let fel = 0; fs.mkdirSync('shots', { recursive: true });
const koll = (ok, s) => { console.log(ok ? 'OK ' : 'FEL', s); if (!ok) fel++; };
const dag = (n = 0) => { const d = new Date(Date.now() - n * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const spar = (x) => ({ v: 1, bal: 2, forrTill: 0, forrBorta: false, guide: { klar: true, steg: 5 }, ab: 'a', mynt: 3000, tvattade: 40, dag: { n: 6, bilar: 0 }, sessioner: 5, stj: [40, 0, 0, 0, 0], borta: Date.now(), dagar: [dag()],
  gava: { i: 3, sista: dag() }, svit: { n: 3, sista: dag(), bast: 3 }, erbj: { start: 0 }, special: { dag: dag(), klar: true, modell: 12 }, sett: { uppdragDag: dag(), lerdag: dag(), notisFragad: true },
  fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 1 } }, o: { skylt: 1 } } }, ...x });
async function sida(s, lang = 'sv') {
  const cx = await br.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true }), pg = await cx.newPage();
  pg.on('pageerror', (e) => koll(false, 'sidfel ' + e.message)); await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript((f) => { if (!localStorage.getItem('carwash.spar')) localStorage.setItem('carwash.spar', f); }, JSON.stringify(s));
  await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`); await pg.waitForFunction(() => window.__R && window.__sim, null, { timeout: 60000 }); await pg.waitForTimeout(1300); return pg;
}
const stang = (pg) => pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
{
  const pg = await sida(spar());
  koll(await pg.evaluate(() => window.__R.namn === 'erbjudande' && window.__R.data.k === 'startpaket'), 'startpaketet visas en gång vid starten');
  await pg.waitForTimeout(400); await pg.screenshot({ path: 'shots/bal-erbj-sv.png' });
  await stang(pg);
  const r = await pg.evaluate(async () => { const l = await import('/js/lager.js'); return { ledigt: l.erbjLedigt(), start: l.startpaketDags(), skum: l.skumDags(500) }; });
  koll(!r.ledigt && !r.start && !r.skum, 'inget mer erbjudande i samma pass');
  const u = await pg.evaluate(async () => { const l = await import('/js/lager.js'), S = l.S; S.erbj.sist = Date.now() - 36e5; S.borta = Date.now() - 36e5; l.bortaTvatt(); return { ledigt: l.erbjLedigt(), start: l.startpaketDags(), skum: l.skumDags(500) }; });
  koll(u.ledigt && !u.start && u.skum, 'nästa pass: startpaketet kommer inte igen, ett annat får visas');
  await pg.context().close();
}
{
  const pg = await sida(spar({ gava: { i: 9, sista: dag(12) }, svit: { n: 6, sista: dag(12), bast: 6 }, erbj: { startSedd: true } }));
  const g = await pg.evaluate(async () => { const l = await import('/js/lager.js'); const f = l.svitNu(); l.taGava(); return [f, l.svitNu()]; });
  koll(g[0] === 6 && g[1] === 7, `gåvobonusen efter tolv dagar borta: ${g}`);
  await pg.context().close();
}
{
  // fullt väntrum på Landsvägen, flytt till Centrum utan väntrum: spelet ska fortsätta
  const pg = await sida(spar({ mynt: 900000, stj: [900, 0, 0, 0, 0], erbj: { startSedd: true }, fab: { 0: { h: { tvatt: { folk: ['Majken'], m: 3 }, skolj: { folk: ['Sigge'], m: 0 }, tork: { folk: ['Omar'], m: 0 } }, o: { skylt: 4, kafe: 4, bana: 1 } } } }));
  const r = await pg.evaluate(async () => {
    const l = await import('/js/lager.js'), F = window.__F; let max = 0, forsok = 0;
    for (let i = 0; i < 3000; i++) { while (window.__R.namn) window.__stang(); window.__sim(0.2); max = Math.max(max, F.folk.length); if (F.folk.some((p) => p.vag.length && p.plats?.typ === 'sitt' && p.plats.i >= 3)) { forsok = 1; break; } }
    window.__visa('platser'); return { max, forsok };
  });
  await pg.waitForTimeout(500);
  const p = await pg.evaluate(() => { const z = window.__zon('flytta'), v = window.__V, b = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * b.width / v.W, (z.y + z.h / 2) * b.height / v.H]; });
  await pg.mouse.click(...p); await pg.waitForTimeout(900);
  const e = await pg.evaluate(async () => { while (window.__R.namn) window.__stang(); const a = window.__F.tid; await new Promise((ok) => setTimeout(ok, 1200)); return { plats: window.__S.plats, gar: window.__F.tid > a + 0.3 }; });
  koll(r.forsok && e.plats === 1 && e.gar, `flytten med en förare på väg till stol 4–6: plats ${e.plats}, spelet går ${e.gar}`);
  await pg.context().close();
}
for (const lang of SPRAK) {
  const pg = await sida(spar({ plats: 3, platser: [0, 1, 2, 3], stj: [300, 4000, 8500, 12345, 0], mynt: 1234567, erbj: { startSedd: true }, fab: { 3: { h: { tvatt: { folk: ['Majken'], m: 1 } }, o: {} } } }), lang);
  await stang(pg); await pg.waitForTimeout(300); await pg.screenshot({ path: `shots/bal-spel-${lang}.png` });
  for (const [n, d] of [['butik', {}], ['gava', {}], ['platser', { sy: 999 }], ['erbjudande', { k: 'startpaket', skal: null }]]) {
    await pg.evaluate(async ([n, d]) => { while (window.__R.namn) window.__stang(); if (n === 'erbjudande') { const { T } = await import('/js/sprak.js'); d.skal = T(['A good start for new car wash owners. It is always in the Shop.', '']); } window.__visa(n, d); }, [n, d]);
    await pg.waitForTimeout(500); await pg.screenshot({ path: `shots/bal-${n}-${lang}.png` });
  }
  await pg.context().close();
}
console.log(fel ? `${fel} fel` : 'inga fel'); await br.close(); srv.close(); process.exit(fel ? 1 : 0);
