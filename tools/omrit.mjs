// Omritningens före- och efterbilder (OMRITNING.md). Fast klocka och fast slump: samma ögonblick före och efter.
//   node tools/omrit.mjs fore|efter [filter-regex]   → tools/out/omritning/<scen>-<fore|efter>.png
import { chromium } from 'playwright';
import fs from 'node:fs';
import { startServer } from './serve.mjs';
const NAR = process.argv[2] || 'efter', RE = new RegExp(process.argv[3] || '.');
const UT = process.env.UT || 'tools/out/omritning'; fs.mkdirSync(UT, { recursive: true });
const LIN = ['buss', 'last', 'sparv', 'tag', 'flyg'];
const h = (m, n = 6) => Object.fromEntries([['tvatt', ['Majken', 'Bengt', 'Sigge']], ['skolj', ['Kalle', 'Ada']], ['tork', ['Nils']], ['puts', ['Greta', 'Olle']], ['vax', ['Saga']], ['inne', ['Vera', 'Otto']]].slice(0, n).map(([k, f], i) => [k, { folk: f, m: Array.isArray(m) ? m[i] : m }]));
const full = { skylt: 3, kafe: 4, rast: 1, bana: 1, kalk: 2, korv: 3, lek: 3, bat: 2, ...Object.fromEntries(LIN.map((k) => [k, 2])) };
const FAB = {
  borjan: { h: { tvatt: { folk: ['Majken'], m: 0 } }, o: {} },
  mitt: { h: h([1, 1, 0], 3), o: { skylt: 1, kafe: 1, korv: 1, lek: 1, buss: 1 } },
  full2: { h: h(2), o: { ...full, kafe: 3, korv: 2, lek: 2 } }, full3: { h: h(3), o: full },
};
const dekor = { blommor: 1, flagga: 1, fontan: 1, staty: 1, guldbil: 1 };
const DAG = { vanlig: '2027-01-06', ler: '2027-01-05', salt: '2027-01-07' };
function spar(p, fab, dag, o = {}) {
  const nu = Date.parse(DAG[dag] + 'T11:00:00'), idag = DAG[dag];
  return { v: 1, skapad: nu - 9 * 864e5, mynt: 362450, namnNr: 12, plats: p, platser: [0, 1, 2, 3, 4].slice(0, Math.max(3, p + 1)), stj: [160, 140, 96, 40, 20], fab: { [p]: FAB[fab] },
    dag: { n: fab === 'borjan' ? 2 : 9, bilar: 6 }, bok: Object.fromEntries(Array.from({ length: 31 }, (_, i) => [i, 3])), guld: { '0:0': 1, '0:1': 2, '0:2': 1 }, sidor: { 0: nu, 1: nu }, dekor: fab === 'borjan' ? {} : dekor,
    pokaler: fab === 'borjan' ? [] : [{ vecka: '2026-12-28', plats: 1 }], special: { dag: idag, klar: true, modell: 12 }, stam: { 0: { besok: 5, dag: idag }, 1: { besok: 1, dag: idag } }, borste: true,
    tvattade: 186, auto: 240, intakt: 61200, gick: 12, gava: { i: 5, sista: idag }, svit: { n: 6, sista: idag, bast: 6, forlat: '' }, borta: nu, kop: { own: o.kop || {}, tx: [] },
    erbj: { start: nu - 4e8, startSedd: true, gata: true, gyllene: true }, guide: { steg: 6, del: 0, klar: true }, dagar: [idag], sessioner: 30, nick: 'Sudsy Racer 42', ljud: { musik: 0, ljud: 0 },
    sett: { notisFragad: true, uppdragDag: idag, lerdag: idag, omr: ['kafe', 'skylt', 'korv', 'rast', 'lek', 'kalk', 'bana', 'bat', ...LIN] }, ab: 'a' };
}
// hela kartan i ett fönster som är lika högt som kartan (S = 2)
const SCEN = {};
const PL = ['landsvagen', 'centrum', 'hamnen', 'rally', 'lyx'];
PL.forEach((n, p) => { SCEN[`karta-${n}`] = { p, fab: p === 0 ? 'full3' : 'full2', hel: true, kop: p === 4 ? { lyxbox: 1 } : {} }; });
SCEN['karta-mitt'] = { p: 0, fab: 'mitt', hel: true }; SCEN['karta-borjan'] = { p: 0, fab: 'borjan', hel: true };
for (const [n, p, y] of [['tel-hamn-topp', 2, 0], ['tel-hamn-hallar', 2, 190], ['tel-lyx-kassa', 4, 880], ['tel-land-linjer', 0, 1010]]) SCEN[n] = { p, fab: 'full2', y };
SCEN['tel-borjan'] = { p: 0, fab: 'borjan', y: 0 };
SCEN['tel-lerdag'] = { p: 0, fab: 'mitt', dag: 'ler', y: 60 }; SCEN['tel-saltdag'] = { p: 1, fab: 'full2', dag: 'salt', y: 60 };
SCEN['guide-start'] = { ny: true };
const RUTOR = { hall: ['hall', { id: 'tvatt' }], bygg: ['hall', { id: 'puts' }, 'mitt'], hallar: ['hallar', {}], omraden: ['omraden', {}], platser: ['platser', {}], butik: ['butik', {}], bok0: ['bok', { sida: 0 }], bok1: ['bok', { sida: 1 }], bok3: ['bok', { sida: 3 }], bok8: ['bok', { sida: 8 }], bok10: ['bok', { sida: 10 }], bokstam: ['bok', { sida: 11 }],
  gava: ['gava', {}], uppdrag: ['uppdrag', {}], vanner: ['vanner', {}], install: ['install', {}], beloning: ['beloning', { titel: 'Välkommen tillbaka!', ikon: 'gava', text: 'De leriga bilarna har saknat dig! En välkommen-tillbaka-gåva: 500 mynt.' }] };
