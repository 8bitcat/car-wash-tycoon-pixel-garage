// Car Wash Tycoon – bilarna, ritade i kod i Drömgården-stilen (Skiss: material per pixel, ljus uppifrån vänster,
// sel-out-kontur). Sedda från sidan med fronten åt höger. Samma ritfunktion ger både den stora bilen i tvättboxen och
// de små bilarna i kön och på gatorna: formen är beskriven i andelar av längden, så varje storlek ritas för sig i hela
// bildpunkter (ingen skalning av pixlar).
//   bil(modell, L)  → { c, w, h, mask }   mask: 0 luft, 1 kaross, 2 glas, 3 hjul, 4 detalj
import { Skiss, minns } from './grafik.js';
import { BILAR } from './data.js';

export const RAMP = {
  rod: ['#ff9a84', '#e8604c', '#c23e3a', '#8c2636'], gron: ['#b8e08a', '#7cc05a', '#4f9a44', '#336e34'],
  bla: ['#9cc8f4', '#5a90dc', '#3d6cb8', '#284a88'], gul: ['#fff0a0', '#f6d050', '#d8a030', '#a87020'],
  ora: ['#ffc890', '#f6a04a', '#d07428', '#9a4e1e'], vit: ['#fff8ec', '#f0e4cc', '#d8c8ac', '#b0a088'],
  turkos: ['#a8ece0', '#5cc8b8', '#3a9a90', '#26706c'], svart: ['#8a8298', '#5a5268', '#3e384a', '#2a2434'],
  lila: ['#e0b8f0', '#b884d8', '#8a58b0', '#5c3a80'], ljusbla: ['#d8f2ff', '#a8dcf4', '#78b8e0', '#4e8ab8'],
  gradde: ['#fff4dc', '#f2e0b8', '#d8c090', '#a8905c'],
  // guldbilarna: varmare och mörkare i skuggan än taxins gula, så att de syns som metall
  guld: ['#fffbe0', '#f2b42c', '#b87414', '#6a3a10'],
};
const GLAS = ['#e0f6ff', '#a8dcf4', '#6cb4dc', '#4a86b4'], MORKT_GLAS = ['#8a8aa8', '#5a5878', '#3e3c58', '#2a2840'];
const DACK = ['#5e5658', '#443e3c', '#2e2a2a', '#1e1a1a'], FALG = ['#e8e4dc', '#b0a898', '#8a8278'];
const H2 = (c) => parseInt(c.slice(1), 16), blanda = (a, b, t) => '#' + window.ARK.mix(H2(a), H2(b), t).toString(16).padStart(6, '0');
// dörrarnas skarvar från sidan (andelar av längden); handtaget sitter i dörrens bakkant
const DORR = { pickup: [0.42, 0.7], kombi: [0.35, 0.565, 0.74], mini: [0.37, 0.74], taxi: [0.27, 0.475, 0.7], buss: [0.5, 0.73, 0.9], skap: [0.715, 0.93], last: [0.71, 0.93], rally: [0.31, 0.7], limo: [0.17, 0.415, 0.595, 0.8],
  sport: [0.4, 0.75], glass: [0.715, 0.93], veteran: [0.31, 0.485, 0.665], brand: [0.735, 0.92], trailer: [0.79, 0.955], tank: [0.78, 0.945], godstag: [0.75, 0.86] };
const LADA = ['buss', 'skap', 'last', 'glass', 'brand', 'stadsbuss', 'turist', 'ledbuss', 'sparvagn', 'pendel', 'godstag', 'trosk'];     // höga lådformer: egen skuggning
const KROM = ['#fff8ec', '#d8d0c0', '#a8a090', '#7a7268'];

