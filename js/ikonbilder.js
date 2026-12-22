// Car Wash Tycoon – omritade ikoner. IKON12: 12 × 12 i teckenrutnät (en bokstav = en färg, se FARG i grafik.js).
// stor(namn): större ikoner till verktygslådan längst ner och butiksskylten, ritade i kod.
import * as KO from './konst.js';
export const IKON12 = {
  mynt: [ // tvättpollett: guldkant, inre ring och en droppe i mitten
    '....yyyo....', '..yyYYYYoo..', '.yyYooooYoo.', '.yYoYwbYyYo.', 'yYoYYBBYYyYO', 'yYoYBBBBYyYO',
    'yYoYBBNBYyYO', 'yYoYYNNYYyYO', '.YYoYYYYyYO.', '.oYYyyyyYOO.', '..ooYYYYOO..', '....OOOO....'],
  stjarna: [
    '.....yy.....', '.....yY.....', '....ywYo....', 'yyyyywYYoooo', '.yyywYYYYoo.', '..yyYYYYoo..',
    '...yYYYYo...', '..yYYYYYYo..', '..yYYooYYo..', '.yYoo..ooYo.', '.oo......oo.', '............'],
  gava: [
    '..rR....Rd..', '.rRRR..RRRd.', '.rRddRRddRd.', '..RRRddRRd..', 'aaaaRRdAAAAE', 'aAAARRdAAAEE',
    '.EEEddddEEE.', '.aAARRdAAAE.', '.aAARRdAAAE.', '.aAARRdAAAE.', '.AEERRdEEEE.', '............'],
  personal: [ // tvättare med keps, hängselbyxor och svamp
    '...rRRRd....', '..rRRwwRRd..', '..dddddddd..', '...pppppP...', '...pkppkP...', '...ppddpP...',
    '..yYpPPPoo..', '.yYnYYYnYoo.', '.yYnnnnnNoo.', '.ppnwwnnNYYo', '..nnnnnNNoo.', '..mm...mm...'],
  plats: [ // en karta med en röd nål
    '......rRR...', '.....rwRRd..', '.LLL.RRRRd..', 'LgGGCRRRRdgG', 'LGGCbC.RdgGh', 'LGCbbBCdcGGh',
    'LCbbBBGCCcGh', 'LbbBBGGGGccC', 'LGBBGGGGGGCh', 'LGGCCGGGGGGh', '.hhh.hhh.hh.', '............'],
  bok: [
    '............', '.EaAAAAAAA..', '.EaAyyyyAAw.', '.EaAAAAAAAw.', '.EaAARRRAAC.', '.EaARbbRAAw.',
    '.EaRRRRRRAC.', '.EaAkAAkAAw.', '.EaAAAAAAAC.', '.EwwwwwwwwC.', '.EEEEEEEEEE.', '............'],
  skum: [
    '.....bb.....', '....bw.B....', '....b..B..b.', '.....BB..b.B', '..wwww....B.', '.wwwwwww....',
    'wwwCwwwww...', 'wwwwwwCwwwc.', '.wCwwwwwwwwc', '..cccwwcccC.', '....CCCCCC..', '............'],
  borste: [ // roterande borstvals
    '....ssSS....', '....sSSS....', '.rRaArRaAEd.', 'rRaArRaAERd.', 'raArRaAERdE.', 'aArRaAERdEd.',
    'ArRaAERdEdR.', 'rRaAERdEdRE.', 'RaAERdEdREd.', '.AERdEdREd..', '....sSSS....', '....SSSS....'],
  skolj: [
    '............', '..........b.', '.yyyyyo..b.B', 'yYYYYYosbBb.', 'YYYYYYoSBbwb', 'oooooookbBb.',
    '.YYok...b.B.', '.YYo.....b.B', '.YYo........', '.YYo........', '.ooo........', '............'],
  flakt: [
    '....bbB.....', '...bbBBB....', '...bBBBn.bb.', '....BBn.bbBB', '.BB..nkkbBBn', 'bbBBnkSskBBn',
    'bBBBkSSknBNn', 'BBn.nkkn.NN.', '.n..bBBn....', '...bBBNN....', '....BNNN....', '.....NN.....'],
  vax: [ // vaxburk som glänser
    '.........w..', '.........w..', '..yyyyyywwww', '.yYYYYYYow..', '.ooooooooO..', '.FFVVVVVVX..',
    '.FVwwwwVVX..', '.FVwyywVVX..', '.FVwwwwVVX..', '.FVVVVVVVX..', '..XXXXXXX...', '............'],
  skylt: [
    '..k..k..k...', '.TTTTTTTTTT.', '.TaaaaaaaAT.', '.TaaRRRayAT.', '.TaRbbRyyAT.', '.TRRRRRRaAT.',
    '.TgkGGkGGGT.', '.uuuuuuuuuu.', '...tu..tu...', '...tu..tu...', '...tu..tu...', '............'],
  kaffe: [
    '...w..w.....', '....w..w....', '...w..w.....', '.wwwwwwwww..', '.wuuTuuuwcc.', '.wwwwwwwc.c.',
    '.wwRRRwwc.C.', '.wwwwwwccC..', '..wwwwcC....', '.sssssssSS..', '..SSSSSSS...', '............'],
  tunnel: [ // tvättbågen: randig båge med två borstar
    '............', '.yykkyykkyy.', 'aaaaaaaaaaaE', 'aAAAAAAAAAEE', 'aArRAbbArRAE', 'aAaA.bB.aAAE',
    'aArR.b..rRAE', 'aAaA..B.aAAE', 'aArR.B..rRAE', 'aE........EE', 'SS........SS', '............'],
  gata: [ // två banor med mittlinje
    '.gkkkkkkkkh.', '.gkkkywkkkh.', '.gkRRkkkkkh.', '.gkbRyokkkh.', '.gkRRkkAAkh.', '.gkRRyoAbkh.',
    '.gkkkkkAAkh.', '.gkkkywAAkh.', '.gkkkkkkkkh.', '.gkkkywkkkh.', '.gkkkkkkkkh.', '............'],
  dela: [
    '........aAA.', '.......aAAAE', '......sAAAAE', '....ssS.EEE.', '.aAAS.......', 'aAAAE.......',
    'aAAAE.......', '.EEESs......', '....SSs.AAA.', '......SaAAAE', '.......AAAAE', '........EEE.'],
  topp: [
    '..yyyyyyyo..', 'yYyYwYYYYoYo', 'y.yYwYYYYo.o', 'y.yYwYYYYo.o', '.yYYYYYYYoo.', '..yYYYYYYo..',
    '...YYYYoo...', '.....Yo.....', '....yYoo....', '..tTTTTTTu..', '..tTyyyyTu..', '..uuuuuuuu..'],
  fler: [ // handkontroll i färg
    '............', '............', '..aaaaaaaA..', '.aAAAAAAAAE.', 'aAwAAAAAyAAE', 'awwwAAARAGAE',
    'aAwAAAAAnAAE', 'aAAAAkkAAAAE', 'aAAEEEEEEAAE', 'AAE......AEE', '.E........E.', '............'],
  vanner: [
    '..uuuu......', '.uTuuuuyyyo.', '.uppppyYYYYo', '.pkpkpYpppPo', '.pppppYkpkPo', '..pdpPpppppP',
    '..aAAE.pdpP.', '.aAAAAErRRd.', 'aAAwAAERRRRd', 'aAAAAAERRwRd', 'pAAAAAERRRRd', '............'],
  install: [
    '....ssS.....', '.ss.sSS.sS..', '.sSSSSSSSS..', '..SSSSSSSS..', 'ssSS...SSSS.', 'sSSS...SSSSS',
    'SSSS...SSSS.', '..SSSSSSSS..', '.SSSSSSSSS..', '.SS.SSS.SS..', '....SSS.....', '............'],
  klocka: [
    '..rR....Rd..', '.rRRSSSSRRd.', '.RdwwkwwwdR.', '..wwwkwwwC..', '.Swwwkwwwwk.', '.SkwwkRRwkk.',
    '.SwwwwwwwCk.', '.SwwwwwwCCk.', '..SwwkwCCk..', '...SkkkkkS..', '..kk....kk..', '............'],
  regn: [
    '...www......', '..wwwwwww...', '.wwwwwwwwwc.', 'wwwwwwwwwwwc', 'wcwwwccwwwcC', '.CCCCCCCCCC.',
    '..b...b...b.', '..B...B...B.', '.bB..bB..bB.', '.BN..BN..BN.', '..N...N...N.', '............'],
  glans: [
    '....y.......', '....y.......', '...yYy......', '..yYwYy.....', 'yyYwwwYyy...', '..yYwYy..y..',
    '...yYy..yYy.', '....y..yYwYy', '....y...yYy.', '.........y..', '............', '............'],
  dammsugare: [
    '...SSSS.....', '..S....S....', '.S......S...', '.S.......S..', '.rRRRd...S..', 'rwRRRRd...S.',
    'rRRRRRRd..S.', 'RRkkkRRd..S.', 'dRkSkddd..S.', '.dkkkddd..S.', '.kk..kk.ssSS', '.......kkkkk'],
  hall: [ // en hall med tak, skylt och öppen port med en bil
    '..aaaaaaaa..', '.aAAAAAAAAE.', 'aAAwwwwwwAEE', 'EEEEEEEEEEEE', '.wkkkkkkkkC.', '.wkkRRRRkkC.',
    '.wkRbbbbRkC.', '.wkRRRRRRkC.', '.wkyRRRRykC.', '.wkkkkkkkkC.', '.CSSSSSSSSC.', '............'],
  bygg: [ // hammare
    '..sSS.......', '.swSSSSS....', '.sSSSSSSS...', 'SSSSSSSSSk..', '.kkStukkk...', '....tTu.....',
    '.....tTu....', '......tTu...', '.......tTu..', '........tTu.', '.........Tu.', '............'],
  omrade: [ // kiosk med markis
    '.RRwwRRwwRR.', 'rRRwwRRwwRRd', 'RRRwwRRwwRRd', 'dd.CC.dd.CCd', '.wbbbbbbwwC.', '.wbbBBBBwuC.',
    '.wbBBBBBuuC.', '.tttttttuuC.', '.TTTTTTTuuC.', '.wCwCwCwuuC.', '.CCCCCCCuuC.', '............'],
  lek: [ // rutschkana och torn
    '..rRd.......', '.rRRRd......', 'rRRRRRd.....', '.T...T......', '.TaAATyY....', '.TAAAT.yY...',
    '.T.T.T..yY..', '.T.T.T...yYo', '.TTT.T....yo', '.T.T.T....Yo', '.TgT.TgLg.oo', 'gGGGGGGGGGGh'],
  sno: [
    '.....n......', '...n.b.n....', '....nbn.....', '.n...b...n..', '..nn.b.nn...', 'nbbbbwbbbbn.',
    '..nn.b.nn...', '.n...b...n..', '....nbn.....', '...n.b.n....', '.....n......', '............'],
  korv: [
    '............', '.........rR.', '..ttttrRRRRd', '.tRRRRyRRtd.', 'rRyRRyRyRtT.', 'RRRyyRRRytT.',
    'dRRRRRRtttT.', '.ttttttttTT.', '.tttttttTT..', '..TTTTTTT...', '............', '............'],
};
// ---------- de stora ikonerna ----------
const RITA = {
  hallar(P) {        // tvätthallen: blått tak, skylt med droppe och en bil i porten
    P.rect(1, 6, 18, 11, 0xfff8ec); P.rect(17, 6, 2, 11, 0xd8c8ac); P.rect(1, 16, 18, 1, 0xb0a088);
    KO.takpannor(P, 0, 2, 20, 4, [0x9cc8f4, 0x5a90dc, 0x3d6cb8, 0x284a88]); P.rect(0, 5, 20, 1, 0x284a88);
    P.rect(6, 0, 8, 5, 0xfff8ec); P.rect(6, 4, 8, 1, 0xd8c8ac); P.rect(9, 1, 2, 3, 0x4fb3d9); P.px(9, 1, 0xc4ecf8);
    P.rect(3, 8, 14, 9, 0x382c34); for (let x = 3; x < 17; x++) P.px(x, 8, (x >> 1) % 2 ? 0x382c34 : 0xf6d050);
    P.rect(6, 10, 8, 3, 0xe8604c); P.rect(7, 10, 6, 2, 0xc4ecf8); P.rect(5, 12, 10, 3, 0xe8604c); P.rect(5, 12, 10, 1, 0xff9a84); P.rect(5, 13, 2, 1, 0xfff0a0); P.rect(13, 13, 2, 1, 0xfff0a0); P.rect(5, 15, 3, 1, 0x1c1418); P.rect(12, 15, 3, 1, 0x1c1418);
    P.rect(3, 16, 14, 1, 0x8c908c);
  },
  omraden(P) {       // korvkiosken med markis och ett träd
    KO.krona(P, [[16, 6, 4, 5]], KO.GRON, 5, 1); P.rect(15, 11, 2, 6, KO.TRA[3]); P.rect(15, 11, 1, 6, KO.TRA[1]);
    P.rect(1, 7, 13, 10, 0xfff4dc); P.rect(12, 7, 2, 10, 0xd8c8ac); P.rect(3, 7, 9, 5, 0x6a4430); P.rect(4, 9, 3, 3, 0xf4c098); P.rect(4, 8, 3, 1, 0xe8604c); P.rect(8, 10, 1, 2, 0xe8604c); P.rect(10, 10, 1, 2, 0xf6d050);
    P.rect(1, 12, 13, 2, KO.TRA[1]); P.rect(1, 12, 13, 1, KO.TRA[0]); P.rect(1, 16, 13, 1, 0xb0a088);
    KO.markis(P, 0, 2, 15, 5, [0xff9a84, 0xe8604c, 0xb83838], [0xffffff, 0xfff8ec, 0xd8c8ac], 3);
  },
  platser(P) {       // en vikt karta med väg, vatten och en röd nål
    for (let x = 0; x < 20; x++) { const v = (x / 5) | 0, dy = v % 2 ? 1 : 0; for (let y = 0; y < 13; y++) P.px(x, 4 + dy + y, x % 5 === 4 ? 0x6a9a48 : v % 2 ? (y ? 0x86c04a : 0xb8e08a) : y ? 0x9ad45e : 0xd4f0a4); }
    P.linje(0, 8, 5, 6, 0x4fb3d9); P.linje(0, 9, 5, 7, 0x7ccbe6); P.linje(0, 10, 6, 7, 0x7ccbe6);
    for (const [a, b, c, d] of [[1, 15, 7, 12], [7, 12, 12, 14], [12, 14, 18, 9]]) { P.linje(a, b, c, d, 0xfff4dc); P.linje(a, b - 1, c, d - 1, 0xe8d2a0); }
    P.ellips(11, 15, 3, 1, 0x4e7a34); P.ellips(11, 4, 4, 4, 0xe8604c); P.rect(9, 7, 5, 2, 0xe8604c); P.rect(10, 9, 3, 2, 0xc23e3a); P.rect(11, 11, 1, 3, 0x8c2636); P.ellips(11, 4, 1, 1, 0xfff8ec); P.rect(8, 2, 1, 3, 0xff9a84); P.rect(9, 1, 2, 1, 0xff9a84); P.rect(14, 4, 1, 3, 0xb83838);
  },
  bok(P) {           // bilboken: blå pärm med guldtitel och en röd bil
    P.rect(3, 1, 15, 16, 0x284a88); P.rect(4, 14, 14, 2, 0xfff8ec); P.rect(4, 15, 14, 1, 0xd8c8ac); P.rect(3, 1, 14, 13, 0x5a90dc); P.rect(3, 1, 14, 1, 0x9cc8f4); P.rect(3, 1, 2, 15, 0x3d6cb8); P.rect(3, 1, 1, 15, 0x7aaaee);
    P.rect(7, 3, 8, 1, 0xfff0a0); P.rect(8, 5, 6, 1, 0xf6d050);
    P.rect(8, 7, 5, 2, 0xe8604c); P.rect(9, 7, 3, 2, 0xc4ecf8); P.rect(6, 9, 10, 2, 0xe8604c); P.rect(6, 9, 10, 1, 0xff9a84); P.rect(7, 11, 2, 1, 0x2a1c1e); P.rect(13, 11, 2, 1, 0x2a1c1e); P.px(15, 10, 0xfff0a0);
    P.rect(14, 12, 2, 5, 0xe8604c); P.px(14, 16, 0x284a88);
  },
};
export function stor(namn) {
  const P = window.ARK.Pix(20, 18);
  RITA[namn](P);
  P.kontur();
  return P.canvas();
}