for (const [n, r] of Object.entries(RUTOR)) SCEN['ruta-' + n] = { p: 2, fab: r[2] || 'full2', ruta: r };
const ARK = { 'ark-bilar': [900, 1240], 'ark-ovan': [1000, 1240], 'ark-figurer': [900, 900], 'ark-ikoner': [900, 520] };
for (const n of Object.keys(ARK)) SCEN[n] = { ark: ARK[n], p: 0, fab: 'mitt' };

const srv = await startServer(0), port = srv.address().port, fel = [];
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
async function ta(namn) {
  const s = SCEN[namn], dag = s.dag || 'vanlig';
  const ctx = await br.newContext({ viewport: s.ark ? { width: s.ark[0], height: s.ark[1] } : s.hel ? { width: 448, height: 2900 } : { width: 390, height: 844 }, deviceScaleFactor: s.hel || s.ark ? 1 : 2, hasTouch: true });
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => fel.push(namn + ': ' + e.message + ' ' + (e.stack || '').split('\n')[1]));
  await pg.route('**/*.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.clock.install({ time: new Date(DAG[dag] + 'T11:00:00') });
  await pg.addInitScript((d) => { let a = 12345; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; if (d) localStorage.setItem('carwash.spar', JSON.stringify(d)); }, s.ny ? null : spar(s.p, s.fab, dag, s));
  await pg.goto(`http://127.0.0.1:${port}/?lang=sv${s.hel || s.ark ? '' : '&notch=1'}`);
  for (let i = 0; i < 200 && !(await pg.evaluate(() => !!(window.__zon && window.ARK))); i++) await new Promise((r) => setTimeout(r, 50));
  await pg.clock.runFor(300);
  const stang = () => pg.evaluate(() => { while (window.__R.namn) window.__stang(); if (window.__G) { window.__G.dagVisad = true; window.__G.meddelande = null; } });
  if (s.ark) { await pg.evaluate(ark, namn); } else if (!s.ny) {
    await stang(); await pg.evaluate(() => window.__sim(100)); await pg.clock.runFor(200); await stang();
    if (s.hel) { const H = await pg.evaluate(() => [window.__FL.H, window.__V.top, window.__V.H]); await pg.setViewportSize({ width: 448, height: (H[0] + 112) * 2 }); await pg.clock.runFor(100); }
    if (s.y) await pg.evaluate((y) => { window.__K.y = y; window.__K.mal = null; }, s.y);
    await pg.clock.runFor(1500); await stang(); await pg.clock.runFor(400); await stang();
    if (s.ruta) { await pg.evaluate(([a, b]) => window.__visa(a, b), s.ruta); await pg.clock.runFor(700); }
  } else await pg.clock.runFor(4000);
  await pg.clock.runFor(34);
  await pg.screenshot({ path: `${UT}/${namn}-${NAR}.png` });
  await ctx.close(); console.log(namn);
}
async function ark(namn) {
  const { bilOvan, bil } = await import('/js/bilar.js'), { figur, utseende, FOLK } = await import('/js/figurer.js'), G = await import('/js/grafik.js');
  const c = document.createElement('canvas'), Z = namn === 'ark-ikoner' ? 4 : namn === 'ark-figurer' ? 3 : 2; c.width = innerWidth / Z; c.height = innerHeight / Z;
  Object.assign(c.style, { position: 'fixed', left: 0, top: 0, width: '100%', height: '100%', imageRendering: 'pixelated', zIndex: 99 }); document.body.appendChild(c);
  const g = c.getContext('2d'); g.fillStyle = namn === 'ark-ikoner' ? '#e8d2b0' : '#8a9a70'; g.fillRect(0, 0, c.width, c.height);
  let x = 6, y = 6, rad = 0; const lagg = (k) => { if (x + k.width > c.width - 4) { x = 6; y += rad + 6; rad = 0; } g.drawImage(k, x, y); x += k.width + 6; rad = Math.max(rad, k.height); };
  if (namn === 'ark-bilar') for (let m = 0; m < 31; m++) { lagg(bil(m, m < 15 || (m > 20 && m < 24) ? 96 : 180).c); }
  if (namn === 'ark-bilar') for (let m = 0; m < 12; m++) lagg(bil(m, 60, 'guld').c);
  if (namn === 'ark-ovan') for (let m = 0; m < 31; m++) { lagg(bilOvan(m, 'hoger').c); if (m < 15 || (m > 20 && m < 24)) { lagg(bilOvan(m, 'ner').c); lagg(bilOvan(m, 'diag').c); } }
  if (namn === 'ark-figurer') { for (const L of [...Object.values(FOLK), { ...utseende(7, 'kund'), keps: true, troja: 0 }, { ...FOLK.kalle, hjalm: true }, ...[1, 2, 3, 4, 5, 6, 8, 9].map((i) => utseende(i * 7, 'kund')), { ...utseende(17, 'kund'), barn: true, keps: false }, { ...utseende(41, 'kund'), barn: true, keps: false }]) for (const [d, b] of [[0, 0], [0, 1], [0, 3], [1, 0], [2, 0], [2, 1], [2, 2]]) lagg(figur(L, d, b)); }
  if (namn === 'ark-ikoner') for (const n of 'mynt stjarna las bock gava uppgr personal plats bok skum borste skolj flakt vax skylt kaffe tunnel gata dela topp fler vanner install bil klocka hjarta blixt regn okand glans dammsugare hall bygg omrade lek kalk bat buss last sparv tag flyg uppdrag sno korv'.split(' ')) lagg(G.ikon(n));
}
const ko = Object.keys(SCEN).filter((n) => RE.test(n));
await Promise.all(Array.from({ length: 6 }, async () => { while (ko.length) { const n = ko.shift(); try { await ta(n); } catch (e) { fel.push(n + ': ' + e.message.split('\n')[0]); } } }));
console.log(fel.length ? 'FEL:\n' + fel.join('\n') : 'inga fel');
await br.close(); srv.close();
