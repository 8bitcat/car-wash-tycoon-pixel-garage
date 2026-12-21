// Saltdagen (rapporten ns3): på en vinterdag med snö är bilarna saltiga och betalar 50 % mer, marken har snö och
// listen har en snöflinga. Klockan ställs på nästa saltdag. node tools/saltprov.mjs [språk]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
import fs from 'node:fs';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const lang = process.argv[2] || 'sv';
fs.mkdirSync('shots', { recursive: true });
let fel = 0;
const koll = (ok, s) => { console.log(ok ? 'OK ' : 'FEL', s); if (!ok) fel++; };
const sida = async (nar) => {
  const pg = await br.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true });
  pg.on('pageerror', (e) => { console.log('SIDFEL', e.message); fel++; });
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  if (nar) await pg.clock.setFixedTime(nar);
  const d = new Date(nar || Date.now()), dag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('i')) { localStorage.setItem('carwash.spar', JSON.stringify(s)); sessionStorage.setItem('i', '1'); } }, {
    v: 1, guide: { klar: true, steg: null }, mynt: 3000, tvattade: 60, dag: { n: 5, bilar: 2 }, sessioner: 5, stj: [40, 0, 0, 0, 0],
    gava: { i: 3, sista: dag }, erbj: { startSedd: true, start: 0 }, special: { dag, klar: true, modell: 12 }, uppdrag: { dag, plats: 0, lista: [], sedd: true },
    fab: { 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 1 }, skolj: { folk: ['Sigge'], m: 1 } }, o: { skylt: 1 } } } });
  await pg.goto(`http://127.0.0.1:${port}/?lang=${lang}&notch=1`);
  await pg.waitForTimeout(1500);
  return pg;
};
// hitta nästa saltdag i januari (vinter) och en dag i juni (ingen vinter)
const pg0 = await sida(null);
const { salt, juni } = await pg0.evaluate(async () => {
  const l = await import('/js/lager.js'), y = new Date().getFullYear() + 1;
  let salt = null; for (let i = 0; i < 14 && !salt; i++) { const t = new Date(y, 0, 5 + i, 12).getTime(); if (l.saltdag(t)) salt = t; }
  let juni = 0; for (let i = 0; i < 7; i++) if (l.saltdag(new Date(y, 5, 5 + i, 12).getTime())) juni++;
  let lerSalt = 0; for (let i = 0; i < 90; i++) { const t = new Date(y, 0, 1 + i, 12).getTime(); if (l.saltdag(t) && l.lerdag(t)) lerSalt++; }
  return { salt, juni: juni + lerSalt * 100 };
});
await pg0.close();
koll(salt && juni === 0, `saltdag ${new Date(salt).toDateString()}, inga saltdagar i juni och aldrig samma dag som lerdagen`);
const pg = await sida(salt);
const r = await pg.evaluate(async () => {
  const l = await import('/js/lager.js');
  while (window.__R.namn) window.__stang();
  for (let i = 0; i < 30 * 40; i++) window.__sim(1 / 30);
  const b = window.__F.bilar.find((x) => x.salt) || window.__F.ko?.find((x) => x.salt);
  const pris = l.bilPris(0), vanlig = pris / 1.5;
  return { nu: l.saltdagNu(), salt: !!b, pris, vanlig, sno: !!window.__zon('tb_sno'), sett: window.__S.sett.lerdag };
});
koll(r.nu && r.salt && r.sno, `saltdag i spelet, saltig bil ${r.salt}, snöflinga i listen ${r.sno}`);
await pg.evaluate(async () => { const f = await import('/js/fabrik.js'), k = await import('/js/karta.js'); k.visaRad(0); });
await pg.waitForTimeout(1200);
await pg.screenshot({ path: `shots/salt-gata-${lang}.png` });
await pg.evaluate(async () => { const f = await import('/js/fabrik.js'), k = await import('/js/karta.js'); k.visaRad(f.L.rader[0].y + 30); });
await pg.waitForTimeout(1200);
await pg.screenshot({ path: `shots/salt-hall-${lang}.png` });
console.log(fel ? `${fel} fel` : 'inga fel');
process.exit(fel ? 1 : 0);
