// Prov: Bussdepån (rapporten np4, 1.0.1). Runtom erbjuder Bussdepån vid Busslinjen när mynten inte räcker; köpet
// (?testkop=1) ger Busslinjen nivå 2 på alla platser, en fjärde busstvättare och 50 % fortare busstvätt. Butiken visar köpet.
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const lang = process.argv[2] || 'sv';
let fel = 0;
const koll = (ok, s) => { console.log(ok ? 'OK ' : 'FEL', s); if (!ok) fel++; };
const idag = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
for (const [w, h] of [[390, 844], [430, 932]]) {
  const pg = await br.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true });
  pg.on('pageerror', (e) => { console.log('SIDFEL', e.message); fel++; });
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('i')) { localStorage.setItem('carwash.spar', JSON.stringify(s)); sessionStorage.setItem('i', '1'); } }, {
    v: 1, guide: { klar: true, steg: null }, mynt: 7000, tvattade: 60, dag: { n: 8, bilar: 0 }, sessioner: 5, stj: [40, 0, 0, 0, 0], kop: { own: {}, tx: [] },
    gava: { i: 3, sista: idag() }, erbj: { startSedd: true, start: 0 }, special: { dag: idag(), klar: true, modell: 12 }, sett: { uppdragDag: idag(), lerdag: idag() },
    plats: 0, platser: [0, 1],
    fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 1 }, tork: { folk: ['Kalle'], m: 1 } }, o: { skylt: 1, kalk: 1 } }, 1: { h: { tvatt: { folk: ['Ines'], m: 1 } }, o: {} } } });
  await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1&testkop=1`);
  await pg.waitForTimeout(1500);
  const tryck = async (id) => {
    const p = await pg.evaluate((id) => { const z = window.__zon(id); if (!z) return null; const v = window.__V, r = document.getElementById('spel').getBoundingClientRect(); return [(z.x + z.w / 2) * r.width / v.W, (z.y + z.h / 2) * r.height / v.H]; }, id);
    if (p) { await pg.mouse.click(p[0], p[1]); await pg.waitForTimeout(400); } else console.log('saknas', id);
    return !!p;
  };
  await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__visa('omraden', { markera: 'buss' }); });
  await pg.waitForTimeout(600);
  const fore = await pg.evaluate(async () => { const l = await import('/js/lager.js'); const z = window.__zon('omr_kop_buss'), v = window.__V; return { buss: l.omr('buss'), z: z ? z.y + z.h : null, max: v.H - v.bot }; });
  koll(fore.buss === 0 && fore.z && fore.z <= fore.max, `${w}: Bussdepån erbjuds vid Busslinjen (${JSON.stringify(fore)})`);
  await pg.screenshot({ path: `shots/depa-runtom-${w}-${lang}.png` });
  if (w === 390) {
    // butiken visar Bussdepån med Nytt
    await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__visa('butik', {}); });
    await pg.waitForTimeout(600);
    koll(await pg.evaluate(() => !!window.__zon('kop_bussdepa') || !!window.__zon('butik_bussdepa')), 'butiken har en knapp för Bussdepån');
    await pg.screenshot({ path: `shots/depa-butik-${lang}.png` });
    await pg.evaluate(() => { while (window.__R.namn) window.__stang(); window.__visa('omraden', { markera: 'buss' }); });
    await pg.waitForTimeout(600);
  }
  await tryck('omr_kop_buss');
  await pg.waitForTimeout(800);
  const tack = await pg.evaluate(() => window.__R.namn);
  koll(tack === 'beloning', `${w}: tack efter köpet (${tack})`);
  await pg.evaluate(() => { const d = window.__R.data; window.__stang(); d && d.sedan && d.sedan(); });
  await pg.waitForTimeout(400);
  // spola fram tills en buss tvättas, och mät tiden mot utan depån
  const efter = await pg.evaluate(async () => {
    const l = await import('/js/lager.js'), st = await import('/js/stor.js');
    const ut = { own: l.ager('bussdepa'), buss: l.omr('buss'), kost: l.omrKost('buss') };
    ut.sek = st.LIN.buss.sek(15, 2);
    window.__S.kop.own.bussdepa = 0; ut.sekUtan = st.LIN.buss.sek(15, 2); window.__S.kop.own.bussdepa = 1;
    window.__S.plats = 1; ut.bussPlats1 = l.omr('buss'); window.__S.plats = 0;
    for (let i = 0; i < 30 * 120; i++) { while (window.__R.namn) window.__stang(); window.__sim(1 / 30); if (window.__F.buss.some((b) => b.fas === 'jobb' && b.arbete > 0.2)) break; }
    ut.jobb = window.__F.buss.some((b) => b.fas === 'jobb');
    return ut;
  });
  koll(efter.own && efter.buss === 2 && efter.kost == null, `${w}: Busslinjen nivå 2 och max (${JSON.stringify(efter)})`);
  koll(efter.bussPlats1 === 2, `${w}: nivå 2 även på nästa plats`);
  koll(Math.abs(efter.sekUtan / efter.sek - 1.5) < 0.01, `${w}: 50 % fortare (${efter.sekUtan.toFixed(1)} s → ${efter.sek.toFixed(1)} s)`);
  koll(efter.jobb, `${w}: en buss tvättas`);
  await pg.evaluate(async () => { const k = await import('/js/karta.js'), f = await import('/js/fabrik.js'); k.visaRad((f.layout().lin.buss ?? f.L.stor) - 30); });
  await pg.waitForTimeout(1200);
  await pg.screenshot({ path: `shots/depa-linje-${w}-${lang}.png` });
  await pg.close();
}
// utan köpet i App Store (webben, eller appen 1.0 innan köpet är godkänt): Bussdepån syns inte, Runtom erbjuder Gyllene skum
{
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  pg.on('pageerror', (e) => { console.log('SIDFEL', e.message); fel++; });
  for (const u of ['stats', 'appar', 'carwash']) await pg.route(`**/${u}.8bitcat.io/**`, (r) => r.fulfill({ status: u === 'stats' ? 204 : 503, body: '' }));
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('i')) { localStorage.setItem('carwash.spar', JSON.stringify(s)); sessionStorage.setItem('i', '1'); } }, {
    v: 1, guide: { klar: true, steg: null }, mynt: 7000, tvattade: 60, dag: { n: 8, bilar: 0 }, sessioner: 5, kop: { own: {}, tx: [] }, gava: { i: 3, sista: idag() },
    erbj: { startSedd: true, start: 0 }, special: { dag: idag(), klar: true, modell: 12 }, sett: { uppdragDag: idag(), lerdag: idag() }, fab: { 0: { h: { tvatt: { folk: ['Majken'], m: 1 } }, o: {} } } });
  await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
  await pg.waitForTimeout(1500);
  const r = await pg.evaluate(async () => {
    while (window.__R.namn) window.__stang(); window.__visa('butik', {}); await new Promise((x) => setTimeout(x, 400));
    const butik = !!window.__zon('kop_bussdepa'), gyl = !!window.__zon('kop_gyllene');
    while (window.__R.namn) window.__stang(); window.__visa('omraden', { markera: 'buss' }); await new Promise((x) => setTimeout(x, 400));
    return { butik, gyl, runtom: !!window.__zon('omr_kop_buss') };
  });
  koll(!r.butik && r.gyl && r.runtom, `utan App Store: ingen Bussdepå i butiken, Runtom har ändå en köpknapp (${JSON.stringify(r)})`);
  await pg.screenshot({ path: `shots/depa-utan-${lang}.png` });
  await pg.close();
}
await br.close(); srv.close();
console.log(fel ? `${fel} fel` : 'inga fel');
process.exit(fel ? 1 : 0);
