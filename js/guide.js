// Car Wash Tycoon – guiden (grundregel 1c): spelaren gör för att komma framåt. Pekar ett steg på en knapp går guiden
// vidare först när spelaren trycker på just den; resten av skärmen är nedtonad och knappen lyser. Tvättstegen går
// vidare när spelaren har gjort dem (skum, skrubba, resten av bilen). Steget som bara förklarar dagens mål har «Nästa».
// Guiden kan hoppas över och startas om från menyn (Så spelar man). Sex steg.
import { g, V, PAL, rect, panel, stycke, knapp, nyaZonerMed, baraZon, wrap, LINE } from './skarm.js';
import { S, spara } from './lager.js';
import { T } from './sprak.js';

// delar: [{ var: 'butik' | 'oppna' | rutans namn, zon: id-prefix som ska tryckas, till: händelse i stället för trycket }]
const STEG = [
  { id: 'skum', delar: [{ var: 'spel', zon: ['bay'], till: 'skum' }], text: ['Your first customer wants a Wash + Wax! Drag your finger over the car to spray foam.', 'Din första kund vill ha Tvätt + Vax! Dra fingret över bilen för att spruta skum.'] },
  { id: 'borste', delar: [{ var: 'spel', zon: ['bay'], till: 'borste' }], text: ['Now scrub off the mud. Drag back and forth until it is gone.', 'Skrubba nu bort leran. Dra fram och tillbaka tills den är borta.'] },
  { id: 'resten', delar: [{ var: 'spel', zon: ['bay'], till: 'bil_klar' }], text: ['Rinse, dry and wax. The tool changes by itself, just keep dragging!', 'Skölj, torka och vaxa. Verktyget byts av sig självt, fortsätt bara att dra!'] },
  { id: 'uppgr', delar: [{ var: 'spel', zon: ['nav_uppgr'] }, { var: 'uppgr', zon: ['utr_skum'] }], text: ['Coins buy better equipment. Tap Equipment and buy a Foam cannon.', 'För mynten köper du bättre utrustning. Tryck på Utrustning och köp en Skumkanon.'] },
  { id: 'gata', delar: [{ var: 'spel', zon: ['gata_ny'] }, { var: 'personal', zon: ['ny_gata'] }, { var: 'personal', zon: ['anst_majken'] }], text: ['Open lane 2 and hire Majken. She washes cars on her own, even while you are away!', 'Öppna gata 2 och anställ Majken. Hon tvättar bilar själv, även när du är borta!'] },
  { id: 'mal', delar: [{ var: 'spel', zon: ['dag_mal'], nasta: true }], text: ['Reach today\'s goal to finish the day. Stars from happy customers open the next place: Town Square!', 'Nå dagens mål för att klara dagen. Stjärnor från nöjda kunder öppnar nästa plats: Centrum!'] },
];

let H = {};
export const guideHandlingar = (h) => { H = h; };
export const guideAktiv = () => !S.guide.klar && S.guide.steg < STEG.length;
const nu = () => STEG[S.guide.steg];
const del = () => nu().delar[Math.min(S.guide.del | 0, nu().delar.length - 1)];
export const guideSteg = () => (guideAktiv() ? nu().id : null);
export const guideDel = () => (guideAktiv() ? S.guide.del | 0 : 0);

function nasta() {
  const s = nu();
  if ((S.guide.del | 0) < s.delar.length - 1) { S.guide.del = (S.guide.del | 0) + 1; spara(); return; }
  S.guide.steg++; S.guide.del = 0;
  if (S.guide.steg >= STEG.length) { S.guide.klar = true; H.st8?.('guide_klar'); H.klar?.(); }
  else H.st8?.('guide_' + nu().id);
  spara();
}
export function hoppaOver() { S.guide.klar = true; spara(); H.st8?.('guide_hoppad'); H.hoppad?.(); }
export function startaOm(steg = 0) { S.guide = { steg, del: 0, klar: false }; spara(); }

