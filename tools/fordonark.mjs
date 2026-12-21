// Ritar fordonen (uppifrån ner/höger och från sidan) på ett ark: node tools/fordonark.mjs 21,22,23 [ut.png]
import { chromium } from 'playwright';
import { startServer } from './serve.mjs';
const modeller = (process.argv[2] || '21,22,23,24,25,26,27,28').split(',').map(Number), ut = process.argv[3] || 'shots/fordonark.png';
const srv = await startServer(0), port = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
const pg = await br.newPage({ viewport: { width: 1200, height: 900 } });
pg.on('pageerror', (e) => console.log('FEL', e.message));
for (const u of ['stats', 'appar', 'carwash']) await pg.route(`**/${u}.8bitcat.io/**`, (r) => r.fulfill({ status: 503, body: '' }));
await pg.goto(`http://127.0.0.1:${port}/?lang=sv`);
await pg.waitForTimeout(1500);
await pg.evaluate(async (modeller) => {
  const { bilOvan, bil } = await import('/js/bilar.js');
  const c = document.createElement('canvas'); c.width = 400; c.height = 300; c.id = 'ark';
  Object.assign(c.style, { position: 'fixed', left: 0, top: 0, width: '1200px', height: '900px', imageRendering: 'pixelated', zIndex: 99, background: '#86c04a' });
  document.body.appendChild(c);
  const g = c.getContext('2d'); g.fillStyle = '#86c04a'; g.fillRect(0, 0, 400, 300);
  let x = 4, y = 4, rad = 0;
  for (const m of modeller) {
    const a = bilOvan(m, 'ner').c, b = bilOvan(m, 'hoger').c, s = bil(m, 60).c;
    const w = Math.max(a.width + b.width + 8, s.width) + 10, h = Math.max(a.height, b.height) + s.height + 8;
    if (x + w > 400) { x = 4; y += rad + 6; rad = 0; }
    g.drawImage(a, x, y); g.drawImage(b, x + a.width + 4, y); g.drawImage(s, x, y + Math.max(a.height, b.height) + 4);
    x += w; rad = Math.max(rad, h);
  }
}, modeller);
await pg.waitForTimeout(300);
await pg.screenshot({ path: ut, clip: { x: 0, y: 0, width: 1200, height: 900 } });
console.log(ut);
await br.close(); srv.close();
