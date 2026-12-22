// Car Wash Tycoon – människorna: förarna som väntar vid sina bilar och personalen på gatorna. 16 × 26 bildpunkter,
// runt huvud med prickögon och ögonbryn, kort kropp och stora fötter. Personalen bär gummistövlar och ett förkläde i
// gatans blå och håller en gul svamp; förarna har jacka med krage och vanliga skor. Ljuset kommer uppifrån vänster
// och konturen läggs på med window.ARK.Pix(...).kontur() (sel-out, Drömgården-stilen).
// Riktning: 0 framifrån, 1 bakifrån, 2 från sidan (höger; vänster = spegelvänd). Bild: 0 står, 1 och 2 går.
const BREDD = 16, HOJD = 26;
const ramp = (a, b, c) => [a, b, c];
const HY = [ramp(0xffe2c6, 0xf2bf96, 0xd6966c), ramp(0xffeadc, 0xf4d0bc, 0xd8a694), ramp(0xf2ba84, 0xd99660, 0xb27240),
  ramp(0xcc8e60, 0xaa6c44, 0x824e2e), ramp(0x905e40, 0x6e422a, 0x4e2e1e)];
const LUGG = [ramp(0xffba60, 0xea8430, 0xb6561e), ramp(0xfff0a8, 0xf4ca62, 0xca963a), ramp(0xba865a, 0x8c5c36, 0x603c22),
  ramp(0x6c667a, 0x48425c, 0x2e2a42), ramp(0xffa090, 0xea5e5e, 0xb2323e), ramp(0xf4f2ee, 0xd0cdd6, 0xa29eae), ramp(0x7c5242, 0x54362a, 0x36221e)];
const JACKA = [ramp(0xffb4a2, 0xee6c5a, 0xc2423e), ramp(0xaae6ba, 0x64c286, 0x3c9664), ramp(0xffeca2, 0xf8ce5e, 0xdaa03a), ramp(0xbadaff, 0x7aaaee, 0x4c7aca),
  ramp(0xe2baf2, 0xba86da, 0x8c5ab2), ramp(0xffd2a2, 0xf8a24c, 0xd2762a), ramp(0xdacaba, 0xb2a292, 0x86766a), ramp(0xbb8ca8, 0x7c516c, 0x5e3c54)];
const BEN = [ramp(0x90bef4, 0x5c92de, 0x3e6eba), ramp(0xaab6ca, 0x76849e, 0x505c76), ramp(0xdab28a, 0xb6885a, 0x8c623c), ramp(0x7c6c7a, 0x504454, 0x362c3c), ramp(0x90daa2, 0x54ae72, 0x368054)];
const FORKLADE = ramp(0x7ccbe6, 0x4fb3d9, 0x2f80b0);
const STOVEL = ramp(0xffd860, 0xf2b33d, 0xc8862a);
const SKO = ramp(0x8a5634, 0x6c4028, 0x4a2a1a);
const SVAMP = ramp(0xfff0a0, 0xf6d050, 0xd8a030);
const KEPS = ramp(0xff9c84, 0xe8604c, 0xc23e3a);
const GRADDE = 0xfff8ec, PUPILL = 0x2a1a26, KIND = 0xee8c7c, MUN = 0xa8323c;

// ett slumpat men fast utseende ur ett frö
export function utseende(fro, typ = 'kund') {
  let x = Math.imul(fro | 0, 2654435761) >>> 0;
  const slump = (n) => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) % n; };
  return { hud: slump(HY.length), har: slump(LUGG.length), harTyp: slump(4), troja: slump(JACKA.length), byxor: slump(BEN.length), vaska: 0, keps: slump(5) === 0, typ };
}
// personalen, med egna kännetecken
export const FOLK = {
  majken: { hud: 1, har: 0, harTyp: 3, troja: 2, byxor: 0, keps: true, typ: 'personal' },
  bengt: { hud: 0, har: 5, harTyp: 0, troja: 3, byxor: 0, keps: false, typ: 'personal', overall: true, mustasch: true },
  sigge: { hud: 3, har: 6, harTyp: 1, troja: 5, byxor: 3, keps: true, typ: 'personal' },
  kalle: { hud: 2, har: 2, harTyp: 0, troja: 1, byxor: 1, keps: false, typ: 'personal' },
};

