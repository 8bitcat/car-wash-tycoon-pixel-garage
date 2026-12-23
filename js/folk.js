// Car Wash Tycoon – förarna. Vid avlämningen längst fram kliver föraren ur, går längs gångvägen till vänster om
// hallarna ner till väntrummet och sätter sig (eller ställer sig när stolarna är fulla). Med kaffe- och snacksautomaten
// går kunden dit och handlar. När bilen snart är klar (det som är kvar av tvätten tar ungefär lika lång tid som
// promenaden) går föraren ut till upphämtningen vid kassan, kliver in och betalar, och bilen kör iväg. Allt räknas i kartans bildpunkter och körs i fabrikens takt (även i window.__sim).
import { stamFro } from './stam.js';
import { K, L, F } from './fabrik.js';
import { omr, hallSek } from './lager.js';
import { BILAR } from './data.js';

// väntrummet längst ner till vänster, gångvägen längs hallarna och var förarna går över banorna
export const VR = () => ({ x: 4, y: L.kassa + 2, w: 56, h: 110 });
export const GANG_X = 36;
const TOPP = () => L.h0 - 3;
export const hamtY = () => L.kassa + 32;
// i väntrummet (relativt VR): stolarnas och ståplatsernas fötter, automaterna och dörrarna
const STOL = [[14, 48], [28, 48], [42, 48], [14, 80], [28, 80], [42, 80]];
const BANK = [[17, 70], [29, 70], [41, 70]];                         // utan väntrum: en bänk på gården
const STA = [[50, 100], [8, 100], [22, 103], [36, 103]];
export const AUTOMAT = { kaffe: [11, 26], snacks: [47, 26] };       // där kunden står och handlar
export const STOLAR = () => (omr('kafe') ? STOL : BANK);

let H = {};
export const folkHandelser = (h) => { H = h; };
let nr = 0;

function platsPos(p) {
  const v = VR();
  if (p.plats.typ === 'sitt') { const s = STOLAR()[p.plats.i]; return [v.x + s[0], v.y + s[1]]; }
  if (p.plats.typ === 'sta') { const s = STA[p.plats.i]; return [v.x + s[0], v.y + s[1]]; }
  return [GANG_X, v.y - 10 - p.plats.i * 11];                       // utanför: i kö på gångvägen
}
function ledigPlats(p) {
  const tagna = (typ) => new Set(F.folk.filter((q) => q !== p && q.plats && q.plats.typ === typ && q.fas !== 'hamtar').map((q) => q.plats.i));
  const sitt = tagna('sitt'), sta = tagna('sta'), ute = tagna('ute');
  for (let i = 0; i < STOLAR().length; i++) if (!sitt.has(i)) return { typ: 'sitt', i };
  for (let i = 0; i < STA.length; i++) if (!sta.has(i)) return { typ: 'sta', i };
  let i = 0; while (ute.has(i)) i++;
  return { typ: 'ute', i };
}
// vägen från där personen står till (x, y): ur kassaområdet ner till gångvägen, längs den, in genom dörren
function vagTill(p, x, y, utDorr = false) {
  const v = VR(), pts = [], topp = TOPP();
  let cx = p.x, cy = p.y;
  if (cy < topp - 0.5) {
    const sx = cx > 100 ? 112 : 60;            // bana 2: ner längs kiosken mellan banorna, bana 1: till vänster om banan
    pts.push([sx, cy]); pts.push([sx, topp]); pts.push([GANG_X, topp]);
    cx = GANG_X; cy = topp;
  }
  const iRummet = cy >= v.y + 4 && cx < v.x + v.w;
  if (!iRummet && cy < v.y + 4 && (y >= v.y - 2 || utDorr)) {
    if (Math.abs(cx - GANG_X) > 1) pts.push([GANG_X, cy]);
    if (y < v.y + 4 && !utDorr) { pts.push([x, y]); p.vag = pts; return; }
    pts.push([GANG_X, v.y + 8]);
  }
  if (utDorr) {
    // ut genom dörren på högra väggen mot upphämtningen; bana 2 går runt bakom bilen i bana 1
    const dy = hamtY(), dx = v.x + v.w + 4;
    pts.push([v.x + v.w - 6, dy]); pts.push([dx, dy]);
    if (x > 110) { pts.push([dx, L.kassa + 66]); pts.push([x, L.kassa + 66]); }
  }
  pts.push([x, y]);
  p.vag = pts;
}
export function nyForare(b) {
  const bx = b.bana >= 0 ? K.BANA[b.bana] : K.BANA[0];
  const p = { id: ++nr, bil: b, fro: b.stam != null ? stamFro(b.stam) : b.id * 7 + b.modell, x: bx - 13, y: L.lamna + 6, vag: [], fas: 'gar', t: 0, dx: -1, dy: 0, gar: false, rast: 1 + Math.random() * 4 };
  p.plats = ledigPlats(p);
  const [x, y] = platsPos(p);
  vagTill(p, x, y);
  F.folk.push(p);
  b.forare = p;
}
export const forareFramme = (b) => !b.forare || b.forare.fas === 'framme' || !F.folk.includes(b.forare);
export function forareSlapp(b) { const p = b.forare; if (p) { F.folk.splice(F.folk.indexOf(p), 1); b.forare = null; } }

