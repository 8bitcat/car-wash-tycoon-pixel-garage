// Skärmbilder till App Store ur riktigt spel (aldrig startbilden, APPLE-FEL B 2.3.3), stående, med en rubrik överst (K27).
//   node tools/storebilder.mjs [en|sv|de…] [iphone69|iphone65|ipad]
//   → app/store/skarmbilder/<språk>/iphone69-N.png (1320×2868), iphone65-N.png (1242×2688), ipad-N.png (2064×2752)
//   node tools/storebilder.mjs iap  → app/store/iap/granskning.jpg (butiken med köpen, 1242×2208)
//   node tools/storebilder.mjs alla → alla 15 språk
// Bilderna (fabriken på Hamnen med fem hallar och bana 2; rapporten np3 21 dec: kassan, väntrummet med folk, linjerna och
// Kalkyleraren): 1 kassan, väntrummet och rödljusen, 2 putsen och vaxet med Kalkyleraren, 3 Busslinjen och Lastbilslinjen med
// fordon, 4 Tvätthallen med personal och maskin, 5 runt biltvätten, 6 Bilboken.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { startServer } from './serve.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
let PORT = 0;                                     // ledig port, så att flera språk kan köras samtidigt
const IAP = process.argv[2] === 'iap';
const ALLA = ['en', 'sv', 'de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms'];
const SPRAK = IAP ? ['en'] : process.argv[2] === 'alla' ? ALLA : process.argv[2] ? [process.argv[2]] : ['en', 'sv'];
const ENHET = { iphone69: { vp: [440, 956], dpr: 3 }, iphone65: { vp: [414, 896], dpr: 3 }, ipad: { vp: [1032, 1376], dpr: 2 }, iap: { vp: [414, 736], dpr: 3 } };
// rubriken överst på varje bild (K27): bild 1–6, på alla språk
const RUBRIK = {
  en: ['Build your dream car wash!', 'A cozy waiting room for customers', 'Wash buses and trucks!', 'Hire staff and buy machines', 'Expand all around', 'Collect every car!'],
  sv: ['Bygg din drömbiltvätt!', 'Ett mysigt väntrum för kunderna', 'Tvätta bussar och lastbilar!', 'Anställ folk och köp maskiner', 'Bygg ut runt omkring', 'Samla alla bilar!'],
  de: ['Bau deine Traum-Waschanlage!', 'Ein gemütliches Wartezimmer', 'Wasche Busse und LKW!', 'Personal einstellen, Maschinen kaufen', 'Bau rundherum aus', 'Sammle alle Autos!'],
  fr: ['Crée la station de tes rêves !', 'Une salle d\'attente douillette', 'Lave des bus et des camions !', 'Embauche et achète des machines', 'Agrandis tout autour', 'Collectionne les voitures !'],
  es: ['¡Crea tu autolavado ideal!', 'Una sala de espera acogedora', '¡Lava autobuses y camiones!', 'Contrata personal y compra máquinas', 'Amplía todo alrededor', '¡Colecciona todos los coches!'],
  it: ['Crea il tuo autolavaggio!', 'Una sala d\'attesa accogliente', 'Lava autobus e camion!', 'Assumi personale e compra macchine', 'Espandi tutto intorno', 'Colleziona tutte le auto!'],
  pt: ['Crie o lava-jato dos sonhos!', 'Uma sala de espera aconchegante', 'Lave ônibus e caminhões!', 'Contrate equipe e compre máquinas', 'Expanda tudo ao redor', 'Colecione todos os carros!'],
  nl: ['Bouw je droomwasstraat!', 'Een gezellige wachtkamer', 'Was bussen en vrachtwagens!', 'Neem personeel aan, koop machines', 'Breid alles eromheen uit', 'Verzamel alle auto\'s!'],
  da: ['Byg din drømmebilvask!', 'Et hyggeligt venteværelse', 'Vask busser og lastbiler!', 'Ansæt folk og køb maskiner', 'Byg ud hele vejen rundt', 'Saml alle biler!'],
  nb: ['Bygg din drømmebilvask!', 'Et koselig venterom', 'Vask busser og lastebiler!', 'Ansett folk og kjøp maskiner', 'Bygg ut rundt omkring', 'Samle alle bilene!'],
  fi: ['Rakenna unelmiesi autopesula!', 'Kodikas odotushuone', 'Pese busseja ja rekkoja!', 'Palkkaa väkeä ja osta koneita', 'Laajenna joka suuntaan', 'Kerää kaikki autot!'],
  pl: ['Zbuduj wymarzoną myjnię!', 'Przytulna poczekalnia', 'Myj autobusy i ciężarówki!', 'Zatrudniaj i kupuj maszyny', 'Rozbuduj wszystko dookoła', 'Zbierz wszystkie auta!'],
  tr: ['Hayalindeki oto yıkamayı kur!', 'Rahat bir bekleme salonu', 'Otobüs ve kamyon yıka!', 'Personel al, makine kur', 'Çevreyi genişlet', 'Bütün arabaları topla!'],
  id: ['Bangun cuci mobil impianmu!', 'Ruang tunggu yang nyaman', 'Cuci bus dan truk!', 'Rekrut staf dan beli mesin', 'Perluas sekelilingnya', 'Kumpulkan semua mobil!'],
  ms: ['Bina cucian kereta idaman!', 'Bilik menunggu yang selesa', 'Cuci bas dan lori!', 'Ambil pekerja, beli mesin', 'Kembangkan sekeliling', 'Kumpul semua kereta!'],
};
const TOPP = { iphone69: 130, iphone65: 122, ipad: 150 };    // rubrikens höjd i punkter; spelet ritas i resten av höjden
const ENHETER = IAP ? ['iap'] : process.argv[3] ? [process.argv[3]] : ['iphone69', 'ipad'];      // 6,5" behövs inte när 6,9" finns

