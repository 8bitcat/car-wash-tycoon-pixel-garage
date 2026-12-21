// Linjerna (Carl 21 dec: «stor linjen ska vara uppdelad över alla olika»): en egen linje för bussar, lastbilar,
// spårvagnar, tåg och flyg. Prov: alla fem byggda och i gång, en gammal sparfil med Storlinjen nivå 3 som flyttas
// över, och Runtom med låsta linjer. Bilderna hamnar i tools/ut/linje-*.png.
// node tools/linjeprov.mjs
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
fs.mkdirSync('tools/ut', { recursive: true });
let fel = 0;
async function sida(fab, plats = 0) {
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  pg.on('pageerror', (e) => { fel++; console.log('FEL', e.message, (e.stack || '').split('\n').slice(1, 3).join(' | ')); });
  for (const u of ['stats', 'appar', 'carwash']) await pg.route(`**/${u}.8bitcat.io/**`, (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript(([fab, plats]) => { if (sessionStorage.getItem('lp')) return; sessionStorage.setItem('lp', 1); localStorage.setItem('carwash.spar', JSON.stringify({
    v: 1, guide: { klar: true, steg: null }, mynt: 2000000, tvattade: 400, dag: { n: 9, bilar: 0 }, sessioner: 9,
    gava: { i: 1, sista: new Date().toISOString().slice(0, 10) }, erbj: { startSedd: true }, plats, platser: [0, 1, 2].slice(0, plats + 1), fab: { [plats]: fab },
  })); }, [fab, plats]);
  await pg.goto(`http://127.0.0.1:${port}/?lang=sv&notch=1`);
  await pg.waitForTimeout(1500);
  await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
  return pg;
}
const hallar = { tvatt: { folk: ['Majken', 'Bengt'], m: 2 }, skolj: { folk: ['Sigge'], m: 1 }, tork: { folk: ['Kalle'], m: 1 } };

// 1) alla fem linjer byggda (spårvagn och flyg på nivå 2), i gång en stund
{
  const pg = await sida({ h: hallar, o: { kafe: 2, buss: 2, last: 1, sparv: 2, tag: 2, flyg: 1 } });
  await pg.evaluate(() => window.__sim(240));
  const info = await pg.evaluate(() => ({ linjer: window.__FL.linjer, H: window.__FL.H, fordon: Object.fromEntries(['buss', 'last', 'sparv', 'tag', 'flyg'].map((k) => [k, window.__F[k].map((b) => b.modell + ':' + b.fas)])) }));
  console.log(JSON.stringify(info));
  for (const r of info.linjer) {
    await pg.evaluate((y) => { while (window.__R.namn) window.__stang(); window.__K.y = y - 120; window.__K.mal = null; }, r.y);
    await pg.waitForTimeout(700);
    await pg.evaluate(() => { while (window.__R.namn) window.__stang(); });
    await pg.waitForTimeout(400);
    await pg.screenshot({ path: `tools/ut/linje-${r.k}.png` });
  }
  await pg.close();
}
// 2) gammal sparfil: Storlinjen nivå 3 blir buss-, lastbils- och spårvagnslinjen, och tåget syns som byggplats
{
  const pg = await sida({ h: hallar, o: { kafe: 2, stor: 3 } });
  const o = await pg.evaluate(() => ({ o: window.__S.fab[0].o, linjer: window.__FL.linjer.map((r) => r.k + (r.byggd ? '' : '(tomt)')) }));
  console.log('gammal:', JSON.stringify(o));
  if (o.o.stor || o.o.buss !== 1 || o.o.last !== 1 || o.o.sparv !== 1 || o.o.tag) { fel++; console.log('FEL flytten blev fel'); }
  await pg.evaluate((y) => { window.__K.y = y; window.__K.mal = null; }, (await pg.evaluate(() => window.__FL.lin.tag)) - 120);
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: 'tools/ut/linje-tomt.png' });
  // Runtom: Tåglinjen går att köpa, Flyghangaren är låst
  await pg.evaluate(() => window.__visa('omraden', {}));
  await pg.waitForTimeout(700);
  for (let i = 0; i < 3; i++) { await pg.mouse.move(200, 720); await pg.mouse.down(); for (let j = 1; j <= 10; j++) { await pg.mouse.move(200, 720 - j * 50); await pg.waitForTimeout(16); } await pg.mouse.up(); await pg.waitForTimeout(300); }
  await pg.waitForTimeout(400);
  await pg.screenshot({ path: 'tools/ut/linje-runtom.png' });
  const kop = await pg.evaluate(() => ({ flyg: !!window.__zon('omr_flyg'), tag: !!window.__zon('omr_tag') }));
  console.log('runtom-knappar:', JSON.stringify(kop));
  await pg.close();
}
console.log(fel ? `${fel} fel` : 'inga fel');
await br.close(); srv.close();