// hur många sekunder som är kvar innan bilen står vid upphämtningen: hallarna som är kvar och körningen mellan dem
function restSek(b) {
  const bana = F.banor[b.bana];
  if (!bana || b.st < 0) return 0;
  let t = 0;
  for (let i = b.st; i < bana.st.length; i++) {
    const s = bana.st[i];
    if (s.typ === 'hall') { const hel = hallSek(s.hall, BILAR[b.modell].f); t += i > b.st ? hel : b.klar ? 0 : b.fas === 'jobb' ? hel * (1 - b.arbete) : hel; }
    if (i > b.st) t += 1.4;
  }
  return t;
}
// hur länge promenaden till bilen vid upphämtningen tar
function gangSek(p, malX) {
  const q = { x: p.x, y: p.y, vag: [] };
  vagTill(q, malX, hamtY(), true);
  let d = 0, x = p.x, y = p.y;
  for (const [vx, vy] of q.vag) { d += Math.hypot(vx - x, vy - y); x = vx; y = vy; }
  return d / 36;
}
function bilSnartKlar(b, p) {
  const bana = F.banor[b.bana];
  if (!bana || b.st < 0) return false;
  if (b.st === bana.st.length - 1) return true;
  if (b.st < 2) return false;                                     // bilen har inte kommit in i första hallen än
  return restSek(b) <= gangSek(p, K.BANA[b.bana] - 13) + 1.5;
}
function ga(p, dt, fart) {
  const m = p.vag[0];
  if (!m) { p.gar = false; return true; }
  const dx = m[0] - p.x, dy = m[1] - p.y, d = Math.hypot(dx, dy), v = fart * dt;
  p.gar = true;
  if (d > 0.01) { p.dx = dx / d; p.dy = dy / d; }
  if (d <= v) { p.x = m[0]; p.y = m[1]; p.vag.shift(); if (!p.vag.length) { p.gar = false; return true; } return false; }
  p.x += dx / d * v; p.y += dy / d * v;
  return false;
}
let nyckel = '';
export function uppdateraFolk(dt) {
  const v = VR();
  // en förare vars bil inte finns längre (ny plats, franchise): bort, innan någon får en ny väg (en stol som bara finns i
  // förra platsens väntrum fick spelet att stanna vid flytten)
  for (let i = F.folk.length - 1; i >= 0; i--) if (!F.bilar.includes(F.folk[i].bil)) F.folk.splice(i, 1);
  // en hall byggd eller bana 2 öppnad: väntrummet flyttar, så alla som går får en ny väg dit de ska
  if (nyckel !== L.nyckel) {
    nyckel = L.nyckel;
    for (const p of F.folk) if (p.vag.length) { const sista = p.vag[p.vag.length - 1]; if (p.fas === 'hamtar') vagTill(p, p.malX, hamtY(), true); else if (p.fas === 'gar' || p.fas === 'tillbaka') { const [x, y] = platsPos(p); vagTill(p, x, y); } else vagTill(p, sista[0], sista[1]); }
  }
  for (const p of F.folk) {
    const b = p.bil;
    p.t += dt;
    // bilen är snart klar: gå ut till upphämtningen (fortare om bilen redan väntar)
    if (p.fas !== 'hamtar' && p.fas !== 'framme' && bilSnartKlar(b, p)) {
      p.fas = 'hamtar'; p.malX = (b.bana >= 0 ? K.BANA[b.bana] : K.BANA[0]) - 13;
      vagTill(p, p.malX, hamtY(), true);
      p.plats = null;
    }
    if (p.fas === 'hamtar') {
      const vantar = F.banor[b.bana] && b.st === F.banor[b.bana].st.length - 1 && !b.vag.length;
      if (ga(p, dt, vantar ? 62 : 36)) p.fas = 'framme';
      continue;
    }
    if (p.fas === 'framme') continue;
    if (p.fas === 'gar' || p.fas === 'tillbaka') {
      if (ga(p, dt, 30)) { p.fas = 'sitter'; p.t = 0; p.rast = 1.5 + Math.random() * 5; }
      continue;
    }
    if (p.fas === 'tillAutomat') {
      if (ga(p, dt, 30)) { p.fas = 'handlar'; p.t = 0; }
      continue;
    }
    if (p.fas === 'handlar') {
      if (p.t > 1.5) {
        p[p.automat] = true;
        H.kop?.(p.automat, v.x + AUTOMAT[p.automat][0], v.y + 12);
        p.fas = 'tillbaka'; const [x, y] = platsPos(p); vagTill(p, x, y);
      }
      continue;
    }
    if (p.fas === 'sitter') {
      // en ledig stol: de som står eller köar utanför flyttar dit
      if (p.plats.typ !== 'sitt' && p.t > 0.6) {
        const ny = ledigPlats(p);
        if (ny.typ === 'sitt' || (ny.typ === 'sta' && p.plats.typ === 'ute')) { p.plats = ny; p.fas = 'gar'; const [x, y] = platsPos(p); vagTill(p, x, y); continue; }
      }
      // automaterna: kaffe från nivå 2 och snacks från nivå 3, en gång per kund och en kund åt gången vid varje
      const n = omr('kafe');
      if (n >= 2 && p.t > p.rast && p.plats.typ !== 'ute') {
        const vill = !p.kaffe && Math.random() < 0.7 ? 'kaffe' : n >= 3 && !p.snacks && Math.random() < 0.6 ? 'snacks' : null;
        p.rast = p.t + 3 + Math.random() * 6;
        if (vill && !F.folk.some((q) => q !== p && q.automat === vill && (q.fas === 'tillAutomat' || q.fas === 'handlar'))) {
          p.automat = vill; p.fas = 'tillAutomat';
          vagTill(p, v.x + AUTOMAT[vill][0], v.y + AUTOMAT[vill][1]);
        } else if (!vill) { if (!p.kaffe) p.kaffe = 'nej'; if (n >= 3 && !p.snacks) p.snacks = 'nej'; }
      }
    }
  }
}
