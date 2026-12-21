// Car Wash Tycoon – stamkunderna (rapporten ns4): tio namngivna kunder, två per plats, som kommer tillbaka med sin egen
// bil och samma förare. Varje besök räknas, nivån (1–5) stiger med besöken och ger mer dricks, och de har en egen sida
// sist i Bilboken. En stamkund kommer högst en gång per speldag.
import { S, spara } from './lager.js';

export const STAM = [
  { namn: 'Doris', modell: 1, plats: 0 }, { namn: 'Gösta', modell: 0, plats: 0 },
  { namn: 'Yusuf', modell: 3, plats: 1 }, { namn: 'Elsa', modell: 5, plats: 1 },
  { namn: 'Berit', modell: 7, plats: 2 }, { namn: 'Lisen', modell: 6, plats: 2 },
  { namn: 'Ronja', modell: 8, plats: 3 }, { namn: 'Tim', modell: 9, plats: 3 },
  { namn: 'Viktor', modell: 10, plats: 4 }, { namn: 'Max', modell: 11, plats: 4 },
];
export const STAM_NIVA = [1, 4, 10, 20, 35];         // besök som behövs för nivå 1–5
export const STAM_DRICKS = 0.1;                      // extra dricks per nivå, som andel av priset
const STAM_FRAN = 12, STAM_CHANS = 0.08;             // från tvättad bil 12, och så ofta en ny kund är en stamkund
export const stamFro = (i) => 5000 + i * 13;         // förarens utseende (samma varje gång)
export const stamBesokt = (i) => (S.stam[i]?.besok || 0);
export const stamNiva = (i) => STAM_NIVA.filter((n) => stamBesokt(i) >= n).length;
export const stamKanda = () => STAM.filter((_, i) => stamBesokt(i) > 0).length;
// en stamkund som kan komma nu: platsens, inte redan i dag och inte redan på väg
export function stamKommer(bilar) {
  if (S.tvattade < STAM_FRAN || Math.random() > STAM_CHANS) return null;
  const ok = STAM.map((_, i) => i).filter((i) => STAM[i].plats === S.plats && (S.stam[i]?.dag ?? -1) !== S.dag.n && !bilar.some((b) => b.stam === i));
  return ok.length ? ok[Math.floor(Math.random() * ok.length)] : null;
}
// stamkunden har betalat: besöket räknas. Svarar med nivån efteråt och om den steg.
export function stamBesok(i) {
  const fore = stamNiva(i), s = (S.stam[i] ||= { besok: 0, dag: -1 });
  s.besok++; s.dag = S.dag.n; spara();
  const niva = stamNiva(i);
  return { niva, upp: niva > fore, forsta: s.besok === 1 };
}
