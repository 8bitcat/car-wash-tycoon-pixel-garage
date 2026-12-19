// Car Wash Tycoon – gemensam ritkod: skissen (material per pixel, skuggning efter siluetten och sel-out-kontur) och
// ikonerna 12×12. Allt ritas i kod med window.ARK (kit.js), en bildpunkt överallt (Drömgården-stilen, pixelstil.md).
const A = () => window.ARK;
const H = (s) => (typeof s === 'number' ? s : parseInt(String(s).slice(1), 16));
const R = (a) => a.map(H);
const cache = new Map();
export const minns = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };

// ---------- skissen: material per pixel, skuggning efter siluetten, sedan sel-out ----------
// M(ramp, {flat, z}) ger ett material. Ramp = [ljus, bas, skugga, mörk]. Platta material (ögon, mönster) får ramp[0].
// Ljust på siluettens över- och vänsterkant, skugga på under- och högerkant, och skugga där en del som ligger
// framför (högre z) möter en del bakom – så att huvud och ben lossnar från kroppen.
export function Skiss(w, h) {
  const mat = new Int16Array(w * h), mats = [null];
  const S = {
    w, h,
    M(ramp, o = {}) { mats.push({ r: R(ramp), flat: !!o.flat, z: o.z ?? mats.length }); return mats.length - 1; },
    z: (m) => mats[m].z,
    px(x, y, m) { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= w || y >= h) return; mat[y * w + x] = m; },
    get(x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 0 : mat[y * w + x]; },
    rect(x, y, rw, rh, m) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) S.px(x + i, y + j, m); },
    ell(cx, cy, rx, ry, m) {
      for (let y = Math.floor(cy - ry - 1); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
        if (dx * dx + dy * dy <= 1.0) S.px(x, y, m);
      }
    },
    line(x0, y0, x1, y1, m, th = 1) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1, o = Math.floor((th - 1) / 2);
      for (let i = 0; i <= n; i++) S.rect(Math.round(x0 + (x1 - x0) * i / n) - o, Math.round(y0 + (y1 - y0) * i / n) - o, th, th, m);
    },
    poly(pts, m) {
      let y0 = Infinity, y1 = -Infinity;
      for (const p of pts) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++) {
        const yc = y + 0.5, xs = [];
        for (let i = 0; i < pts.length; i++) {
          const a = pts[i], b = pts[(i + 1) % pts.length];
          if ((a[1] <= yc && b[1] > yc) || (b[1] <= yc && a[1] > yc)) xs.push(a[0] + (yc - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
        }
        xs.sort((p, q) => p - q);
        for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) S.px(x, y, m);
      }
    },
    // en tjock linje som smalnar av: pts = [[x, y, radie], …]
    taper(pts, m) {
      for (let i = 0; i + 1 < pts.length; i++) {
        const [ax, ay, ar] = pts[i], [bx, by, br] = pts[i + 1], n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) * 2));
        for (let k = 0; k <= n; k++) { const t = k / n, r = ar + (br - ar) * t; S.ell(ax + (bx - ax) * t, ay + (by - ay) * t, Math.max(0.6, r), Math.max(0.6, r), m); }
      }
    },
    render(kontur = true) {
      const P = A().Pix(w, h), fast = (x, y) => S.get(x, y) !== 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const m = mat[y * w + x];
        if (!m) continue;
        const M = mats[m];
        if (M.flat) { P.px(x, y, M.r[0]); continue; }
        const up = fast(x, y - 1), lf = fast(x - 1, y), dn = fast(x, y + 1), rt = fast(x + 1, y);
        let t = 1;
        if (!dn || !rt) t = 2;
        if (!dn && !rt && M.r.length > 3) t = 3;
        if (!up || (!lf && dn)) t = 0;
        if (t === 1) {
          for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
            const n = S.get(x + dx, y + dy);
            if (n && n !== m && !mats[n].flat && mats[n].z > M.z) { t = 2; break; }
          }
        }
        P.px(x, y, M.r[Math.min(t, M.r.length - 1)]);
      }
      if (kontur) P.kontur();
      return P;
    },
  };
  return S;
}