// en spelare som kommit en bit: Hamnen med fem hallar, personal, maskiner, alla områden och bana 2, halva Bilboken
// en vanlig dag utan regn eller snö i spelet, så att bilderna får solljus
const NU = Date.parse('2027-01-06T11:00:00');
function spar(p = 2) {
  const nu = NU, d = new Date(NU), idag = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  // linjernas och båtarnas fordon finns redan i Bilboken, så att «Nytt i Bilboken» inte täcker bilderna
  const bok = { 0: 14, 1: 11, 2: 9, 3: 8, 4: 6, 5: 5, 6: 4, 7: 2, 8: 3, 12: 1, ...Object.fromEntries(Array.from({ length: 16 }, (_, i) => [15 + i, 2])) };
  const hamnen = { h: { tvatt: { folk: ['Majken', 'Bengt', 'Sigge'], m: 2 }, skolj: { folk: ['Kalle', 'Ada'], m: 2 }, tork: { folk: ['Nils'], m: 1 },
    puts: { folk: ['Greta', 'Olle'], m: 0 }, vax: { folk: ['Saga'], m: 0 }, inne: { folk: ['Vera', 'Otto'], m: 1 } }, o: { skylt: 3, kafe: 3, rast: 1, bana: 1, kalk: 2, korv: 1, lek: 1, buss: 2, last: 1 } };
  return {
    v: 1, skapad: nu - 9 * 864e5, mynt: 362450, namnNr: 12,
    plats: p, platser: [0, 1, 2, 3].filter((i) => i <= Math.max(p, 2)), stj: [160, 140, 96, 40, 0],
    fab: { [p]: hamnen, 0: { h: { tvatt: { folk: ['Majken', 'Bengt'], m: 3 }, skolj: { folk: ['Sigge'], m: 2 }, tork: { folk: ['Kalle'], m: 2 } }, o: { skylt: 2 } } },
    dag: { n: 9, bilar: 11 }, bok, sidor: { 0: nu - 3e8 }, borste: true,
    special: { dag: idag, klar: true, modell: 12 },
    tvattade: 186, auto: 240, intakt: 61200, gick: 12, vecka: { v: '', n: 0 },
    gava: { i: 5, sista: idag }, svit: { n: 6, sista: idag, bast: 6, forlat: '' }, borta: nu,
    kop: { own: {}, tx: [] }, erbj: { start: nu - 4e8, startSedd: true, gata: true, gyllene: true },
    guide: { steg: 6, del: 0, klar: true }, dagar: [idag], sessioner: 30, nick: 'Sudsy Racer 42',
    ljud: { musik: 0, ljud: 0 }, sett: { notisFragad: true, uppdragDag: idag, lerdag: idag, omr: ['kafe', 'skylt', 'korv', 'rast', 'lek', 'kalk', 'bana', 'buss', 'last', 'sparv', 'tag', 'flyg', 'bat'] }, ab: 'a',
  };
}