// formerna: hR = höjd/längd, kropp = polygoner i andelar (x 0 bak → 1 fram, y 0 tak → 1 mark), glas, hjul [x, r]
const FORM = {
  pickup: { hR: 0.42, kropp: [[[0.02, 0.42], [0.37, 0.42], [0.37, 0.46], [0.73, 0.46], [0.95, 0.5], [0.99, 0.62], [0.99, 0.8], [0.02, 0.8]], [[0.39, 0.46], [0.43, 0.1], [0.62, 0.1], [0.72, 0.46]]],
    glas: [[[0.45, 0.17], [0.6, 0.17], [0.67, 0.43], [0.44, 0.43]]], hjul: [[0.19, 0.17], [0.8, 0.17]], ram: [[0.02, 0.42, 0.37, 0.46]] },
  kombi: { hR: 0.4, kropp: [[[0.01, 0.46], [0.06, 0.42], [0.74, 0.45], [0.95, 0.5], [0.99, 0.62], [0.99, 0.8], [0.01, 0.8]], [[0.05, 0.45], [0.1, 0.12], [0.58, 0.12], [0.74, 0.45]]],
    glas: [[[0.11, 0.18], [0.35, 0.18], [0.35, 0.42], [0.08, 0.42]], [[0.38, 0.18], [0.56, 0.18], [0.68, 0.42], [0.38, 0.42]]], hjul: [[0.18, 0.16], [0.8, 0.16]] },
  mini: { hR: 0.5, kropp: [[[0.02, 0.46], [0.78, 0.48], [0.96, 0.55], [0.98, 0.82], [0.02, 0.82]], [[0.03, 0.48], [0.14, 0.1], [0.6, 0.1], [0.8, 0.48]]],
    glas: [[[0.16, 0.17], [0.36, 0.17], [0.36, 0.44], [0.1, 0.44]], [[0.39, 0.17], [0.58, 0.17], [0.72, 0.44], [0.39, 0.44]]], hjul: [[0.2, 0.17], [0.78, 0.17]] },
  taxi: { hR: 0.42, kropp: [[[0.01, 0.52], [0.2, 0.46], [0.75, 0.46], [0.96, 0.52], [0.99, 0.64], [0.99, 0.8], [0.01, 0.8]], [[0.22, 0.47], [0.32, 0.15], [0.62, 0.15], [0.74, 0.47]]],
    glas: [[[0.33, 0.21], [0.46, 0.21], [0.46, 0.44], [0.27, 0.44]], [[0.49, 0.21], [0.6, 0.21], [0.68, 0.44], [0.49, 0.44]]], hjul: [[0.2, 0.16], [0.8, 0.16]], tak: 'taxi' },
  buss: { hR: 0.55, kropp: [[[0.02, 0.08], [0.8, 0.08], [0.96, 0.34], [0.99, 0.84], [0.01, 0.84]]],
    glas: [[[0.06, 0.16], [0.24, 0.16], [0.24, 0.42], [0.06, 0.42]], [[0.27, 0.16], [0.48, 0.16], [0.48, 0.42], [0.27, 0.42]], [[0.51, 0.16], [0.71, 0.16], [0.71, 0.42], [0.51, 0.42]], [[0.75, 0.16], [0.82, 0.16], [0.91, 0.42], [0.75, 0.42]]],
    hjul: [[0.18, 0.15], [0.8, 0.15]], rand: [0.56, 0.64] },
  skap: { hR: 0.56, kropp: [[[0.02, 0.05], [0.7, 0.05], [0.7, 0.86], [0.02, 0.86]], [[0.69, 0.26], [0.86, 0.26], [0.97, 0.5], [0.99, 0.86], [0.69, 0.86]]],
    glas: [[[0.73, 0.31], [0.85, 0.31], [0.92, 0.5], [0.73, 0.5]]], hjul: [[0.18, 0.15], [0.82, 0.15]], logo: true },
  last: { hR: 0.56, kropp: [[[0.02, 0.04], [0.68, 0.04], [0.68, 0.78], [0.02, 0.78]], [[0.69, 0.2], [0.89, 0.2], [0.97, 0.4], [0.99, 0.86], [0.69, 0.86]], [[0.02, 0.78], [0.99, 0.78], [0.99, 0.87], [0.02, 0.87]]],
    glas: [[[0.72, 0.26], [0.87, 0.26], [0.93, 0.44], [0.72, 0.44]]], hjul: [[0.14, 0.14], [0.31, 0.14], [0.84, 0.14]], planka: true },
  rally: { hR: 0.4, kropp: [[[0.01, 0.48], [0.25, 0.46], [0.76, 0.46], [0.97, 0.53], [0.99, 0.8], [0.01, 0.8]], [[0.25, 0.47], [0.35, 0.16], [0.62, 0.16], [0.76, 0.47]], [[0.0, 0.3], [0.13, 0.3], [0.13, 0.36], [0.06, 0.36], [0.06, 0.47], [0.03, 0.47], [0.03, 0.36], [0.0, 0.36]]],
    glas: [[[0.37, 0.22], [0.6, 0.22], [0.69, 0.44], [0.32, 0.44]]], hjul: [[0.2, 0.17], [0.8, 0.17]], nummer: true },
  buggy: { hR: 0.5, kropp: [[[0.06, 0.52], [0.94, 0.52], [0.99, 0.66], [0.02, 0.66]], [[0.32, 0.52], [0.36, 0.38], [0.5, 0.38], [0.5, 0.52]]],
    glas: [], hjul: [[0.2, 0.22], [0.8, 0.22]], bage: true },
  limo: { hR: 0.3, kropp: [[[0.01, 0.46], [0.84, 0.46], [0.97, 0.53], [0.99, 0.82], [0.01, 0.82]], [[0.14, 0.47], [0.21, 0.12], [0.74, 0.12], [0.84, 0.47]]],
    glas: [[[0.23, 0.2], [0.4, 0.2], [0.4, 0.43], [0.18, 0.43]], [[0.43, 0.2], [0.58, 0.2], [0.58, 0.43], [0.43, 0.43]], [[0.61, 0.2], [0.72, 0.2], [0.79, 0.43], [0.61, 0.43]]], hjul: [[0.15, 0.2], [0.85, 0.2]], tonat: true },
  sport: { hR: 0.32, kropp: [[[0.01, 0.46], [0.3, 0.4], [0.44, 0.1], [0.66, 0.12], [0.99, 0.55], [0.99, 0.82], [0.01, 0.82]]],
    glas: [[[0.46, 0.18], [0.64, 0.19], [0.79, 0.43], [0.4, 0.43]]], hjul: [[0.2, 0.21], [0.8, 0.21]], rand: [0.6, 0.66] },
  glass: { hR: 0.56, kropp: [[[0.02, 0.12], [0.08, 0.06], [0.7, 0.06], [0.7, 0.86], [0.02, 0.86]], [[0.69, 0.28], [0.86, 0.28], [0.97, 0.5], [0.99, 0.86], [0.69, 0.86]]],
    glas: [[[0.73, 0.33], [0.85, 0.33], [0.92, 0.5], [0.73, 0.5]], [[0.2, 0.22], [0.58, 0.22], [0.58, 0.48], [0.2, 0.48]]], hjul: [[0.18, 0.15], [0.82, 0.15]], strut: true, rand: [0.62, 0.68] },
  veteran: { hR: 0.5, kropp: [[[0.06, 0.46], [0.68, 0.46], [0.68, 0.72], [0.06, 0.72]], [[0.28, 0.48], [0.3, 0.1], [0.66, 0.1], [0.68, 0.48]], [[0.66, 0.42], [0.94, 0.44], [0.96, 0.66], [0.66, 0.66]]],
    glas: [[[0.33, 0.17], [0.47, 0.17], [0.47, 0.42], [0.33, 0.42]], [[0.5, 0.17], [0.63, 0.17], [0.63, 0.42], [0.5, 0.42]]], hjul: [[0.2, 0.19], [0.8, 0.19]], skarm: true },
  // Storlinjens fordon: långa och låga, så att de får plats i Bilbokens ruta
  stadsbuss: { hR: 0.3, kropp: [[[0.01, 0.06], [0.97, 0.06], [0.995, 0.16], [0.995, 0.86], [0.005, 0.86]]],
    glas: [[[0.91, 0.17], [0.985, 0.17], [0.99, 0.6], [0.91, 0.6]], [[0.8, 0.17], [0.87, 0.17], [0.87, 0.8], [0.8, 0.8]], [[0.42, 0.17], [0.49, 0.17], [0.49, 0.8], [0.42, 0.8]],
      [[0.04, 0.17], [0.2, 0.17], [0.2, 0.5], [0.04, 0.5]], [[0.22, 0.17], [0.4, 0.17], [0.4, 0.5], [0.22, 0.5]], [[0.51, 0.17], [0.65, 0.17], [0.65, 0.5], [0.51, 0.5]], [[0.67, 0.17], [0.78, 0.17], [0.78, 0.5], [0.67, 0.5]]],
    hjul: [[0.15, 0.13], [0.72, 0.13]], rand: [0.6, 0.66] },
  turist: { hR: 0.32, kropp: [[[0.03, 0.1], [0.9, 0.04], [0.98, 0.12], [0.995, 0.3], [0.995, 0.84], [0.005, 0.84], [0.005, 0.18]]],
    glas: [[[0.06, 0.15], [0.88, 0.1], [0.88, 0.46], [0.06, 0.46]], [[0.9, 0.12], [0.97, 0.16], [0.985, 0.55], [0.9, 0.55]]],
    hjul: [[0.14, 0.13], [0.7, 0.13], [0.82, 0.13]], rand: [0.56, 0.7], tonat: true },
  ledbuss: { hR: 0.25, kropp: [[[0.53, 0.06], [0.97, 0.06], [0.995, 0.16], [0.995, 0.86], [0.53, 0.86]], [[0.005, 0.06], [0.5, 0.06], [0.5, 0.86], [0.005, 0.86]]],
    glas: [[[0.92, 0.17], [0.985, 0.17], [0.99, 0.6], [0.92, 0.6]], [[0.03, 0.17], [0.47, 0.17], [0.47, 0.5], [0.03, 0.5]], [[0.56, 0.17], [0.9, 0.17], [0.9, 0.5], [0.56, 0.5]]],
    hjul: [[0.12, 0.11], [0.42, 0.11], [0.86, 0.11]], rand: [0.6, 0.67], balg: [0.5, 0.53] },
  trailer: { hR: 0.3, kropp: [[[0.01, 0.04], [0.74, 0.04], [0.74, 0.76], [0.01, 0.76]], [[0.77, 0.28], [0.92, 0.24], [0.985, 0.42], [0.995, 0.86], [0.77, 0.86]], [[0.01, 0.76], [0.995, 0.76], [0.995, 0.84], [0.01, 0.84]]],
    glas: [[[0.8, 0.32], [0.91, 0.3], [0.96, 0.46], [0.8, 0.46]]], hjul: [[0.07, 0.11], [0.16, 0.11], [0.6, 0.11], [0.69, 0.11], [0.9, 0.11]], lada: [0.01, 0.04, 0.74, 0.76] },
  tank: { hR: 0.3, kropp: [[[0.02, 0.22], [0.05, 0.1], [0.7, 0.1], [0.73, 0.22], [0.73, 0.72], [0.02, 0.72]], [[0.76, 0.28], [0.91, 0.24], [0.985, 0.42], [0.995, 0.86], [0.76, 0.86]], [[0.02, 0.72], [0.995, 0.72], [0.995, 0.82], [0.02, 0.82]]],
    glas: [[[0.79, 0.32], [0.9, 0.3], [0.95, 0.46], [0.79, 0.46]]], hjul: [[0.1, 0.12], [0.22, 0.12], [0.6, 0.12], [0.88, 0.12]], tank: [0.02, 0.1, 0.73, 0.72] },
  sparvagn: { hR: 0.2, kropp: [[[0.02, 0.2], [0.98, 0.2], [0.995, 0.36], [0.995, 0.9], [0.005, 0.9], [0.005, 0.36]]],
    glas: [[[0.012, 0.3], [0.05, 0.28], [0.05, 0.6], [0.008, 0.6]], [[0.95, 0.28], [0.988, 0.3], [0.992, 0.6], [0.95, 0.6]],
      [[0.08, 0.3], [0.22, 0.3], [0.22, 0.6], [0.08, 0.6]], [[0.25, 0.3], [0.31, 0.3], [0.31, 0.84], [0.25, 0.84]], [[0.34, 0.3], [0.5, 0.3], [0.5, 0.6], [0.34, 0.6]],
      [[0.53, 0.3], [0.66, 0.3], [0.66, 0.6], [0.53, 0.6]], [[0.69, 0.3], [0.75, 0.3], [0.75, 0.84], [0.69, 0.84]], [[0.78, 0.3], [0.92, 0.3], [0.92, 0.6], [0.78, 0.6]]],
    hjul: [[0.16, 0.08], [0.24, 0.08], [0.76, 0.08], [0.84, 0.08]], rand: [0.68, 0.74], pant: true },
  // Tåglinjen (Carl 21 dec: «och tåg har en egen»): ett pendeltåg i två vagnar och ett godståg med lok och containrar
  pendel: { hR: 0.19, kropp: [[[0.01, 0.22], [0.49, 0.22], [0.49, 0.9], [0.01, 0.9]], [[0.51, 0.22], [0.94, 0.22], [0.995, 0.42], [0.995, 0.9], [0.51, 0.9]]],
    glas: [[[0.95, 0.3], [0.985, 0.42], [0.99, 0.58], [0.95, 0.58]], [[0.03, 0.32], [0.14, 0.32], [0.14, 0.58], [0.03, 0.58]], [[0.17, 0.32], [0.21, 0.32], [0.21, 0.84], [0.17, 0.84]],
      [[0.24, 0.32], [0.46, 0.32], [0.46, 0.58], [0.24, 0.58]], [[0.54, 0.32], [0.7, 0.32], [0.7, 0.58], [0.54, 0.58]], [[0.73, 0.32], [0.77, 0.32], [0.77, 0.84], [0.73, 0.84]], [[0.8, 0.32], [0.92, 0.32], [0.92, 0.58], [0.8, 0.58]]],
    hjul: [[0.08, 0.07], [0.14, 0.07], [0.36, 0.07], [0.42, 0.07], [0.58, 0.07], [0.64, 0.07], [0.86, 0.07], [0.92, 0.07]], rand: [0.66, 0.72], balg: [0.49, 0.51], pant: true },
  godstag: { hR: 0.2, kropp: [[[0.72, 0.18], [0.94, 0.18], [0.995, 0.34], [0.995, 0.88], [0.72, 0.88]], [[0.01, 0.78], [0.7, 0.78], [0.7, 0.88], [0.01, 0.88]]],
    glas: [[[0.92, 0.26], [0.975, 0.3], [0.985, 0.5], [0.92, 0.5]], [[0.76, 0.26], [0.84, 0.26], [0.84, 0.48], [0.76, 0.48]]],
    hjul: [[0.06, 0.07], [0.14, 0.07], [0.26, 0.07], [0.34, 0.07], [0.42, 0.07], [0.5, 0.07], [0.6, 0.07], [0.66, 0.07], [0.78, 0.07], [0.86, 0.07], [0.94, 0.07]], lada: [0.02, 0.3, 0.68, 0.78], rand: [0.62, 0.68] },
  // motorcyklar, lantbruk, båtar och flyg (Carl 21 dec: «alla»); ren = inga stötfångare eller billyktor
  mc: { hR: 0.62, kropp: [[[0.28, 0.5], [0.55, 0.42], [0.72, 0.46], [0.8, 0.58], [0.62, 0.66], [0.3, 0.66]]], glas: [], hjul: [[0.16, 0.2], [0.84, 0.2]], ren: true, forare: 'mc' },
  moped: { hR: 0.62, kropp: [[[0.22, 0.52], [0.52, 0.52], [0.58, 0.66], [0.2, 0.66]], [[0.6, 0.3], [0.7, 0.3], [0.78, 0.66], [0.62, 0.66]]], glas: [], hjul: [[0.18, 0.17], [0.84, 0.17]], ren: true, forare: 'moped' },
  traktor: { hR: 0.62, kropp: [[[0.42, 0.48], [0.95, 0.48], [0.99, 0.56], [0.99, 0.78], [0.42, 0.78]], [[0.06, 0.06], [0.44, 0.06], [0.46, 0.8], [0.06, 0.8]]],
    glas: [[[0.1, 0.12], [0.4, 0.12], [0.42, 0.46], [0.1, 0.46]]], hjul: [[0.24, 0.34], [0.84, 0.2]], ror: true },
  trosk: { hR: 0.42, kropp: [[[0.06, 0.3], [0.76, 0.3], [0.76, 0.84], [0.06, 0.84]], [[0.56, 0.02], [0.76, 0.02], [0.78, 0.3], [0.56, 0.3]], [[0.78, 0.56], [0.995, 0.5], [0.995, 0.86], [0.78, 0.86]]],
    glas: [[[0.59, 0.06], [0.74, 0.06], [0.75, 0.28], [0.59, 0.28]]], hjul: [[0.22, 0.18], [0.66, 0.24]], bord: true },
  motorbat: { hR: 0.34, kropp: [[[0.0, 0.42], [0.82, 0.42], [1.0, 0.28], [0.88, 0.8], [0.1, 0.9], [0.02, 0.86]]], glas: [[[0.52, 0.18], [0.6, 0.18], [0.68, 0.42], [0.52, 0.42]]], hjul: [], ren: true, vatten: true },
  segel: { hR: 0.85, kropp: [[[0.0, 0.8], [0.86, 0.8], [1.0, 0.72], [0.9, 0.95], [0.1, 0.97], [0.02, 0.92]]], glas: [], hjul: [], ren: true, vatten: true, segel: true },
  fiske: { hR: 0.45, kropp: [[[0.0, 0.52], [0.84, 0.5], [1.0, 0.36], [0.9, 0.9], [0.1, 0.94], [0.02, 0.88]]], glas: [[[0.6, 0.2], [0.69, 0.2], [0.7, 0.32], [0.6, 0.32]]], hjul: [], ren: true, vatten: true, hus: true },
  flyg: { hR: 0.32, kropp: [[[0.02, 0.38], [0.86, 0.42], [0.97, 0.5], [0.995, 0.6], [0.94, 0.72], [0.04, 0.72]], [[0.0, 0.0], [0.08, 0.0], [0.2, 0.4], [0.02, 0.4]]],
    glas: [[[0.88, 0.46], [0.95, 0.48], [0.97, 0.56], [0.88, 0.56]]], hjul: [[0.36, 0.07], [0.86, 0.06]], ren: true, vinge: true },
  brand: { hR: 0.5, kropp: [[[0.02, 0.24], [0.73, 0.24], [0.73, 0.86], [0.02, 0.86]], [[0.72, 0.16], [0.9, 0.16], [0.98, 0.38], [0.99, 0.86], [0.72, 0.86]]],
    glas: [[[0.75, 0.22], [0.88, 0.22], [0.93, 0.4], [0.75, 0.4]]], hjul: [[0.16, 0.14], [0.36, 0.14], [0.84, 0.14]], stege: true, rand: [0.56, 0.62] },
};