// spelaren tryckte på en yta (main.js anropar för varje träff)
export function guideTryck(id) {
  if (!guideAktiv()) return;
  const d = del();
  if (d.zon && !d.till && d.zon.some((p) => id.startsWith(p))) nasta();
  else if (id === 'guide_nasta') nasta();
}
// händelser från spelet
export function guideHandelse(h) {
  if (!guideAktiv()) return;
  if (del().till === h) nasta();
}

// ritas sist i varje bildruta. ctx = { var: 'butik'|'oppna'|'duell', ruta: namn eller null }
export function ritaGuide(ctx, t) {
  if (!guideAktiv()) return;
  const st = nu();
  const plats = ctx.ruta || ctx.var;
  // har spelaren stängt en ruta mitt i steget: backa till delen som hör till platsen
  if (del().var !== plats) { const i = st.delar.findIndex((d) => d.var === plats); if (i >= 0 && i < (S.guide.del | 0)) S.guide.del = i; }
  const s = { ...del(), topp: st.topp, text: st.text };
  if (s.var !== plats) return;
  const lista = s.zon ? s.zon.flatMap((p) => nyaZonerMed(p)) : [];
  const z = lista.length ? lista.reduce((a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; }) : null;
  if (s.zon && !z) return;      // knappen syns inte just nu (t.ex. mellan två faser)
  const text = T(s.text);

  // nedtonat runt den utpekade knappen
  const p = 3, x0 = Math.round(z.x - p), y0 = Math.round(z.y - p), x1 = Math.round(z.x + z.w + p), y1 = Math.round(z.y + z.h + p);
  g.globalAlpha = 0.6;
  rect(0, 0, V.W, y0, PAL.plo4); rect(0, y1, V.W, V.H - y1, PAL.plo4); rect(0, y0, x0, y1 - y0, PAL.plo4); rect(x1, y0, V.W - x1, y1 - y0, PAL.plo4);
  g.globalAlpha = 1;
  const lys = Math.floor(t * 4) % 2 ? PAL.gul0 : PAL.gul2;
  rect(x0 - 1, y0 - 1, x1 - x0 + 2, 1, lys); rect(x0 - 1, y1, x1 - x0 + 2, 1, lys); rect(x0 - 1, y0, 1, y1 - y0, lys); rect(x1, y0, 1, y1 - y0, lys);

  // textrutan: ovanför knappen om den sitter långt ner, annars nedanför
  const bw = Math.min(V.W - 16, 224), rader = wrap(text, bw - 20).length, bh = rader * LINE + 26;
  let by = s.topp ? V.top + 4 : z.y + z.h / 2 > V.H / 2 ? Math.round(z.y - bh - 12) : Math.round(z.y + z.h + 12);
  by = Math.max(V.top + 4, Math.min(V.H - V.bot - bh - 4, by));
  // täcker rutan knappen? Lägg den på andra sidan.
  if (!s.topp && by < y1 && by + bh > y0) by = y0 > V.H / 2 ? Math.max(V.top + 4, y0 - bh - 8) : Math.min(V.H - V.bot - bh - 4, y1 + 8);
  const bx = Math.round((V.W - bw) / 2);
  panel(bx, by, bw, bh, 'papp');
  stycke(text, bx + 10, by + 9, bw - 20, { color: PAL.ink });
  // pil mot knappen
  const ax = Math.round(Math.max(bx + 12, Math.min(bx + bw - 12, z.x + z.w / 2))), studs = Math.floor(t * 3) % 2;
  if (by < z.y) for (let i = 0; i < 4; i++) rect(ax - 3 + i, by + bh + 1 + i + studs, 7 - i * 2, 1, PAL.gul1);
  else for (let i = 0; i < 4; i++) rect(ax - 3 + i, by - 2 - i - studs, 7 - i * 2, 1, PAL.gul1);

  if (s.till) baraZon([], null); else baraZon(lista, null);
  if (s.nasta) knapp('guide_nasta', bx + 6, by + bh - 6, 60, 14, T(['Next', 'Nästa']), () => {}, { farg: 'gron', nyp: 6 });
  knapp('guide_hoppa', bx + bw - 66, by + bh - 6, 60, 14, T(['Skip guide', 'Hoppa över']), () => hoppaOver(), { farg: 'papp', nyp: 6 });
}