// runt huvud: radvisa bredder för en cirkel med diametern 11
const HUVUD = [5, 7, 9, 11, 11, 11, 11, 11, 9, 7];
const ritade = new Map();
export function figur(L, dir = 0, bildNr = 0) {
  const nyckel = `${L.hud}.${L.har}.${L.harTyp}.${L.troja}.${L.byxor}.${L.keps ? 1 : 0}.${L.typ}.${L.overall ? 1 : 0}.${L.mustasch ? 1 : 0}.${L.hjalm ? 1 : 0}.${L.barn ? 1 : 0}|${dir}|${bildNr}`;
  if (ritade.has(nyckel)) return ritade.get(nyckel);
  const P = window.ARK.Pix(BREDD, HOJD);
  const hy = HY[L.hud], lugg = LUGG[L.har], jacka = JACKA[L.troja] || JACKA[0], ben = BEN[L.byxor];
  const personal = L.typ === 'personal', fram = dir === 0, bak = dir === 1, sida = dir === 2;
  // bild 3 = sitter på en stol (framifrån): benen syns inte, bara skorna under jackan
  const sitt = bildNr === 3, barn = !!L.barn;
  const steg = sitt ? 0 : [0, 1, -1][bildNr] || 0, gung = bildNr && !sitt ? 1 : 0;
  const top = 2 - gung + (sitt ? 3 : 0) + (barn ? 5 : 0);   // huvudets överkant (barnet är kortare, med lika stort huvud)
  const fot = personal ? STOVEL : SKO;
  const kh = barn ? 6 : 8, bh = barn ? 2 : 3;               // kroppens och benens höjd

  // kläderna varieras efter utseendet: 0 jacka med dragkedja, 1 randig tröja, 2 skjorta med knappar, 3 luvtröja
  const stil = (L.troja * 7 + L.har * 3 + L.byxor) % 4, glasogon = !personal && !barn && !L.keps && (L.har * 5 + L.hud * 3 + L.byxor) % 5 === 0;
  // fötter och ben (kort och knubbigt)
  const by = top + 9 + kh;
  if (sitt) {
    P.rect(3, by + 1, 4, 2, fot[1]); P.rect(3, by + 1, 4, 1, fot[0]); P.rect(9, by + 1, 4, 2, fot[2]);
  } else if (sida) {
    P.rect(6 - steg, by, 3, bh, ben[2]); P.rect(5 - steg, by + bh, 5, bh, fot[2]);
    P.rect(7 + steg, by, 3, bh, ben[1]); P.rect(7 + steg, by + bh, 5, bh, fot[1]); P.rect(7 + steg, by + bh, 4, 1, fot[0]);
    P.px(7 + steg, by, ben[0]); P.rect(7 + steg, by + bh * 2 - 1, 5, 1, fot[2]);
  } else {
    const v = steg > 0 ? -1 : 0, h = steg < 0 ? -1 : 0;
    P.rect(4, by + v, 3, bh, ben[1]); P.rect(3, by + bh + v, 4, bh, fot[1]); P.rect(3, by + bh + v, 4, 1, fot[0]);
    P.rect(9, by + h, 3, bh, ben[2]); P.rect(9, by + bh + h, 4, bh, fot[2]);
    P.rect(4, by + v, 1, bh, ben[0]); P.px(6, by + v, ben[2]); P.rect(9, by + bh + h, 3, 1, fot[1]); P.px(9, by + h, ben[1]);
    if (bh > 2) { P.rect(3, by + bh * 2 - 1 + v, 4, 1, fot[2]); if (personal) { P.px(4, by + bh + 1 + v, 0xfff0a0); P.px(10, by + bh + 1 + h, fot[1]); } }
  }
  // kroppen: en rundad tunna
  const kx = sida ? 4 : barn ? 4 : 3, kb = sida ? 8 : barn ? 8 : 10, ky = top + 10;
  P.rect(kx + 1, ky, kb - 2, kh, jacka[1]); P.rect(kx, ky + 1, kb, kh - 2, jacka[1]);
  P.rect(kx + 1, ky, kb - 3, 1, jacka[0]); P.rect(kx, ky + 1, 1, kh - 3, jacka[0]);
  P.rect(kx + kb - 1, ky + 2, 1, kh - 3, jacka[2]); P.rect(kx + 1, ky + kh - 1, kb - 2, 1, jacka[2]);
  P.rect(kx + kb - 2, ky + 1, 1, kh - 2, window.ARK.mix(jacka[1], jacka[2], 0.6));
  if (!personal && stil === 1) for (let y = 2; y < kh - 1; y += 2) P.rect(kx, ky + y, kb, 1, y % 4 === 2 ? GRADDE : jacka[0]);
  if (bak && !personal && stil === 3) { P.rect(kx + 2, ky, kb - 4, 3, jacka[2]); P.rect(kx + 3, ky, kb - 6, 1, jacka[0]); }
  if (bak && personal) { P.rect(kx + 1, ky + 4, kb - 2, 1, FORKLADE[1]); P.rect(kx + 4, ky + 4, 2, 2, FORKLADE[2]); P.px(kx + 3, ky + 5, FORKLADE[0]); P.px(kx + 6, ky + 5, FORKLADE[2]); P.px(kx + 2, ky + 1, FORKLADE[2]); P.px(kx + kb - 3, ky + 1, FORKLADE[2]); }
  if (personal && !bak) {
    // förklädet eller overallen
    const f = L.overall ? ben : FORKLADE;
    P.rect(kx + 2, ky + 2, kb - 4, 6, f[1]); P.rect(kx + 2, ky + 2, kb - 4, 1, f[0]);
    if (!sida) { P.px(kx + 2, ky, f[2]); P.px(kx + kb - 3, ky, f[2]); P.px(kx + 2, ky + 1, f[1]); P.px(kx + kb - 3, ky + 1, f[1]); P.rect(kx + kb - 3, ky + 3, 1, 5, f[2]); P.rect(kx + 3, ky + 5, 4, 1, f[2]); P.px(kx + 4, ky + 3, 0xfff8ec); P.px(kx + 4, ky + 4, 0xc4ecf8); P.px(kx + 5, ky + 4, 0xfff8ec); }
    else P.rect(kx + kb - 3, ky + 3, 1, 5, f[2]);
  } else if (!personal && fram) {
    if (stil === 0) { P.px(kx + 3, ky, GRADDE); P.px(kx + kb - 4, ky, GRADDE); P.rect(kx + 4, ky + 1, 2, kh - 2, jacka[2]); P.rect(kx + 4, ky + 1, 1, kh - 2, 0xd8d0c0); P.rect(kx + 2, ky + kh - 3, 2, 1, jacka[2]); P.rect(kx + kb - 4, ky + kh - 3, 2, 1, jacka[2]); }
    else if (stil === 2) { P.px(kx + 3, ky, GRADDE); P.px(kx + kb - 4, ky, GRADDE); P.rect(kx + 4, ky, 2, 1, hy[2]); for (let y = 2; y < kh - 1; y += 2) P.px(kx + 4, ky + y, GRADDE); P.rect(kx + 6, ky + 2, 2, 2, jacka[2]); P.rect(kx + 6, ky + 2, 2, 1, jacka[0]); }
    else if (stil === 3) { P.rect(kx + 2, ky, kb - 4, 1, jacka[2]); P.px(kx + 3, ky + 1, GRADDE); P.px(kx + 3, ky + 2, GRADDE); P.px(kx + kb - 4, ky + 1, GRADDE); P.rect(kx + 2, ky + kh - 4, kb - 4, 3, jacka[2]); P.rect(kx + 3, ky + kh - 4, kb - 6, 1, jacka[0]); }
    else P.rect(kx + 3, ky, kb - 6, 1, hy[2]);
  }
  // armar
  const ah = kh - 3;
  if (sida) {
    P.rect(7 + steg, ky + 1, 2, ah, jacka[2]); P.rect(7 + steg, ky + 1 + ah, 2, 2, hy[1]);
    if (personal) { P.rect(9 + steg, ky + 4, 4, 3, SVAMP[1]); P.px(9 + steg, ky + 4, SVAMP[0]); P.rect(9 + steg, ky + 6, 4, 1, SVAMP[2]); }
  } else {
    const ax0 = barn ? 2 : 1, ax1 = barn ? 12 : 13;
    P.rect(ax0, ky + 1, 2, ah, jacka[1]); P.rect(ax0, ky + 1 + ah, 2, 2, hy[0]);
    P.rect(ax1, ky + 1, 2, ah, jacka[2]); P.rect(ax1, ky + 1 + ah, 2, 2, hy[1]);
    P.rect(ax0, ky + 1, 1, ah - 1, jacka[0]); P.px(ax0 + 1, ky + ah, jacka[2]); P.px(ax0 + 1, ky + 2 + ah, hy[1]); P.px(ax1 + 1, ky + 2 + ah, hy[2]);
    if (personal && !bak) { P.rect(12, ky + 5, 4, 3, SVAMP[1]); P.px(12, ky + 5, SVAMP[0]); P.rect(12, ky + 7, 4, 1, SVAMP[2]); }
  }
  // huvudet: en cirkel med ljus kant uppe till vänster
  const hx = sida ? 3 : 2;
  HUVUD.forEach((b, i) => { const x0 = hx + ((11 - b) >> 1); P.rect(x0, top + i, b, 1, hy[1]); if (i > 1 && i < 8) P.px(x0, top + i, hy[0]); if (i > 2) P.px(x0 + b - 1, top + i, hy[2]); });
  P.rect(hx + 3, top, 4, 1, hy[0]);
  if (sida) P.rect(hx + 10, top + 4, 1, 2, hy[1]);                   // näsan sticker ut
  // håret
  if (bak) {
    HUVUD.slice(0, 8).forEach((b, i) => P.rect(hx + ((11 - b) >> 1), top + i, b, 1, i < 1 ? lugg[0] : lugg[1]));
    // hårets slingor bakifrån: ljust uppe till vänster, mörkt längs högerkanten och nacken
    P.rect(hx + 2, top + 1, 5, 1, lugg[0]); P.rect(hx + 1, top + 2, 3, 1, lugg[0]); P.px(hx + 1, top + 3, lugg[0]); for (const [x, y] of [[3, 4], [3, 5], [6, 3], [6, 4], [8, 5]]) P.px(hx + x, top + y, lugg[2]); P.rect(hx + 10, top + 3, 1, 5, lugg[2]); P.rect(hx + 2, top + 7, 8, 1, lugg[2]);
    if (L.harTyp >= 2) P.rect(hx + 2, top + 8, 7, L.harTyp === 3 ? 4 : 2, lugg[1]);
  } else {
    P.rect(hx + 2, top, 7, 1, lugg[0]); P.rect(hx + 1, top + 1, 9, 2, lugg[1]); P.rect(hx + 2, top + 1, 4, 1, lugg[0]); P.px(hx + 2, top + 2, lugg[0]); P.px(hx + 6, top + 2, lugg[2]); P.px(hx + 9, top + 2, lugg[2]);
    if (sida) { P.rect(hx, top + 2, 4, 5, lugg[1]); P.rect(hx, top + 4, 1, 3, lugg[2]); }
    else { P.rect(hx, top + 3, 2, 3, lugg[1]); P.rect(hx + 9, top + 3, 2, 3, lugg[2]); P.px(hx, top + 3, lugg[0]); P.px(hx + 9, top + 3, lugg[1]); }
    if (L.harTyp === 1) P.rect(hx + 5, top + 3, 3, 1, lugg[1]);                         // lugg
    if (L.harTyp === 2 && !sida) { P.rect(hx - 1, top + 4, 2, 4, lugg[1]); P.rect(hx + 10, top + 4, 2, 4, lugg[2]); }
    if (L.harTyp === 3) { P.rect(sida ? hx - 1 : hx - 1, top + 5, 2, 7, lugg[1]); if (!sida) P.rect(hx + 10, top + 5, 2, 7, lugg[2]); P.rect(hx - 1, top + 5, 1, 4, lugg[0]); P.px(hx, top + 11, lugg[2]); }
    if (L.harTyp === 0) P.rect(hx + 4, top - 1, 2, 1, lugg[1]);                         // en tofs
  }
  if (L.hjalm) {
    // förmannens gula bygghjälm: en kupol med ljus kant och ett brätte runt om
    P.rect(hx + 2, top - 2, 7, 1, 0xf6d050); P.rect(hx + 1, top - 1, 9, 3, 0xf6d050); P.rect(hx + 3, top - 2, 3, 1, 0xfff0a0); P.rect(hx + 2, top - 1, 2, 1, 0xfff0a0);
    P.rect(hx, top + 2, 11, 1, 0xd8a030); if (!sida) P.rect(hx + 5, top - 2, 1, 4, 0xd8a030);
  } else if (L.keps) {
    P.rect(hx + 1, top - 1, 9, 3, KEPS[1]); P.rect(hx + 2, top - 1, 6, 1, KEPS[0]); P.rect(hx + 9, top, 1, 2, KEPS[2]);
    if (bak) { P.rect(hx + 4, top + 1, 3, 1, KEPS[2]); P.px(hx + 5, top - 1, KEPS[2]); } else if (!sida) { P.rect(hx + 4, top, 3, 2, GRADDE); P.px(hx + 5, top + 1, 0x4fb3d9); }
    if (sida) P.rect(hx + 8, top + 2, 4, 1, KEPS[2]); else if (!bak) P.rect(hx + 1, top + 2, 9, 1, KEPS[2]);
  }
  // ansiktet: prickögon med glimt, ögonbryn, kinder och ett litet leende
  if (!bak) {
    const oy = top + 5;
    if (sida) {
      P.rect(hx + 7, oy, 2, 2, PUPILL); P.px(hx + 7, oy, 0xffffff); P.rect(hx + 7, oy - 2, 2, 1, lugg[2]); if (glasogon) { P.rect(hx + 3, oy, 4, 1, 0x5e5670); P.rect(hx + 6, oy + 2, 4, 1, 0x5e5670); } P.px(hx + 6, oy + 2, KIND); P.rect(hx + 7, oy + 3, 2, 1, MUN);
    } else {
      // ögonen: två bildpunkter breda med en vit glimt
      P.rect(hx + 2, oy, 2, 2, PUPILL); P.rect(hx + 7, oy, 2, 2, PUPILL); P.px(hx + 2, oy, 0xffffff); P.px(hx + 7, oy, 0xffffff);
      if (!L.keps && !L.hjalm && !glasogon) { P.rect(hx + 2, oy - 2, 2, 1, lugg[2]); P.rect(hx + 7, oy - 2, 2, 1, lugg[2]); }
      const rosa = window.ARK.mix(hy[1], 0xe8604c, 0.38); P.px(hx + 1, oy + 2, rosa); P.px(hx + 2, oy + 2, rosa); P.px(hx + 8, oy + 2, rosa); P.px(hx + 9, oy + 2, rosa);
      if (glasogon) { for (const gx of [1, 6]) { P.px(hx + gx, oy, 0x5e5670); P.px(hx + gx, oy + 1, 0x5e5670); P.rect(hx + gx + 1, oy + 2, 2, 1, 0x5e5670); } P.px(hx + 4, oy, 0xc4ecf8); P.px(hx + 9, oy, 0x5e5670); P.px(hx + 5, oy, 0x5e5670); }
      P.rect(hx + 4, oy + 3, 3, 1, MUN); P.px(hx + 5, oy + 1, hy[2]);
      if (L.mustasch) { P.rect(hx + 3, oy + 2, 5, 1, lugg[1]); P.px(hx + 2, oy + 3, lugg[1]); P.px(hx + 8, oy + 3, lugg[1]); }
    }
  }
  P.kontur();
  const c = P.canvas();
  ritade.set(nyckel, c);
  return c;
}
export const FIG = { B: BREDD, H: HOJD };