// bil(modell, L): ritar bilen L bildpunkter lång. Cachas per (modell, L).
export function bil(modell, L, farg = null) {
  return minns(`bil${modell}_${L}${farg ? '_' + farg : ''}`, () => {
    const B = BILAR[modell], F = FORM[B.typ], ramp = RAMP[farg || B.farg] || RAMP.rod;
    const H = Math.round(L * F.hR) + 3, w = L + 2, h = H + 2;
    const S = Skiss(w, h), X = (x) => 1 + x * L, Y = (y) => 1 + y * H;
    const poly = (pts, m) => S.poly(pts.map(([x, y]) => [X(x), Y(y)]), m);
    const liten = L < 56;
    const KAR = S.M(ramp, { z: 1 }), GL = S.M(F.tonat ? MORKT_GLAS : GLAS, { z: 2 }), DK = S.M(DACK, { z: 4 }), FG = S.M(FALG, { z: 5 });
    const VITM = S.M(['#fff8ec', '#f0e4cc', '#d8c8ac'], { z: 2 }), LJUS = S.M(['#fff8b0'], { flat: true }), BAKL = S.M(['#ff6a5a'], { flat: true });
    const MORK = S.M([ramp[3]], { flat: true }), KR = S.M(KROM, { z: 3 });
    const HUS = S.M(['#2e2430'], { flat: true }), HAL = S.M(['#4a4448'], { flat: true }), DLJ = S.M(['#7a7072'], { flat: true }), FOG = S.M([blanda(ramp[2], ramp[3], 0.5)], { flat: true }), BLANK = S.M([blanda(ramp[0], '#fff8ec', 0.35)], { flat: true });
    // rita bara ovanpå karossen (skarvar, handtag och blänk hamnar aldrig utanför bilen)
    const pa = (x, y, bb, hh, m, bara = KAR) => { for (let j = 0; j < hh; j++) for (let i = 0; i < bb; i++) { const px = Math.round(x) + i, py = Math.round(y) + j; if (S.get(px, py) === bara) S.px(px, py, m); } };
    for (const p of F.kropp) poly(p, KAR);
    // ränder och detaljer
    if (F.rand) { const [a, b] = F.rand; S.rect(Math.round(X(0.02)), Math.round(Y(a)), Math.round(L * 0.96), Math.max(1, Math.round((b - a) * H)), VITM); }
    if (F.tak === 'taxi') { S.rect(Math.round(X(0.4)), Math.round(Y(0.04)), Math.max(3, Math.round(L * 0.14)), Math.max(2, Math.round(H * 0.1)), S.M(['#fff8ec', '#f6d050', '#d8a030'], { z: 2 })); if (!liten) for (let i = 0; i < 8; i++) if (i % 2 === 0) S.rect(Math.round(X(0.05 + i * 0.11)), Math.round(Y(0.6)), Math.max(1, Math.round(L * 0.055)), 2, S.M(['#2a2434'], { flat: true })); }
    if (F.ram) for (const [x0, y0, x1, y1] of F.ram) S.rect(Math.round(X(x0)), Math.round(Y(y0)), Math.round((x1 - x0) * L), Math.max(1, Math.round((y1 - y0) * H)), MORK);
    if (F.planka && !liten) { for (let i = 1; i < 6; i++) S.rect(Math.round(X(0.02 + i * 0.11)), Math.round(Y(0.08)), 1, Math.round(H * 0.66), MORK); }
    if (F.stege) { S.rect(Math.round(X(0.05)), Math.round(Y(0.13)), Math.round(L * 0.62), 2, KR); if (!liten) for (let i = 0; i < 12; i++) S.rect(Math.round(X(0.06 + i * 0.05)), Math.round(Y(0.13)) - 2, 1, 4, KR); S.rect(Math.round(X(0.79)), Math.round(Y(0.08)), Math.max(2, Math.round(L * 0.05)), 2, S.M(['#9cc8f4', '#5a90dc'], { z: 3 })); if (!liten) for (let i = 0; i < 3; i++) S.rect(Math.round(X(0.08 + i * 0.22)), Math.round(Y(0.32)), Math.round(L * 0.18), Math.round(H * 0.2), MORK); }
    if (F.strut) { const sx = Math.round(X(0.38)), sy = Math.round(Y(0.06)); const KO = S.M(['#ffe0a8', '#e8b878', '#c98e52'], { z: 3 }), GL2 = S.M(['#ffd0e0', '#f6a0c0', '#d070a0'], { z: 3 }); S.poly([[sx - 3, sy - 1], [sx + 3, sy - 1], [sx, sy + (liten ? 0 : 1)]].map(([x, y]) => [x, y]), KO); S.ell(sx, sy - 3, liten ? 2 : 3, liten ? 2 : 3, GL2); }
    if (F.logo && !liten) { const cx = X(0.36), cy = Y(0.42), r = Math.round(H * 0.18); S.ell(cx, cy, r, r, VITM); S.ell(cx, cy, r - 2, r - 2, S.M([B.farg === 'turkos' ? '#5a90dc' : '#e8b878', B.farg === 'turkos' ? '#3d6cb8' : '#c98e52'], { z: 3 })); }
    if (F.nummer && !liten) { const cx = X(0.52), cy = Y(0.62), r = Math.round(H * 0.12); S.ell(cx, cy, r, r, VITM); S.rect(Math.round(cx) - 1, Math.round(cy - r / 2), 2, Math.max(2, r), S.M(['#2a2434'], { flat: true })); S.rect(Math.round(X(0.02)), Math.round(Y(0.5)), Math.round(L * 0.96), 2, S.M(['#fff8ec', '#f0e4cc'], { z: 2 })); }
    if (F.bage) { const BA = S.M(['#5e5658', '#443e3c', '#2e2a2a'], { z: 3 }); S.line(X(0.3), Y(0.52), X(0.38), Y(0.12), BA, liten ? 1 : 2); S.line(X(0.38), Y(0.12), X(0.62), Y(0.14), BA, liten ? 1 : 2); S.line(X(0.62), Y(0.14), X(0.72), Y(0.52), BA, liten ? 1 : 2); }
    if (F.lada) { const [x0, y0, x1, y1] = F.lada; S.rect(Math.round(X(x0)), Math.round(Y(y0)), Math.round((x1 - x0) * L), Math.round((y1 - y0) * H), VITM); if (!liten) for (let i = 1; i < 8; i++) S.rect(Math.round(X(x0 + i * (x1 - x0) / 8)), Math.round(Y(y0)) + 1, 1, Math.round((y1 - y0) * H) - 2, S.M(['#d8c8ac'], { flat: true })); }
    if (F.tank) { const [x0, y0, x1, y1] = F.tank; poly([[x0, y0 + 0.12], [x0 + 0.03, y0], [x1 - 0.03, y0], [x1, y0 + 0.12], [x1, y1], [x0, y1]], KR); S.rect(Math.round(X(x0 + 0.04)), Math.round(Y(y0 + 0.14)), Math.round((x1 - x0 - 0.08) * L), 2, VITM); for (const u of [0.2, 0.45]) S.rect(Math.round(X(u)), Math.round(Y(y0)), 2, Math.round((y1 - y0) * H), S.M(['#a8a090'], { flat: true })); }
    if (F.balg) { const [a, b] = F.balg; for (let x = Math.round(X(a)); x < Math.round(X(b)) + 1; x++) S.rect(x, Math.round(Y(0.1)), 1, Math.round(H * 0.72), S.M([x % 2 ? '#3e384a' : '#5a5268'], { flat: true })); }
    if (F.pant) { const PT = S.M(['#5e5658', '#443e3c'], { z: 3 }); S.line(X(0.42), Y(0.2), X(0.5), Y(0.02), PT, 1); S.line(X(0.5), Y(0.02), X(0.58), Y(0.2), PT, 1); S.rect(Math.round(X(0.44)), Math.round(Y(0.02)), Math.round(L * 0.12), 1, PT); }
    if (F.forare) {
      const JA = S.M(F.forare === 'mc' ? ['#5a5268', '#3e384a', '#2a2434'] : ['#e8b878', '#c98e52', '#a46a3a'], { z: 3 }), HJ = S.M(F.forare === 'mc' ? ['#ff9a84', '#e8604c', '#c23e3a'] : ['#fff8ec', '#f0e4cc', '#d8c8ac'], { z: 4 });
      S.line(X(0.8), Y(0.46), X(0.84), Y(0.8), KR, 1); S.line(X(0.4), Y(0.5), X(0.5), Y(0.74), JA, 2);
      poly([[0.36, 0.52], [0.46, 0.16], [0.58, 0.18], [0.56, 0.52]], JA); S.line(X(0.55), Y(0.26), X(0.76), Y(0.4), JA, 1);
      S.ell(X(0.53), Y(0.12), Math.max(2, L * 0.07), Math.max(2, H * 0.11), HJ);
    }
    if (F.ror) { S.rect(Math.round(X(0.6)), Math.round(Y(0.18)), 2, Math.round(H * 0.3), MORK); S.rect(Math.round(X(0.96)), Math.round(Y(0.56)), 1, Math.round(H * 0.18), KR); }
    if (F.bord) { for (let i = 0; i < 4; i++) S.rect(Math.round(X(0.8 + i * 0.05)), Math.round(Y(0.6)), 1, Math.round(H * 0.24), KR); S.line(X(0.2), Y(0.28), X(0.5), Y(0.12), KR, 2); }
    if (F.segel) { S.line(X(0.45), Y(0.02), X(0.45), Y(0.8), KR, 1); poly([[0.44, 0.06], [0.44, 0.76], [0.12, 0.76]], VITM); poly([[0.47, 0.1], [0.84, 0.78], [0.47, 0.78]], VITM); }
    if (F.hus) { poly([[0.44, 0.14], [0.7, 0.14], [0.72, 0.52], [0.44, 0.52]], VITM); S.line(X(0.3), Y(0.0), X(0.3), Y(0.52), KR, 1); }
    if (F.vinge) { poly([[0.38, 0.6], [0.58, 0.6], [0.5, 0.74], [0.32, 0.74]], MORK); S.ell(X(0.47), Y(0.8), Math.max(2, L * 0.04), Math.max(1, H * 0.06), KR); for (let i = 0; i < 9; i++) S.rect(Math.round(X(0.2 + i * 0.07)), Math.round(Y(0.5)), Math.max(1, Math.round(L * 0.015)), Math.max(1, Math.round(H * 0.07)), GL); }
    if (F.vatten) { const VA = S.M(['#a8e4f0', '#6cc4e4', '#3e9ad0'], { z: 1 }); for (let x = 0; x < L; x += 4) S.rect(Math.round(X(0)) + x, Math.round(Y(0.95)), 2, 1, VA); }
    if (F.skarm) { for (const [hx] of F.hjul) S.ell(X(hx), Y(0.74), L * 0.16, H * 0.16, KAR); S.rect(Math.round(X(0.2)), Math.round(Y(0.74)), Math.round(L * 0.6), 2, MORK); }
    for (const g of F.glas) poly(g, GL);
    // dörrarnas skarvar, handtag, backspegel och tröskeln nertill
    if (!F.ren) {
      const rad = Math.round(Y(0.54));
      for (const [i, d] of (DORR[B.typ] || []).entries()) {
        const x = Math.round(X(d)), lada = LADA.includes(B.typ);
        pa(x, Y(0.16), 1, Math.round(H * 0.6), FOG);
        if (!liten && i < DORR[B.typ].length - 1) { const hx = x + 2, hy = rad + (lada ? 1 : 2); if (S.get(hx, hy) === KAR) { S.rect(hx, hy, 4, 1, KR); pa(hx, hy + 1, 4, 1, FOG); } }
      }
      if (!liten) pa(X(0.03), Y(0.755), Math.round(L * 0.94), 1, FOG);
    }
    detaljer(B.typ, { S, F, X, Y, L, H, KAR, GL, KR, MORK, FOG, BLANK, VITM, LJUS, BAKL, HAL, DK, pa, poly, ramp, liten });
    // lampor
    if (!F.ren) S.rect(Math.round(X(0.97)), Math.round(Y(F.typ === 'buss' || F.kropp[0][0][1] < 0.2 ? 0.6 : 0.56)), Math.max(1, Math.round(L * 0.02)), Math.max(1, Math.round(H * 0.08)), LJUS);
    if (!F.ren) S.rect(Math.round(X(0.01)), Math.round(Y(0.56)), 1, Math.max(1, Math.round(H * 0.08)), BAKL);
    if (!F.ren && !liten) { const ly = Math.round(Y(F.typ === 'buss' || F.kropp[0][0][1] < 0.2 ? 0.6 : 0.56)); pa(X(0.95), ly, 2, 3, LJUS); pa(X(0.95), ly + 3, 3, 1, FOG); pa(X(0.022), Y(0.56), 2, 3, BAKL); }
    if (!liten && !F.ren) { S.rect(Math.round(X(0.9)), Math.round(Y(0.78)), Math.round(L * 0.1), 2, KR); S.rect(Math.round(X(0.01)), Math.round(Y(0.78)), Math.round(L * 0.06), 2, KR); }
    // hjul
    for (const [hx, hr] of F.hjul) {
      const cx = X(hx), cy = Y(1) - hr * H + 0.5, r = Math.max(2.2, hr * H);
      // hjulhuset: en mörk båge i karossen runt däcket
      if (!F.ren && !F.pant) for (let y = Math.floor(cy - r - 2); y < cy; y++) for (let x = Math.floor(cx - r - 2); x <= cx + r + 2; x++) if (S.get(x, y) && Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < r + (liten ? 0.8 : 1.5)) S.px(x, y, HUS);
      S.ell(cx, cy, r, r, DK);
      const fr = Math.max(1, r * 0.58);
      S.ell(cx, cy, fr, fr, FG);
      if (r > 4) {
        // fälgen: mörka hål mellan ekrarna, ett blankt nav och en ljus kant på däcket uppe till vänster
        const n = r > 9 ? 8 : 5;
        for (let i = 0; i < n; i++) { const v = (i + 0.5) / n * Math.PI * 2 - Math.PI / 2; S.rect(Math.floor(cx + Math.cos(v) * fr * 0.62), Math.floor(cy + Math.sin(v) * fr * 0.62), r > 9 ? 2 : 1, r > 9 ? 2 : 1, HAL); }
        S.rect(Math.floor(cx - 0.5), Math.floor(cy - 0.5), r > 9 ? 2 : 1, r > 9 ? 2 : 1, KR);
        for (let v = 3.5; v < 4.7; v += 0.12) S.px(cx + Math.cos(v) * (r - 1.2), cy + Math.sin(v) * (r - 1.2), DLJ);
      }
    }
    const P = S.render();
    // karossens volym: en ljus linje i midjan, dovare under och mörkast vid tröskeln; rutorna får sneda reflexer
    const b1 = H2(ramp[1]), ljus = H2(blanda(ramp[0], ramp[1], 0.35)), dov = H2(blanda(ramp[1], ramp[2], 0.5)), sk = H2(ramp[2]);
    const lada = LADA.includes(B.typ), gb = H2((F.tonat ? MORKT_GLAS : GLAS)[1]), gl = H2((F.tonat ? MORKT_GLAS : GLAS)[0]), gd = H2(blanda((F.tonat ? MORKT_GLAS : GLAS)[1], (F.tonat ? MORKT_GLAS : GLAS)[2], 0.6));
    const midja = Math.round(Y(lada ? 0.52 : 0.5));
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const m = S.get(x, y), c = P.get(x, y);
      if (m === KAR && c === b1 && !F.ren) { const v = (y - 1) / H; if (y === midja && !liten) P.px(x, y, ljus); else if (v > 0.74) P.px(x, y, sk); else if (v > 0.63) P.px(x, y, dov); }
      else if (m === KAR && c === b1 && F.vatten) { if ((y - 1) / H > 0.7) P.px(x, y, dov); }
      else if (m === GL && c === gb) {
        const d = (x + y) % 13;
        if (S.get(x, y - 2) !== GL) P.px(x, y, gd);                                     // takets skugga i rutans överkant
        else if (!liten && (d < 3 || d === 4)) P.px(x, y, gl);
        else if (liten && (x + y) % 9 < 2) P.px(x, y, gl);
      }
    }
    // masken: vilken sorts yta varje bildpunkt är (för leran, skummet och vattnet)
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const x = i % w, y = (i / w) | 0, m = S.get(x, y);
      if (!m) { mask[i] = P.get(x, y) >= 0 ? 4 : 0; continue; }
      mask[i] = m === GL ? 2 : m === DK || m === FG ? 3 : 1;
    }
    return { c: P.canvas(), w, h, mask };
  });
}
// det som gör varje fordon till sitt eget: galler, dekaler, luckor, räcken
function detaljer(typ, o) {
  const { S, F, X, Y, L, H, KAR, GL, KR, MORK, FOG, BLANK, VITM, LJUS, HAL, DK, pa, poly, liten } = o;
  if (liten) return;
  const R = (x, y, bb, hh, m) => S.rect(Math.round(X(x)), Math.round(Y(y)), Math.max(1, Math.round(bb * L)), Math.max(1, Math.round(hh * H)), m), flat = (...c) => S.M(c, { flat: true });
  switch (typ) {
    case 'pickup': { const HO = S.M(['#fff0a0', '#e2c27e', '#c8a062'], { z: 0 }); R(0.07, 0.3, 0.13, 0.12, HO); R(0.22, 0.34, 0.1, 0.08, HO); pa(X(0.02), Y(0.5), Math.round(L * 0.36), 1, BLANK); R(0.385, 0.2, 0.012, 0.24, KR); break; }
    case 'kombi': R(0.14, 0.075, 0.4, 0.02, KR); for (const x of [0.18, 0.34, 0.5]) R(x, 0.09, 0.012, 0.04, KR); break;
    case 'mini': pa(X(0.12), Y(0.62), Math.round(L * 0.62), 2, VITM); break;
    case 'taxi': for (let x = Math.round(X(0.03)); x < X(0.97); x++) for (let j = 0; j < 4; j++) pa(x, Y(0.58) + j, 1, 1, ((x >> 1) + (j >> 1)) % 2 ? HAL : VITM); break;
    case 'buss': R(0.1, 0.045, 0.6, 0.03, KR); break;
    case 'skap': {
      // bagarbilen: en kringla; fiskbilen: en fisk
      const x = Math.round(X(0.36)), y = Math.round(Y(0.42));
      if (F && o.ramp === RAMP.turkos) { const V = flat('#fff8ec'), O = flat('#2a2434'); S.ell(x - 1, y, 5, 3, V); S.poly([[x + 3, y], [x + 8, y - 4], [x + 8, y + 4]], V); S.px(x - 4, y - 1, O); S.rect(x, y - 1, 1, 3, flat('#a8dcf4')); }
      else {
        // bagarbilen: en limpa med tre snitt
        const B1 = flat('#a46a3a'), B2 = flat('#c98e52'), B3 = flat('#fff0a0'); S.ell(x, y, 8, 5, VITM); S.ell(x, y + 0.5, 6.4, 3.6, B1); S.ell(x - 0.5, y - 0.5, 5.4, 2.6, B2);
        for (const dx of [-4, -1, 2]) { S.px(x + dx + 1, y - 2, B3); S.px(x + dx, y - 1, B3); S.px(x + dx, y, B3); }
      }
      pa(X(0.04), Y(0.13), Math.round(L * 0.64), 1, BLANK); break; }
    case 'last': pa(X(0.03), Y(0.1), Math.round(L * 0.64), 1, BLANK); for (let i = 0; i < 6; i++) pa(X(0.03 + i * 0.11), Y(0.1), 1, Math.round(H * 0.62), BLANK); R(0.69, 0.02, 0.018, 0.2, KR); break;
    case 'limo': pa(X(0.02), Y(0.58), Math.round(L * 0.96), 1, KR); break;
    case 'glass': {
      // serveringsluckan med randig markis, och prislappar
      const x0 = Math.round(X(0.18)), x1 = Math.round(X(0.6)), y = Math.round(Y(0.16)); for (let x = x0; x < x1; x++) S.rect(x, y, 1, 4 + ((x - x0) % 6 < 3 ? 1 : 0), (x - x0) % 6 < 3 ? flat('#e8604c') : VITM);
      S.rect(x0, Math.round(Y(0.48)), x1 - x0, 2, KR); S.ell(X(0.28), Y(0.78), 2, 2, flat('#f6a0c0')); S.ell(X(0.48), Y(0.78), 2, 2, flat('#fff0a0')); break; }
    case 'brand': for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R(0.09 + i * 0.22, 0.35 + j * 0.055, 0.16, 0.015, o.HAL); pa(X(0.74), Y(0.66), Math.round(L * 0.2), 2, LJUS); break;
    case 'trailer': { const RD = flat('#e8604c'), RL = flat('#ff9a84'); poly([[0.12, 0.76], [0.3, 0.05], [0.37, 0.05], [0.19, 0.76]], RD); poly([[0.21, 0.76], [0.39, 0.05], [0.41, 0.05], [0.23, 0.76]], RL); R(0.5, 0.32, 0.16, 0.05, RD); R(0.5, 0.42, 0.11, 0.04, flat('#b0a088')); R(0.765, 0.1, 0.012, 0.3, KR); break; }
    case 'tank': { const GU = flat('#f6d050'); const x = Math.round(X(0.32)), y = Math.round(Y(0.42)); for (let i = 0; i < 5; i++) { S.rect(x - i, y - 4 + i, i * 2 + 1, 1, GU); S.rect(x - i, y + 4 - i, i * 2 + 1, 1, GU); } S.rect(x, y - 2, 1, 3, HAL); S.px(x, y + 2, HAL); R(0.05, 0.62, 0.64, 0.05, flat('#8a8278')); for (const u of [0.15, 0.35, 0.58]) R(u, 0.05, 0.05, 0.06, KR); break; }
    case 'stadsbuss': case 'ledbuss': case 'sparvagn': case 'pendel':
      for (const g of F.glas) if (g[2][1] > 0.7) { const mx = Math.round(X((g[0][0] + g[1][0]) / 2)); S.rect(mx, Math.round(Y(g[0][1])), 1, Math.round((g[2][1] - g[0][1]) * H), HAL); }                       // dubbeldörrarna
      if (typ === 'stadsbuss') { R(0.905, 0.075, 0.075, 0.07, HAL); R(0.92, 0.095, 0.045, 0.03, LJUS); } else if (typ !== 'sparvagn') R(typ === 'pendel' ? 0.8 : 0.57, typ === 'pendel' ? 0.25 : 0.09, 0.08, 0.04, LJUS);
      break;
    case 'turist': poly([[0.2, 0.84], [0.32, 0.5], [0.4, 0.5], [0.28, 0.84]], flat('#f6d050')); poly([[0.31, 0.84], [0.43, 0.5], [0.46, 0.5], [0.34, 0.84]], flat('#f6a04a')); break;
    case 'godstag': for (const [a, b, c1, c2] of [[0.02, 0.34, '#e8604c', '#c23e3a'], [0.36, 0.68, '#f6a04a', '#d07428']]) { const CM = S.M([blanda(c1, '#ffffff', 0.35), c1, c2, c2], { z: 3 }), FG2 = flat(c2); R(a, 0.3, b - a, 0.48, CM); for (let u = a + 0.02; u < b - 0.01; u += 0.022) R(u, 0.36, 0.005, 0.36, FG2); } break;
    case 'traktor': for (let i = 0; i < 4; i++) R(0.72 + i * 0.045, 0.53, 0.018, 0.13, MORK); R(0.03, 0.03, 0.45, 0.05, S.M(['#fff8ec', '#f0e4cc', '#d8c8ac'], { z: 3 })); R(0.5, 0.52, 0.16, 0.03, LJUS); break;
    case 'trosk': for (let i = 0; i < 3; i++) R(0.12 + i * 0.12, 0.42, 0.08, 0.14, FOG); R(0.08, 0.66, 0.66, 0.05, HAL); poly([[0.1, 0.3], [0.2, 0.2], [0.42, 0.2], [0.5, 0.3]], S.M(['#fff0a0', '#e2c27e', '#c8a062'], { z: 0 })); break;
    case 'buggy': S.ell(X(0.42), Y(0.3), 3, 3, S.M(['#ff9a84', '#e8604c', '#c23e3a'], { z: 2 })); for (const x of [0.7, 0.75, 0.8]) S.ell(X(x), Y(0.47), 1.4, 1.4, LJUS); break;
    case 'motorbat': pa(X(0.03), Y(0.56), Math.round(L * 0.95), 2, flat('#e8604c')); pa(X(0.03), Y(0.6), Math.round(L * 0.92), 1, flat('#c23e3a')); R(-0.005, 0.3, 0.05, 0.3, S.M(['#5e5658', '#443e3c', '#2e2a2a'], { z: 4 })); for (let i = 0; i < 4; i++) R(0.72 + i * 0.06, 0.24 - i * 0.012, 0.008, 0.14, KR); R(0.7, 0.23, 0.26, 0.02, KR); break;
    case 'segel': { const BL = flat('#5a90dc'); for (const y of [0.3, 0.5, 0.64]) S.line(X(0.44) - 1, Y(y), X(0.44) - (y - 0.06) * L * 0.44, Y(y), flat('#d8c8ac')); S.ell(X(0.36), Y(0.56), 2.4, 2.4, BL); R(0.45, 0, 0.07, 0.035, flat('#e8604c')); pa(X(0.02), Y(0.86), Math.round(L * 0.94), 1, BL); break; }
    case 'fiske': pa(X(0.02), Y(0.6), Math.round(L * 0.95), 2, VITM); S.ell(X(0.5), Y(0.42), 3, 3, S.M(['#ffc890', '#f6a04a', '#d07428'], { z: 4 })); S.ell(X(0.5), Y(0.42), 1.2, 1.2, VITM); R(0.42, 0.11, 0.31, 0.04, S.M(['#9cc8f4', '#5a90dc', '#3d6cb8'], { z: 3 })); S.line(X(0.3), Y(0.05), X(0.06), Y(0.5), KR, 1); for (let i = 0; i < 4; i++) S.ell(X(0.08 + i * 0.07), Y(0.5), 2, 2, flat(['#7cc05a', '#4f9a44', '#7cc05a', '#f6d050'][i])); break;
    case 'flyg': pa(X(0.03), Y(0.6), Math.round(L * 0.94), 2, flat('#5a90dc')); pa(X(0.03), Y(0.64), Math.round(L * 0.92), 1, flat('#3d6cb8')); poly([[0.02, 0.03], [0.075, 0.03], [0.15, 0.28], [0.04, 0.28]], S.M(['#9cc8f4', '#5a90dc', '#3d6cb8'], { z: 2 })); S.ell(X(0.075), Y(0.16), 2, 2, LJUS); R(0.8, 0.45, 0.025, 0.22, FOG); R(0.17, 0.45, 0.025, 0.22, FOG); break;
    case 'mc': S.ell(X(0.52), Y(0.72), 3, 3, KR); R(0.2, 0.74, 0.34, 0.035, KR); R(0.5, 0.48, 0.14, 0.05, S.M(['#ff9a84', '#e8604c', '#c23e3a'], { z: 3 })); S.ell(X(0.58), Y(0.12), 1.6, 1.4, flat('#a8dcf4')); S.ell(X(0.79), Y(0.46), 1.6, 1.6, LJUS); break;
    case 'moped': R(0.24, 0.56, 0.24, 0.03, VITM); S.ell(X(0.71), Y(0.36), 1.8, 1.8, LJUS); R(0.1, 0.34, 0.16, 0.16, S.M(['#ff9a84', '#e8604c', '#c23e3a'], { z: 3 })); S.ell(X(0.58), Y(0.13), 1.6, 1.4, flat('#a8dcf4')); break;
    case 'rally': pa(X(0.3), Y(0.5) + 2, 0, 0, VITM); for (const x of [0.86, 0.9]) S.ell(X(x), Y(0.5), 1.4, 1.4, LJUS); break;
    case 'veteran': for (let i = 0; i < 4; i++) R(0.73 + i * 0.045, 0.49, 0.012, 0.12, FOG); S.ell(X(0.92), Y(0.44), 2, 2, LJUS); R(0.945, 0.46, 0.018, 0.2, KR); R(0.02, 0.4, 0.05, 0.24, DK); break;
    case 'sport': pa(X(0.24), Y(0.5), 6, 3, HAL); R(0.0, 0.32, 0.12, 0.05, KAR); break;
    default:
  }
}
// bilens längd i tvättboxen och i kön
export const langdStor = (modell, maxW) => Math.min(maxW, Math.round(Math.min(150, maxW * 0.62) * Math.sqrt(BILAR[modell].f)));
export const langdLiten = (modell) => Math.round(34 * Math.sqrt(BILAR[modell].f));