const fel = [];
const srv = await startServer(PORT); PORT = srv.address().port;
const br = await chromium.launch({ args: ['--use-angle=d3d11'] });
for (const lang of SPRAK) for (const enh of ENHETER) {
  const E = ENHET[enh];
  const pg = await br.newPage({ viewport: { width: E.vp[0], height: E.vp[1] - (TOPP[enh] || 0) }, deviceScaleFactor: E.dpr });
  pg.on('pageerror', (e) => fel.push(`${lang} ${enh}: ${e.message}`));
  await pg.route('**/stats.8bitcat.io/**', (r) => r.fulfill({ status: 204, body: '' }));
  await pg.route('**/appar.8bitcat.io/**', (r) => r.fulfill({ status: 503, body: '' }));
  await pg.route('**/carwash.8bitcat.io/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"kod":"482915","vanner":[]}' }));
  await pg.clock.install({ time: new Date(NU) });
  const plats = process.env.PLATS ? +process.env.PLATS : 2;
  await pg.addInitScript((s) => { if (!sessionStorage.getItem('lagd')) { localStorage.setItem('carwash.spar', JSON.stringify(s)); sessionStorage.setItem('lagd', '1'); } }, spar(plats));
  await pg.goto(`http://127.0.0.1:${PORT}/?lang=${lang}${IAP ? '&notch=1' : ''}${IAP ? '&testkop=1' : ''}`);
  await pg.waitForFunction(() => !!window.__G && !!window.__zon, null, { timeout: 20000 });
  const ev = (f, a) => pg.evaluate(f, a);
  const stang = () => ev(() => { while (window.__R.namn) window.__stang(); });
  // dagens mål räknas inte under bilderna (annars öppnas «Dag 9 klar» mitt i en bild)
  await pg.waitForTimeout(600); await stang(); await ev(() => { window.__G.dagVisad = true; });
  const mapp = IAP ? path.join(ROOT, 'app', 'store', 'iap') : path.join(ROOT, 'app', 'store', 'skarmbilder', lang);
  fs.mkdirSync(mapp, { recursive: true });
  if (IAP) {
    // granskningsbilden visar butiken med det nya köpet (Bussdepån, 1.0.1) markerat
    await ev(() => window.__visa('butik', { markera: 'bussdepa' }));
    await pg.waitForTimeout(700); await pg.screenshot({ path: path.join(mapp, 'granskning.jpg'), type: 'jpeg', quality: 92 });
    console.log('✓ app/store/iap/granskning.jpg'); await pg.close(); continue;
  }
  let n = 0;
  const bild = async (vanta, nr) => { await pg.waitForTimeout(vanta); 
    const skott = (await pg.screenshot()).toString('base64');
    const ut = await pg.evaluate(async ([skott, rubrik, topp, W, H]) => {
      const F = await import('./js/font.js'), S = window.__V.S, im = new Image(); im.src = 'data:image/png;base64,' + skott; await im.decode();
      const k = document.createElement('canvas'); k.width = W; k.height = H; const c = k.getContext('2d'); c.imageSmoothingEnabled = false;
      // träplankor i spelets bildpunkt, som listen under
      const R = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x * S, y * S, w * S, h * S); }, bw = Math.ceil(W / S), bh = Math.ceil(topp / S);
      R(0, 0, bw, bh, '#7c4a2a');
      for (let y = bh - 8, n = 0; y > -8; y -= 8, n++) { R(0, y, bw, 1, '#a46a3a'); R(0, y + 7, bw, 1, '#56321e'); for (let x = 9 + (n * 37) % 29; x < bw; x += 41) R(x, y + 3, 9, 1, '#6e4024'); }
      c.drawImage(im, 0, topp);
      // rubriken i spelets typsnitt, dubbla bildpunkter, på en eller två rader
      const Z = S * 2, maxW = Math.floor(W / Z) - 8; let rader = F.wrap(rubrik, maxW);
      // jämna rader: det sista ordet står aldrig ensamt om det går att dela bättre
      if (rader.length === 2) { const ord = rubrik.split(' '); let bast = 1e9; for (let i = 1; i < ord.length; i++) { const a = ord.slice(0, i).join(' '), b = ord.slice(i).join(' '), m = Math.max(F.textW(a), F.textW(b)); if (m <= maxW && m < bast && !/^[!?]/.test(b)) { bast = m; rader = [a, b]; } } }
      if (rader.length > 2) throw new Error('rubriken får inte plats: ' + rubrik);
      const t = document.createElement('canvas'); t.width = Math.ceil(W / Z); t.height = Math.ceil(topp / Z); const tg = t.getContext('2d');
      const y0 = Math.round((t.height - rader.length * 12 + 3) / 2);
      rader.forEach((r, i) => { for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [1, 1], [0, 2]]) F.text(tg, r, t.width / 2 + dx, y0 + i * 12 + dy, { align: 'c', color: '#2a1c1e' }); });
      rader.forEach((r, i) => F.text(tg, r, t.width / 2, y0 + i * 12, { align: 'c', color: i ? '#ffffff' : '#f6d050' }));
      c.drawImage(t, 0, 0, t.width * Z, t.height * Z);
      return k.toDataURL('image/png').split(',')[1];
    }, [skott, RUBRIK[lang][nr - 1], TOPP[enh] * E.dpr, E.vp[0] * E.dpr, E.vp[1] * E.dpr]);
    fs.writeFileSync(path.join(mapp, `${enh}-${nr}.png`), Buffer.from(ut, 'base64')); n++; };
  const kamera = (rad) => ev((rad) => { const r = window.__FL.rader[rad]; window.__K.mal = Math.max(0, r ? r.y - 30 : 0); }, rad);
  // fabriken får gå en stund så att kön, hallarna och bilarna fylls
  await ev(() => window.__sim(70)); await stang();
  // 1. fabriken: rödljusen och hallarna uppifrån med bilar i båda banorna (rapporten p6: första bilden visar fabriken)
  await ev(() => { const y = Math.max(0, window.__FL.rader[0].y - 34); window.__K.mal = y; window.__K.y = y; }); await bild(1500, 1); await stang();
  // 2. vaxet med Kalkylerarens lapp, kassan längst bak och väntrummet där förarna sitter (rapporten np3)
  await ev(() => window.__sim(6)); await stang();
  await ev(() => { window.__K.mal = Math.max(0, window.__FL.kassa - 200); }); await bild(1800, 2); await stang();
  // 4. Tvätthallen med personal och maskin
  await ev(() => { window.__K.mal = 0; }); await pg.waitForTimeout(800);
  await ev(() => window.__visa('hall', { id: 'tvatt' })); await bild(700, 4); await stang();
  // linjerna under utfarten: Busslinjen och Lastbilslinjen med fordon som tvättas (bild 3; Tvätthallen ovan blir bild 4)
  await ev(() => { const y = Math.max(0, (window.__FL.lin.buss ?? window.__FL.stor) - 40); window.__K.mal = y; window.__K.y = y; });
  await ev(() => { for (let i = 0; i < 30 * 40; i++) { while (window.__R.namn) window.__stang(); window.__sim(1 / 30); if (window.__F.buss.some((b) => b.fas === 'jobb' && b.arbete > 0.25) && window.__F.last.some((b) => b.fas === 'jobb')) break; } });
  await stang(); await bild(1500, 3); await stang();
  // 5. runt biltvätten
  await ev(() => window.__visa('omraden', {})); await bild(700, 5); await stang();
  // 6. Bilboken
  await ev(() => window.__visa('bok', { sida: 0 })); await bild(700, 6); await stang();
  console.log(`✓ ${lang} ${enh}: ${n} bilder`);
  await pg.close();
}
if (fel.length) { console.log('FEL:\n' + [...new Set(fel)].join('\n')); process.exitCode = 1; }
process.exit(process.exitCode || 0);