// ---------- ikoner 12×12 ----------
function stjarna(P, x, y, f1, f2) {   // 8×8 stjärna
  const rader = ['...##...', '...##...', '########', '.######.', '..####..', '.##..##.', '##....##', '#......#'];
  rader.forEach((r, j) => { for (let i = 0; i < 8; i++) if (r[i] === '#') P.px(x + i, y + j, H(j < 3 ? f1 : f2)); });
}
const IK = {
  stjarna(P) { stjarna(P, 2, 2, '#fff0a0', '#f6d050'); P.px(4, 4, H('#fff8ec')); },
  skum(P) { P.ellips(4, 7, 2.6, 2.6, H('#f0e4cc')); P.ellips(8, 5, 2.4, 2.4, H('#fff8ec')); P.ellips(8, 9, 1.6, 1.6, H('#d8c8ac')); P.px(7, 4, H('#ffffff')); P.px(3, 6, H('#ffffff')); P.ellips(3, 3, 1, 1, H('#b8e4f4')); },
  borste(P) { P.rect(5, 1, 2, 5, H('#a46a3a')); P.px(5, 1, H('#e8b878')); P.rect(2, 6, 8, 2, H('#e8604c')); P.rect(2, 6, 8, 1, H('#ff9a84')); for (let i = 0; i < 4; i++) P.rect(2 + i * 2, 8, 1, 3, H('#f6d050')); },
  skolj(P) { P.rect(1, 3, 5, 3, H('#5a90dc')); P.rect(1, 3, 5, 1, H('#9cc8f4')); P.rect(2, 6, 2, 4, H('#3d6cb8')); for (const [x, y] of [[7, 3], [9, 2], [8, 5], [10, 4], [9, 7], [11, 6]]) P.px(x, y, H('#6cc4e4')); P.px(7, 4, H('#b8e4f4')); },
  flakt(P) { P.ellips(6, 6, 4.5, 4.5, H('#8a8278')); P.ellips(6, 6, 3.5, 3.5, H('#d8d0c0')); P.rect(5, 2, 2, 8, H('#b0a898')); P.rect(2, 5, 8, 2, H('#b0a898')); P.ellips(6, 6, 1, 1, H('#443e3c')); },
  vax(P) { P.ellips(6, 7, 4, 3, H('#f6d050')); P.ellips(6, 6, 4, 2.5, H('#fff0a0')); P.rect(5, 2, 2, 3, H('#c8503e')); P.px(10, 2, H('#fff8ec')); P.px(9, 1, H('#fff8ec')); P.px(11, 1, H('#fff8ec')); P.px(10, 0, H('#fff8ec')); },
  skylt(P) { P.rect(5, 7, 2, 4, H('#7c4a2a')); P.rect(1, 2, 10, 6, H('#e8604c')); P.rect(1, 2, 10, 1, H('#ff9a84')); P.rect(3, 4, 6, 2, H('#fff8ec')); },
  kaffe(P) { P.rect(3, 4, 6, 6, H('#fff8ec')); P.rect(3, 4, 6, 1, H('#d8c8ac')); P.rect(4, 5, 4, 2, H('#7c4a2a')); P.rect(9, 5, 2, 3, H('#fff8ec')); P.px(4, 2, H('#d8d0c0')); P.px(6, 1, H('#d8d0c0')); P.px(6, 2, H('#d8d0c0')); },
  tunnel(P) { P.rect(1, 3, 10, 8, H('#5a90dc')); P.rect(1, 3, 10, 1, H('#9cc8f4')); P.rect(3, 5, 6, 6, H('#284a88')); P.rect(4, 6, 1, 5, H('#e8604c')); P.rect(7, 6, 1, 5, H('#f6d050')); },
  gata(P) { P.rect(1, 4, 10, 7, H('#c98e52')); P.rect(0, 2, 12, 3, H('#e8604c')); for (let i = 0; i < 12; i += 4) P.rect(i, 2, 2, 3, H('#fff8ec')); P.rect(3, 6, 6, 5, H('#443e3c')); },
  personal(P) { P.ellips(6, 4, 2.5, 2.5, H('#f4c098')); P.rect(3, 1, 6, 2, H('#e8604c')); P.rect(8, 2, 3, 1, H('#c23e3a')); P.rect(3, 7, 6, 4, H('#5a90dc')); P.rect(4, 7, 1, 4, H('#3d6cb8')); P.rect(7, 7, 1, 4, H('#3d6cb8')); },
  plats(P) { P.ellips(6, 4.5, 3.5, 3.5, H('#e8604c')); P.ellips(6, 4.5, 1.4, 1.4, H('#fff8ec')); for (let y = 7; y < 11; y++) P.rect(6 - (10 - y) / 2, y, (10 - y) + 1, 1, H('#c23e3a')); },
  bok(P) { P.rect(2, 2, 8, 9, H('#3d6cb8')); P.rect(3, 2, 6, 8, H('#5a90dc')); P.rect(3, 2, 6, 1, H('#9cc8f4')); P.rect(4, 5, 4, 2, H('#f6d050')); P.px(4, 7, H('#2a1c1e')); P.px(7, 7, H('#2a1c1e')); P.rect(2, 10, 8, 1, H('#fff8ec')); },
  uppgr(P) { P.rect(5, 4, 2, 7, H('#67a63e')); for (let i = 0; i < 4; i++) P.rect(2 + i, 5 - i, 8 - i * 2, 1, H('#86c04a')); P.px(6, 1, H('#a8d65a')); },
  bil(P) { P.rect(1, 5, 10, 4, H('#e8604c')); P.rect(3, 2, 5, 3, H('#e8604c')); P.rect(4, 3, 3, 2, H('#b8e4f4')); P.rect(1, 5, 10, 1, H('#ff9a84')); P.ellips(3, 9, 1.5, 1.5, H('#443e3c')); P.ellips(9, 9, 1.5, 1.5, H('#443e3c')); },
  klocka(P) { P.ellips(6, 6, 4.5, 4.5, H('#fff8ec')); P.ellips(6, 6, 4.5, 4.5, -1); P.ellips(6, 6, 4.5, 4.5, H('#d8c8ac')); P.ellips(6, 6, 3.6, 3.6, H('#fff8ec')); P.rect(6, 3, 1, 4, H('#2a1c1e')); P.rect(6, 6, 3, 1, H('#2a1c1e')); },
  kassa2(P) { P.rect(1, 4, 10, 7, H('#a46a3a')); P.rect(1, 4, 10, 1, H('#c98e52')); P.ellips(6, 7, 2.5, 2.5, H('#f6d050')); P.px(5, 6, H('#fff0a0')); },
  mynt(P) { P.ellips(6, 6, 4.5, 4.5, H('#a87020')); P.ellips(6, 6, 3.5, 3.5, H('#f6d050')); P.rect(6, 4, 1, 5, H('#d8a030')); P.px(4, 3, H('#fff0a0')); P.px(3, 4, H('#fff0a0')); },
  rykte(P) { stjarna(P, 2, 2, '#fff0a0', '#d8a030'); P.px(5, 5, H('#fff8ec')); },
  album(P) { P.rect(2, 2, 8, 9, H('#7c4a2a')); P.rect(3, 2, 6, 8, H('#c8503e')); P.rect(3, 2, 6, 1, H('#e8705a')); P.rect(5, 4, 3, 3, H('#f2b33d')); P.px(5, 4, H('#fff0a0')); P.rect(2, 10, 8, 1, H('#f6e6cf')); },
  lager(P) { P.rect(2, 4, 8, 6, H('#c8a062')); P.rect(2, 4, 8, 1, H('#e2c27e')); P.rect(2, 2, 8, 2, H('#f2dca0')); P.rect(5, 2, 2, 8, H('#a07c48')); },
  oppna(P) { P.rect(3, 2, 6, 9, H('#d9643a')); P.rect(3, 2, 2, 9, H('#f2934a')); P.rect(3, 2, 6, 1, H('#ffd08a')); P.rect(4, 5, 4, 3, H('#f6e6cf')); P.px(5, 6, H('#f2b33d')); },
  duell(P) { P.rect(2, 3, 5, 7, H('#f6e6cf')); P.rect(3, 4, 3, 3, H('#d9643a')); P.rect(5, 2, 5, 7, H('#c8d4e8')); P.rect(6, 3, 3, 3, H('#3e92c8')); P.rect(5, 2, 5, 1, H('#fff8ec')); },
  butik(P) { P.rect(2, 4, 8, 7, H('#d9643a')); P.rect(2, 4, 8, 1, H('#f2934a')); P.rect(4, 1, 1, 3, H('#7a4f6a')); P.rect(7, 1, 1, 3, H('#7a4f6a')); P.rect(4, 1, 4, 1, H('#7a4f6a')); P.px(5, 7, H('#f2b33d')); P.px(6, 7, H('#f2b33d')); },
  install(P) { P.ellips(6, 6, 4, 4, H('#8a8278')); for (const [a, b] of [[6, 1], [6, 10], [1, 6], [10, 6], [2, 2], [9, 2], [2, 9], [9, 9]]) P.px(a, b, H('#8a8278')); P.ellips(6, 6, 3, 3, H('#b0a898')); P.ellips(6, 6, 1.2, 1.2, H('#443e3c')); P.px(4, 4, H('#d8d0c0')); },
  gava(P) { P.rect(2, 5, 8, 6, H('#c23e3a')); P.rect(2, 4, 8, 2, H('#e8604c')); P.rect(5, 4, 2, 7, H('#f6d050')); P.px(4, 2, H('#f6d050')); P.px(3, 3, H('#f6d050')); P.px(7, 2, H('#f6d050')); P.px(8, 3, H('#f6d050')); },
  vanner(P) { P.ellips(4, 4, 2, 2, H('#f4c098')); P.rect(2, 7, 5, 4, H('#5a90dc')); P.ellips(8, 5, 2, 2, H('#d8986e')); P.rect(6, 8, 5, 3, H('#6aa646')); },
  fler(P) { for (const [x, y, f] of [[2, 2, '#e8604c'], [7, 2, '#5a90dc'], [2, 7, '#67a63e'], [7, 7, '#f6d050']]) { P.rect(x, y, 3, 3, H(f)); P.px(x, y, H('#fff8ec')); } },
  las(P) { P.rect(4, 2, 4, 1, H('#8a8278')); P.rect(3, 3, 1, 3, H('#8a8278')); P.rect(8, 3, 1, 3, H('#8a8278')); P.rect(2, 5, 8, 6, H('#d8a030')); P.rect(2, 5, 8, 1, H('#f6d050')); P.rect(5, 7, 2, 2, H('#6e4a18')); },
  bock(P) { P.linje(2, 6, 4, 8, H('#67a63e')); P.linje(4, 8, 9, 3, H('#67a63e')); P.linje(2, 7, 4, 9, H('#4c8a36')); P.linje(4, 9, 9, 4, H('#4c8a36')); },
  dela(P) { P.ellips(3, 6, 1.5, 1.5, H('#5a90dc')); P.ellips(8, 3, 1.5, 1.5, H('#5a90dc')); P.ellips(8, 9, 1.5, 1.5, H('#5a90dc')); P.linje(3, 6, 8, 3, H('#3d6cb8')); P.linje(3, 6, 8, 9, H('#3d6cb8')); },
  kalender(P) { P.rect(2, 3, 8, 8, H('#fff8ec')); P.rect(2, 3, 8, 2, H('#c23e3a')); P.px(4, 2, H('#7a4f6a')); P.px(7, 2, H('#7a4f6a')); for (const [a, b] of [[3, 6], [5, 6], [7, 6], [3, 8], [5, 8]]) P.px(a, b, H('#8a8278')); P.px(7, 8, H('#d9643a')); },
  kassa(P) { P.rect(2, 5, 8, 6, H('#a46a3a')); P.rect(2, 5, 8, 1, H('#c98e52')); P.rect(3, 2, 5, 3, H('#d8d0c0')); P.rect(4, 3, 3, 1, H('#67a63e')); P.rect(3, 7, 6, 1, H('#f6d050')); },
  topp(P) { P.rect(3, 2, 6, 4, H('#f6d050')); P.rect(3, 2, 2, 4, H('#fff0a0')); P.rect(4, 6, 4, 1, H('#d8a030')); P.rect(5, 7, 2, 2, H('#d8a030')); P.rect(3, 9, 6, 2, H('#a87020')); P.px(2, 3, H('#d8a030')); P.px(9, 3, H('#d8a030')); },
  lek(P) { P.rect(4, 2, 6, 8, H('#7a4f6a')); P.rect(3, 3, 6, 8, H('#9a6a88')); P.rect(2, 4, 6, 7, H('#f6e6cf')); P.rect(3, 5, 4, 3, H('#d9643a')); P.rect(3, 9, 4, 1, H('#c8a468')); },
  paus(P) { P.rect(3, 2, 2, 8, H('#f6e6cf')); P.rect(7, 2, 2, 8, H('#f6e6cf')); P.px(3, 2, H('#fff8ec')); P.px(7, 2, H('#fff8ec')); },
  hjarta(P) { P.ellips(4, 4.5, 2.5, 2.5, H('#e8604c')); P.ellips(8, 4.5, 2.5, 2.5, H('#e8604c')); for (let y = 5; y < 10; y++) P.rect(2 + (y - 5), y, 9 - 2 * (y - 5), 1, H('#e8604c')); P.px(3, 3, H('#ff9a84')); },
  pil(P) { P.rect(2, 5, 5, 2, H('#f6e6cf')); for (let i = 0; i < 4; i++) P.rect(6 + i, 2 + i, 1, 8 - 2 * i, H('#f6e6cf')); },
  diamant(P) { P.rect(4, 2, 4, 1, H('#9ae0f0')); P.rect(3, 3, 6, 1, H('#5ab8e0')); P.rect(2, 4, 8, 2, H('#5ab8e0')); for (let y = 6; y < 10; y++) P.rect(3 + (y - 6), y, 6 - 2 * (y - 6), 1, H('#3a8ac8')); P.px(4, 3, H('#e0f8ff')); P.px(3, 4, H('#e0f8ff')); P.px(6, 6, H('#9ae0f0')); },
  okand(P) { P.rect(4, 2, 4, 1, H('#f6e6cf')); P.rect(8, 3, 1, 2, H('#f6e6cf')); P.rect(6, 5, 2, 1, H('#f6e6cf')); P.rect(6, 6, 1, 2, H('#f6e6cf')); P.rect(6, 9, 1, 1, H('#f6e6cf')); P.px(3, 3, H('#f6e6cf')); },
};
export function ikon(namn) {
  return minns('i' + namn, () => {
    const P = A().Pix(12, 12);
    (IK[namn] || IK.okand)(P);
    P.kontur();
    return P.canvas();
  });
}