// ---------- bilarna sedda uppifrån (fabriken) ----------
// bilOvan(modell, rikt): rikt 'ner' = fronten nedåt (genom hallarna), 'hoger' = fronten åt höger (på gatan).
// Formen beskrivs med u längs bilen (0 bak → 1 fram) och v tvärs över (0 vänster → 1 höger), så samma ritning ger
// båda riktningarna och ljuset kommer ändå uppifrån vänster. Taket är en egen, ljusare del som kastar skugga på
// motorhuven och bagaget. mask: 1 kaross/tak, 2 glas, 3 hjul (leran, skummet och glansen läggs bara på 1).
const ljusare = (r) => [r[0], blanda(r[0], r[1], 0.62), r[1], r[2]];
// Storlinjens fordon: hjulens lägen längs fordonet (spårvagnens boggier syns knappt under korgen)
const STORA_TYP = ['stadsbuss', 'turist', 'ledbuss', 'trailer', 'tank', 'sparvagn', 'pendel', 'godstag'];
// egna former uppifrån (bredd tvärs över i bildpunkter): motorcyklar, lantbruk, båtar och flygplanet
const EGEN_BR = { mc: 8, moped: 8, traktor: 20, trosk: 36, motorbat: 14, segel: 14, fiske: 18, flyg: 52 };
export const formHR = (m) => FORM[BILAR[m].typ].hR;
const HJUL_OVAN = { stadsbuss: [0.15, 0.74], turist: [0.14, 0.7, 0.8], ledbuss: [0.12, 0.42, 0.86], trailer: [0.07, 0.16, 0.6, 0.68, 0.9], tank: [0.1, 0.22, 0.6, 0.88], sparvagn: [0.2, 0.8], pendel: [0.11, 0.39, 0.61, 0.89], godstag: [0.1, 0.3, 0.46, 0.63, 0.82, 0.9] };
// 45° i svängarna (snett ner åt höger): bilen åt höger vriden ett åttondels varv, punkt för punkt utan utjämning
function vrid45(src) {
  const { w, h } = src, ut = Math.ceil((w + h) / Math.SQRT2) + 2, c = Math.SQRT1_2;
  const sd = src.c.getContext('2d').getImageData(0, 0, w, h).data;
  const can = document.createElement('canvas'); can.width = ut; can.height = ut;
  const g2 = can.getContext('2d'), img = g2.createImageData(ut, ut), mask = new Uint8Array(ut * ut);
  const mx = ut / 2, my = ut / 2, sx0 = w / 2, sy0 = h / 2;
  for (let y = 0; y < ut; y++) for (let x = 0; x < ut; x++) {
    const dx = x + 0.5 - mx, dy = y + 0.5 - my;
    const u = Math.floor(c * dx + c * dy + sx0), v = Math.floor(-c * dx + c * dy + sy0);
    if (u < 0 || v < 0 || u >= w || v >= h) continue;
    const i = v * w + u, j = y * ut + x;
    if (sd[i * 4 + 3] < 128) continue;
    img.data.set(sd.subarray(i * 4, i * 4 + 4), j * 4); img.data[j * 4 + 3] = 255; mask[j] = src.mask[i];
  }
  g2.putImageData(img, 0, 0);
  return { c: can, w: ut, h: ut, mask, L: src.L, B: src.B };
}
export function bilOvan(modell, rikt = 'ner', farg = null) {
  const fk = farg ? '_' + farg : '';
  if (rikt === 'diag') return minns(`ovan${modell}_diag${fk}`, () => vrid45(bilOvan(modell, 'hoger', farg)));
  return minns(`ovan${modell}_${rikt}${fk}`, () => {
    const B = BILAR[modell], typ = B.typ, ramp = RAMP[farg || B.farg] || RAMP.rod;
    const egen = typ in EGEN_BR, lang = STORA_TYP.includes(typ), stor = lang || ['buss', 'last', 'brand'].includes(typ), Lg = Math.round(36 * Math.sqrt(B.f)) + (typ === 'limo' ? 6 : 0);
    const Br = egen ? EGEN_BR[typ] : stor ? 22 : typ === 'mini' || typ === 'sport' ? 18 : typ === 'veteran' ? 18 : 20;
    const ner = rikt === 'ner', SID = ner ? 3 : 4;          // sidan/fronten som syns mot betraktaren (3/4-vy)
    const w = (ner ? Br : Lg) + 2, h = (ner ? Lg : Br) + 2 + SID;
    const S = Skiss(w, h);
    // u,v → bildpunkt
    const P = (u, v) => (ner ? [1 + v * Br, 1 + u * Lg] : [1 + u * Lg, 1 + v * Br]);
    const R = (u0, u1, v0, v1, m) => {
      const [x0, y0] = P(u0, v0), [x1, y1] = P(u1, v1);
      const ax = Math.round(Math.min(x0, x1)), ay = Math.round(Math.min(y0, y1)), bx = Math.round(Math.max(x0, x1)), by = Math.round(Math.max(y0, y1));
      S.rect(ax, ay, Math.max(1, bx - ax), Math.max(1, by - ay), m);
    };
    const E = (u, v, ru, rv, m) => { const [x, y] = P(u, v); S.ell(x, y, ner ? rv * Br : ru * Lg, ner ? ru * Lg : rv * Br, m); };
    const KAR = S.M(ramp, { z: 1 }), TAK = S.M(ljusare(ramp), { z: 3 }), GL = S.M(typ === 'limo' ? MORKT_GLAS : GLAS, { z: 2 });
    const SIDA = S.M([ramp[2], ramp[2], ramp[3], ramp[3]], { z: 1 }), SGL = S.M([typ === 'limo' ? MORKT_GLAS[2] : GLAS[2]], { flat: true });
    const DK = S.M(DACK, { z: 0 }), FG = S.M([FALG[1]], { flat: true }), KR = S.M(KROM, { z: 4 }), MORK = S.M([ramp[3]], { flat: true });
    const VITM = S.M(['#fff8ec', '#f0e4cc', '#d8c8ac'], { z: 4 }), LJUS = S.M(['#fff8b0'], { flat: true }), BAKL = S.M(['#ff6a5a'], { flat: true });
    const SVART = S.M(['#3e384a'], { flat: true }), FOG = S.M([blanda(ramp[1], ramp[2], 0.75)], { flat: true }), BLANK = S.M([blanda(ramp[0], '#fff8ec', 0.45)], { flat: true });
    const hjul = egen ? [] : lang ? HJUL_OVAN[typ] : typ === 'last' || typ === 'brand' ? [0.12, 0.3, 0.82] : typ === 'buggy' ? [0.16, 0.8] : [0.18, 0.8];
    const hl = lang ? 6 / Lg : typ === 'buggy' ? 0.17 : 0.13, kv = typ === 'buggy' ? 0.16 : 0.07;   // hjulens längd och hur långt in karossen börjar
    // hjulen ovanifrån: syns utanför karossen på båda sidor
    for (const hu of hjul) { R(hu - hl / 2, hu + hl / 2, 0, 0.2, DK); R(hu - hl / 2, hu + hl / 2, 0.8, 1, DK); }
    const kropp = (u0, u1, v0, v1, m) => { R(u0 + 0.03, u1 - 0.03, v0, v1, m); R(u0, u1, v0 + 0.08, v1 - 0.08, m); };
    const PO = (pts, m) => S.poly(pts.map(([u, v]) => P(u, v)), m);
    if (egen) { /* egen form nedan */ } else if (typ === 'veteran') { for (const hu of hjul) { E(hu, 0.13, 0.09, 0.12, KAR); E(hu, 0.87, 0.09, 0.12, KAR); } kropp(0.06, 0.97, 0.2, 0.8, KAR); }
    else kropp(0, 1, kv, 1 - kv, KAR);
    // tak, rutor och lastytor per typ; kabinen minns för sidans fönster
    let k0 = 1, k1 = 0;
    const glas = (u0, u1, v0 = 0.2, v1 = 0.8) => { R(u0, u1, v0, v1, GL); k0 = Math.min(k0, u0); k1 = Math.max(k1, u1); };
    const tak = (u0, u1, v0 = 0.17, v1 = 0.83) => { R(u0, u1, v0, v1, TAK); k0 = Math.min(k0, u0); k1 = Math.max(k1, u1); };
    switch (typ) {
      case 'pickup': glas(0.64, 0.74); tak(0.44, 0.64); glas(0.41, 0.44); R(0.04, 0.38, 0.17, 0.83, MORK);
        for (const u of [0.12, 0.22, 0.31]) R(u, u + 0.02, 0.19, 0.81, SVART); break;
      case 'kombi': glas(0.62, 0.72); tak(0.12, 0.62); glas(0.07, 0.12); break;
      case 'mini': glas(0.6, 0.72); tak(0.24, 0.6); glas(0.16, 0.24); break;
      case 'taxi': glas(0.62, 0.72); tak(0.3, 0.62); glas(0.2, 0.3); R(0.42, 0.5, 0.36, 0.64, VITM); break;
      case 'buss': glas(0.88, 0.95, 0.12, 0.88); tak(0.04, 0.88, 0.1, 0.9); R(0.24, 0.32, 0.36, 0.64, KR); R(0.58, 0.66, 0.36, 0.64, KR); break;
      case 'skap': case 'glass': glas(0.74, 0.82, 0.14, 0.86); tak(0.03, 0.72, 0.1, 0.9);
        if (typ === 'glass') { E(0.36, 0.5, 0.11, 0.22, S.M(['#ffd0e0', '#f6a0c0', '#d070a0'], { z: 5 })); E(0.36, 0.5, 0.05, 0.09, VITM); }
        else E(0.38, 0.5, 0.12, 0.24, VITM); break;
      case 'last': R(0.02, 0.66, 0.06, 0.94, S.M(['#e8e4dc', '#d8d0c0', '#b0a898', '#8a8278'], { z: 3 })); k0 = 0.02;
        for (const u of [0.13, 0.26, 0.39, 0.52]) R(u, u + 0.015, 0.1, 0.9, S.M(['#8a8278'], { flat: true }));
        glas(0.84, 0.92, 0.12, 0.88); tak(0.7, 0.84, 0.12, 0.88); break;
      case 'rally': glas(0.62, 0.72); tak(0.3, 0.62); glas(0.2, 0.3); R(0, 1, 0.42, 0.47, VITM); R(0, 1, 0.53, 0.58, VITM);
        E(0.46, 0.5, 0.07, 0.15, VITM); R(0.01, 0.05, 0.08, 0.92, S.M(['#5e5658', '#443e3c'], { z: 5 })); break;
      case 'buggy': R(0.3, 0.66, 0.26, 0.74, SVART); R(0.36, 0.48, 0.3, 0.46, S.M(['#5e5658'], { flat: true })); R(0.36, 0.48, 0.54, 0.7, S.M(['#5e5658'], { flat: true }));
        R(0.5, 0.54, 0.18, 0.82, S.M(['#5e5658', '#443e3c', '#2e2a2a'], { z: 5 })); R(0.27, 0.3, 0.18, 0.82, S.M(['#5e5658', '#443e3c', '#2e2a2a'], { z: 5 })); k0 = 0.3; k1 = 0.54; break;
      case 'limo': glas(0.68, 0.76); tak(0.2, 0.68); glas(0.14, 0.2); R(0.42, 0.44, 0.2, 0.8, MORK); break;
      case 'sport': glas(0.56, 0.68, 0.22, 0.78); tak(0.38, 0.56, 0.22, 0.78); glas(0.32, 0.38, 0.24, 0.76); R(0, 1, 0.46, 0.54, VITM); break;
      case 'veteran': glas(0.62, 0.7, 0.26, 0.74); tak(0.3, 0.62, 0.24, 0.76); R(0.72, 0.94, 0.48, 0.52, KR); break;
      case 'brand': glas(0.84, 0.92, 0.12, 0.88); tak(0.03, 0.82, 0.1, 0.9); R(0.08, 0.76, 0.32, 0.36, KR); R(0.08, 0.76, 0.64, 0.68, KR);
        for (let u = 0.1; u < 0.76; u += 0.07) R(u, u + 0.02, 0.36, 0.64, KR); R(0.92, 0.95, 0.3, 0.7, S.M(['#9cc8f4', '#5a90dc'], { z: 5 })); break;
      // Storlinjens fordon
      case 'stadsbuss': glas(0.91, 0.97, 0.12, 0.88); tak(0.02, 0.91, 0.1, 0.9);
        R(0.3, 0.42, 0.28, 0.72, KR); R(0.31, 0.41, 0.34, 0.4, MORK); R(0.6, 0.68, 0.34, 0.66, KR); R(0.12, 0.16, 0.4, 0.6, SVART); break;
      case 'turist': glas(0.88, 0.96, 0.12, 0.88); tak(0.03, 0.88, 0.1, 0.9); R(0.05, 0.86, 0.46, 0.54, VITM);
        R(0.2, 0.26, 0.24, 0.38, KR); R(0.55, 0.61, 0.62, 0.76, KR); break;
      case 'ledbuss': glas(0.92, 0.97, 0.12, 0.88); tak(0.02, 0.48, 0.1, 0.9); tak(0.54, 0.92, 0.1, 0.9);
        for (let u = 0.48; u < 0.54; u += 0.012) R(u, u + 0.006, 0.12, 0.88, SVART);
        R(0.2, 0.3, 0.3, 0.7, KR); R(0.68, 0.76, 0.32, 0.68, KR); break;
      case 'trailer': { const LADA = S.M(['#fff8ec', '#f0e4cc', '#d8c8ac', '#b0a088'], { z: 3 });
        R(0.01, 0.74, 0.06, 0.94, LADA); k0 = 0.01; for (let u = 0.08; u < 0.72; u += 0.08) R(u, u + 0.01, 0.1, 0.9, S.M(['#d8c8ac'], { flat: true }));
        R(0.74, 0.78, 0.3, 0.7, SVART); glas(0.89, 0.96, 0.12, 0.88); tak(0.78, 0.89, 0.12, 0.88); break; }
      case 'tank': R(0.02, 0.72, 0.1, 0.9, S.M(KROM, { z: 3 })); R(0.03, 0.71, 0.42, 0.5, VITM); k0 = 0.02;
        for (const u of [0.2, 0.45]) R(u, u + 0.02, 0.1, 0.9, S.M(['#a8a090'], { flat: true }));
        for (const u of [0.12, 0.34, 0.58]) E(u, 0.5, 0.035, 0.14, S.M(['#d8d0c0', '#a8a090'], { z: 4 }));
        R(0.72, 0.76, 0.3, 0.7, SVART); glas(0.88, 0.95, 0.12, 0.88); tak(0.76, 0.88, 0.12, 0.88); break;
      case 'sparvagn': glas(0.015, 0.05, 0.14, 0.86); glas(0.95, 0.985, 0.14, 0.86); tak(0.05, 0.95, 0.1, 0.9);
        for (const u of [0.22, 0.5, 0.78]) R(u - 0.03, u + 0.03, 0.3, 0.7, KR);
        R(0.42, 0.58, 0.46, 0.54, SVART); R(0.45, 0.47, 0.24, 0.76, SVART); R(0.53, 0.55, 0.24, 0.76, SVART); break;
      case 'pendel': glas(0.015, 0.04, 0.14, 0.86); glas(0.96, 0.985, 0.14, 0.86); tak(0.04, 0.485, 0.1, 0.9); tak(0.515, 0.96, 0.1, 0.9);
        for (let u = 0.485; u < 0.515; u += 0.01) R(u, u + 0.005, 0.12, 0.88, SVART);
        for (const u of [0.2, 0.74]) R(u - 0.03, u + 0.03, 0.3, 0.7, KR); R(0.7, 0.8, 0.46, 0.54, SVART); R(0.72, 0.73, 0.24, 0.76, SVART); R(0.77, 0.78, 0.24, 0.76, SVART); break;
      case 'godstag': { const CONT = [S.M(['#ffc890', '#f6a04a', '#d07428', '#a85a20'], { z: 3 }), S.M(['#ff9a84', '#e8604c', '#c23e3a', '#8e2a2a'], { z: 3 })];
        R(0.01, 0.7, 0.3, 0.7, SVART); k0 = 0.72;
        for (const [i, [u0, u1]] of [[0.02, 0.34], [0.36, 0.68]].entries()) { R(u0, u1, 0.1, 0.9, CONT[i]); for (let u = u0 + 0.03; u < u1 - 0.01; u += 0.04) R(u, u + 0.006, 0.12, 0.88, S.M(['#a85a20'], { flat: true })); }
        tak(0.72, 0.92, 0.1, 0.9); glas(0.92, 0.97, 0.14, 0.86); R(0.76, 0.86, 0.36, 0.64, KR); R(0.7, 0.72, 0.4, 0.6, SVART); break; }
      case 'mc': case 'moped': {
        const moped = typ === 'moped';
        R(0, 0.2, 0.3, 0.7, DK); R(0.8, 1, 0.3, 0.7, DK);
        R(0.18, 0.82, 0.2, 0.8, KAR);
        if (moped) { R(0.62, 0.76, 0.06, 0.94, KAR); R(0.04, 0.22, 0.18, 0.82, S.M(['#e8b878', '#c98e52', '#a46a3a'], { z: 3 })); } else R(0.56, 0.76, 0.26, 0.74, TAK);
        R(0.28, 0.52, 0.28, 0.72, SVART);
        E(0.4, 0.5, 0.13, 0.42, S.M(moped ? ['#e8b878', '#c98e52', '#a46a3a'] : ['#5a5268', '#3e384a', '#2a2434'], { z: 5 }));
        E(0.46, 0.5, 0.09, 0.28, S.M(moped ? ['#fff8ec', '#f0e4cc', '#d8c8ac'] : ['#ff9a84', '#e8604c', '#c23e3a'], { z: 6 }));
        R(0.74, 0.79, 0, 1, KR); R(0.95, 1, 0.38, 0.62, LJUS); R(0, 0.04, 0.38, 0.62, BAKL); break;
      }
      case 'traktor':
        R(0.04, 0.4, 0, 0.24, DK); R(0.04, 0.4, 0.76, 1, DK); for (const u of [0.1, 0.2, 0.3]) { R(u, u + 0.03, 0, 0.24, SVART); R(u, u + 0.03, 0.76, 1, SVART); }
        R(0.74, 0.92, 0.06, 0.2, DK); R(0.74, 0.92, 0.8, 0.94, DK);
        R(0.42, 1, 0.3, 0.7, KAR); R(0.95, 1, 0.36, 0.64, KR);
        R(0.06, 0.44, 0.22, 0.78, KAR); glas(0.4, 0.45, 0.26, 0.74); tak(0.08, 0.4, 0.24, 0.76);
        R(0.02, 0.38, 0.16, 0.22, MORK); R(0.02, 0.38, 0.78, 0.84, MORK); E(0.6, 0.36, 0.03, 0.07, SVART); break;
      case 'trosk': {
        R(0.5, 0.66, 0.08, 0.22, DK); R(0.5, 0.66, 0.78, 0.92, DK); R(0.08, 0.2, 0.16, 0.24, DK); R(0.08, 0.2, 0.76, 0.84, DK);
        R(0.06, 0.8, 0.22, 0.78, KAR); tak(0.1, 0.5, 0.26, 0.74); R(0.14, 0.46, 0.32, 0.68, S.M(['#fff0a0', '#e8b878', '#c98e52'], { z: 4 }));
        glas(0.6, 0.76, 0.32, 0.68); tak(0.63, 0.74, 0.35, 0.65);
        R(0.8, 1, 0, 1, S.M([ramp[1], ramp[2], ramp[3]], { z: 2 })); for (let v = 0.04; v < 1; v += 0.1) R(0.82, 0.98, v, v + 0.03, SVART); R(0.98, 1, 0, 1, KR);
        R(0.18, 0.56, 0.04, 0.1, KR); break;
      }
      case 'motorbat': case 'segel': case 'fiske': {
        PO([[0.02, 0.2], [0.66, 0.06], [0.86, 0.2], [1, 0.5], [0.86, 0.8], [0.66, 0.94], [0.02, 0.8]], KAR);
        PO([[0.07, 0.32], [0.62, 0.22], [0.8, 0.34], [0.88, 0.5], [0.8, 0.66], [0.62, 0.78], [0.07, 0.68]], S.M(['#e8b878', '#c98e52', '#a46a3a'], { z: 2 }));
        if (typ === 'motorbat') { glas(0.56, 0.63, 0.24, 0.76); R(0.2, 0.32, 0.3, 0.7, VITM); R(0.36, 0.48, 0.3, 0.7, VITM); R(0, 0.06, 0.38, 0.62, SVART); }
        if (typ === 'segel') { E(0.58, 0.5, 0.03, 0.1, KR); R(0.14, 0.58, 0.47, 0.53, KR); PO([[0.56, 0.44], [0.12, 0.54], [0.2, 0.84]], VITM); PO([[0.6, 0.44], [0.94, 0.5], [0.64, 0.6]], VITM); }
        if (typ === 'fiske') { R(0.44, 0.7, 0.24, 0.76, VITM); glas(0.64, 0.7, 0.28, 0.72); tak(0.46, 0.64, 0.28, 0.72); E(0.2, 0.5, 0.08, 0.24, S.M(['#7cc05a', '#4f9a44', '#336e34'], { z: 3 }));
          for (const v of [0.26, 0.74]) E(0.32, v, 0.025, 0.07, S.M(['#ffc890', '#f6a04a', '#d07428'], { z: 4 })); }
        break;
      }
      case 'flyg': {
        const VING = S.M(['#f0e4cc', '#d8c8ac', '#b0a088', '#8a8278'], { z: 1 }), BLA = S.M(RAMP.bla, { z: 4 });
        PO([[0.6, 0.44], [0.44, 0.02], [0.36, 0.02], [0.44, 0.44]], VING); PO([[0.6, 0.56], [0.44, 0.98], [0.36, 0.98], [0.44, 0.56]], VING);
        PO([[0.15, 0.46], [0.06, 0.24], [0.0, 0.24], [0.04, 0.46]], VING); PO([[0.15, 0.54], [0.06, 0.76], [0.0, 0.76], [0.04, 0.54]], VING);
        R(0.5, 0.58, 0.18, 0.26, KR); R(0.5, 0.58, 0.74, 0.82, KR); R(0.5, 0.515, 0.19, 0.25, SVART); R(0.5, 0.515, 0.75, 0.81, SVART);
        PO([[0.02, 0.44], [0.9, 0.42], [0.97, 0.45], [1, 0.5], [0.97, 0.55], [0.9, 0.58], [0.02, 0.56]], KAR);
        tak(0.06, 0.88, 0.46, 0.52); R(0.08, 0.86, 0.52, 0.54, BLA); glas(0.9, 0.95, 0.45, 0.55); R(0, 0.1, 0.48, 0.52, BLA); break;
      }
      default: glas(0.62, 0.72); tak(0.3, 0.62); glas(0.2, 0.3);
    }
    // vanliga bilar: sidorutor mellan taket och karossen, motorhuv och baklucka med skarvar, lyktor, backspeglar och blänk
    if (['pickup', 'kombi', 'mini', 'taxi', 'rally', 'limo', 'sport'].includes(typ)) {
      const f0 = k1 + 0.05, SR = S.M([typ === 'limo' ? '#3e3c58' : '#5a9ac4'], { flat: true });
      R(k0 + 0.02, k1 - 0.05, 0.15, 0.2, SR); R(k0 + 0.02, k1 - 0.05, 0.8, 0.85, SR);
      const mitt = (k0 + k1) / 2 - 0.02; R(mitt, mitt + 0.028, 0.15, 0.2, KAR); R(mitt, mitt + 0.028, 0.8, 0.85, KAR);
      R(f0, f0 + 0.02, 0.2, 0.8, FOG); R(f0 + 0.03, 0.95, 0.28, 0.31, FOG); R(f0 + 0.03, 0.95, 0.69, 0.72, FOG); R(f0 + 0.05, 0.9, 0.33, 0.38, BLANK);
      if (k0 > 0.12 && typ !== 'pickup') R(k0 - 0.045, k0 - 0.02, 0.2, 0.8, FOG);
      R(0.93, 0.985, 0.11, 0.24, LJUS); R(0.93, 0.985, 0.76, 0.89, LJUS); R(0.97, 1, 0.32, 0.68, KR);
      if (typ !== 'rally' && typ !== 'taxi') R(k0 + 0.1, k1 - 0.16, 0.26, 0.31, BLANK);
      if (typ === 'kombi') { R(0.14, 0.58, 0.24, 0.27, KR); R(0.14, 0.58, 0.73, 0.76, KR); }
      if (typ === 'taxi') for (let u = 0.32; u < 0.6; u += 0.08) { R(u, u + 0.03, 0.2, 0.25, SVART); R(u, u + 0.03, 0.75, 0.8, SVART); }
      if (typ === 'pickup') { const HO = S.M(['#fff0a0', '#e2c27e', '#c8a062'], { z: 4 }); R(0.07, 0.19, 0.24, 0.52, HO); R(0.21, 0.33, 0.48, 0.78, HO); R(0.125, 0.14, 0.24, 0.52, S.M(['#a07c48'], { flat: true })); R(0.265, 0.28, 0.48, 0.78, S.M(['#a07c48'], { flat: true })); }
    } else if (['buss', 'skap', 'glass', 'last', 'brand', 'stadsbuss', 'turist', 'ledbuss', 'trailer', 'tank', 'sparvagn', 'pendel', 'godstag'].includes(typ)) {
      // stora fordon: takets längsgående ribbor, blänk längs överkanten, takluckor med ram och lyktor
      const hytt = { last: [0.72, 0.82], trailer: [0.8, 0.88], tank: [0.78, 0.87], godstag: [0.74, 0.9] }[typ];
      const [a, b] = hytt || [0.06, 0.7]; R(a, b, 0.17, 0.21, BLANK); if (!hytt) { R(a, k1 - 0.14, 0.24, 0.265, FOG); R(a, k1 - 0.14, 0.76, 0.785, FOG); }
      if (['stadsbuss', 'ledbuss', 'sparvagn', 'pendel', 'buss', 'turist'].includes(typ)) for (let u = 0.09; u < 0.86; u += lang ? 0.11 : 0.2) { R(u, u + 0.012, 0.12, 0.17, FOG); R(u, u + 0.012, 0.83, 0.88, FOG); }
      if (typ === 'stadsbuss' || typ === 'ledbuss') { const L2 = S.M(['#8a8278'], { flat: true }); for (const u of [0.63, 0.66, 0.69, 0.72]) R(u, u + 0.006, 0.38, 0.62, L2); }
      if (typ === 'trailer') { const RD = S.M(['#e8604c'], { flat: true }); PO([[0.14, 0.12], [0.2, 0.12], [0.3, 0.88], [0.24, 0.88]], RD); PO([[0.22, 0.12], [0.24, 0.12], [0.34, 0.88], [0.32, 0.88]], S.M(['#ff9a84'], { flat: true })); }
      R(0.965, 1, 0.12, 0.26, LJUS); R(0.965, 1, 0.74, 0.88, LJUS);
      if (typ === 'skap') { const BM = S.M([B.farg === 'turkos' ? '#3d6cb8' : '#a46a3a'], { flat: true }); E(0.36, 0.5, 0.075, 0.13, BM); E(0.35, 0.47, 0.03, 0.05, VITM); R(0.6, 0.66, 0.38, 0.62, KR); }
    }
    // backspeglarna sticker ut vid vindrutan
    if (!egen && !lang && !['buggy', 'veteran', 'buss'].includes(typ)) { const u = k1 - 0.02; R(u - 0.05, u, 0, kv + 0.02, KAR); R(u - 0.05, u, 0.98 - kv, 1, KAR); }
    if (typ === 'veteran') { E(0.96, 0.3, 0.035, 0.07, LJUS); E(0.96, 0.7, 0.035, 0.07, LJUS); for (const u of [0.76, 0.82, 0.88]) { R(u, u + 0.015, 0.26, 0.42, FOG); R(u, u + 0.015, 0.58, 0.74, FOG); } E(0.04, 0.5, 0.04, 0.16, DK); }
    if (!egen) { R(0, 0.025, kv + 0.04, kv + 0.17, BAKL); R(0, 0.025, 0.83 - kv, 0.96 - kv, BAKL); }
    // sidan mot betraktaren: fronten (ner) eller högersidan (höger), med fönster, hjul och lyktor
    if (egen) { /* ingen sida: formen ovan räcker */ } else if (ner) {
      const [xa] = P(0, kv), [xb] = P(0, 1 - kv), y0 = 1 + Lg;
      S.rect(Math.round(xa) + 1, y0, Math.round(xb - xa) - 2, SID, SIDA);
      S.rect(Math.round(xa) + 2, y0, 3, 1, LJUS); S.rect(Math.round(xb) - 5, y0, 3, 1, LJUS);
      S.rect(Math.round(xa + (xb - xa) / 2) - 3, y0 + 1, 6, 1, MORK);
      S.rect(Math.round(xa) - 1, y0 + 1, 3, SID - 1, DK); S.rect(Math.round(xb) - 2, y0 + 1, 3, SID - 1, DK);
    } else {
      const y0 = 1 + Br - Math.round(kv * Br);
      S.rect(2, y0, Lg - 2, SID, SIDA);
      if (k1 > k0 && typ !== 'buggy') S.rect(Math.round(1 + k0 * Lg) + 1, y0, Math.max(2, Math.round((k1 - k0) * Lg) - 2), 1, SGL);
      for (const hu of hjul) { const hx = Math.round(1 + (hu - hl / 2) * Lg); S.rect(hx, y0 + 1, Math.round(hl * Lg), SID, DK); S.rect(hx + 1, y0 + 2, Math.max(1, Math.round(hl * Lg) - 2), 1, FG); }
      S.rect(Lg - 1, y0, 2, 1, LJUS); S.rect(1, y0, 1, 1, BAKL);
    }
    const Pix = S.render();
    // rutornas sneda reflexer
    const gb = H2((typ === 'limo' ? MORKT_GLAS : GLAS)[1]), gl = H2((typ === 'limo' ? MORKT_GLAS : GLAS)[0]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (S.get(x, y) === GL && Pix.get(x, y) === gb && (x + y * (ner ? 1 : 1)) % 7 < 2) Pix.px(x, y, gl);
    const mask = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const m = S.get(i % w, (i / w) | 0);
      mask[i] = !m ? 0 : m === GL ? 2 : m === DK ? 3 : m === KAR || m === TAK ? 1 : 4;
    }
    return { c: Pix.canvas(), w, h, mask, L: Lg, B: Br };
  });
}
