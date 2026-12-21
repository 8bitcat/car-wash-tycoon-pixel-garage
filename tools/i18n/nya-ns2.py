# Översättningar för Kalkyleraren i nivåer (rapporten ns2). Kör: python tools/i18n/nya-ns2.py && node tools/i18n-lagg.mjs tools/i18n/nya-ns2.json
# Ordning: de fr es it pt nl da nb fi pl tr id ms
import json, os, re
K = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']
HIT = os.path.dirname(__file__)
# den gamla texten om Kalkyleraren finns redan översatt: nivåmeningen läggs till efter den
GAMMAL = "Hire a calculator who works out which hall is the bottleneck. She shows it on the map and in the halls, and walks over with her notepad."
def gammal(k):
    for rad in open(os.path.join(HIT, '..', '..', 'js', 'i18n', k + '.js'), encoding='utf8'):
        m = re.match(r'\s*("(?:[^"\\]|\\.)*")\s*:\s*("(?:[^"\\]|\\.)*"),?\s*$', rad)
        if m and json.loads(m.group(1)) == GAMMAL: return json.loads(m.group(2))
    raise SystemExit('saknar gammal text i ' + k)
NIVA = [
 "Stufe 2: Ein Pfeil zeigt auf den Kauf, der die meisten Autos pro Münze bringt. Stufe 3: Sie rechnet aus, wann sich ein Vorarbeiter lohnt.",
 "Niveau 2 : une flèche montre l'achat qui rapporte le plus de voitures par pièce. Niveau 3 : elle calcule quand un contremaître est rentable.",
 "Nivel 2: una flecha señala la compra que da más coches por moneda. Nivel 3: calcula cuándo sale a cuenta un capataz.",
 "Livello 2: una freccia indica l'acquisto che dà più auto per moneta. Livello 3: calcola quando un caposquadra conviene.",
 "Nível 2: uma seta aponta a compra que dá mais carros por moeda. Nível 3: ela calcula quando um encarregado compensa.",
 "Niveau 2: een pijl wijst de aankoop aan die de meeste auto's per munt oplevert. Niveau 3: ze rekent uit wanneer een voorman loont.",
 "Niveau 2: en pil peger på det køb, der giver flest biler pr. mønt. Niveau 3: hun regner ud, hvornår en værkfører kan betale sig.",
 "Nivå 2: en pil peker på kjøpet som gir flest biler per mynt. Nivå 3: hun regner ut når en formann lønner seg.",
 "Taso 2: nuoli osoittaa oston, joka tuo eniten autoja kolikkoa kohden. Taso 3: hän laskee, milloin työnjohtaja kannattaa.",
 "Poziom 2: strzałka wskazuje zakup, który daje najwięcej aut na monetę. Poziom 3: wylicza, kiedy brygadzista się opłaca.",
 "Seviye 2: bir ok, jeton başına en çok araba getiren alımı gösterir. Seviye 3: bir ustabaşının ne zaman kâra geçtiğini hesaplar.",
 "Level 2: panah menunjuk pembelian yang memberi mobil terbanyak per koin. Level 3: dia menghitung kapan mandor menguntungkan.",
 "Tahap 2: anak panah menunjuk pembelian yang memberi kereta paling banyak bagi setiap syiling. Tahap 3: dia mengira bila mandur berbaloi."]
T = {
GAMMAL + " Level 2: an arrow points at the purchase that gives the most cars per coin. Level 3: she works out when a foreman pays off.":
  [gammal(k) + ' ' + n for k, n in zip(K, NIVA)],
"The Calculator now points at the best buy with an arrow.": [
 "Die Kalkulatorin zeigt jetzt mit einem Pfeil auf den besten Kauf.",
 "La calculatrice montre maintenant le meilleur achat avec une flèche.",
 "La calculadora ahora señala la mejor compra con una flecha.",
 "La calcolatrice ora indica l'acquisto migliore con una freccia.",
 "A calculista agora aponta a melhor compra com uma seta.",
 "De calculator wijst nu met een pijl de beste aankoop aan.",
 "Kalkulatøren peger nu på det bedste køb med en pil.",
 "Kalkulatøren peker nå på det beste kjøpet med en pil.",
 "Laskija osoittaa nyt parhaan oston nuolella.",
 "Kalkulatorka wskazuje teraz strzałką najlepszy zakup.",
 "Hesapçı artık en iyi alımı bir okla gösteriyor.",
 "Penghitung sekarang menunjuk pembelian terbaik dengan panah.",
 "Pengira kini menunjuk pembelian terbaik dengan anak panah."],
"The Calculator now works out when a foreman pays off. Look in the halls.": [
 "Die Kalkulatorin rechnet jetzt aus, wann sich ein Vorarbeiter lohnt. Schau in die Hallen.",
 "La calculatrice calcule maintenant quand un contremaître est rentable. Regarde dans les halls.",
 "La calculadora ahora calcula cuándo sale a cuenta un capataz. Mira en las naves.",
 "La calcolatrice ora calcola quando un caposquadra conviene. Guarda nei capannoni.",
 "A calculista agora calcula quando um encarregado compensa. Veja nos galpões.",
 "De calculator rekent nu uit wanneer een voorman loont. Kijk in de hallen.",
 "Kalkulatøren regner nu ud, hvornår en værkfører kan betale sig. Kig i hallerne.",
 "Kalkulatøren regner nå ut når en formann lønner seg. Se i hallene.",
 "Laskija laskee nyt, milloin työnjohtaja kannattaa. Katso halleihin.",
 "Kalkulatorka wylicza teraz, kiedy brygadzista się opłaca. Zajrzyj do hal.",
 "Hesapçı artık bir ustabaşının ne zaman kâra geçtiğini hesaplıyor. Salonlara bak.",
 "Penghitung sekarang menghitung kapan mandor menguntungkan. Lihat di aula.",
 "Pengira kini mengira bila mandur berbaloi. Lihat di dewan."],
"Best buy: +{0} cars an hour": [
 "Bester Kauf: +{0} Autos pro Stunde", "Meilleur achat : +{0} voitures par heure", "Mejor compra: +{0} coches por hora",
 "Acquisto migliore: +{0} auto all'ora", "Melhor compra: +{0} carros por hora", "Beste aankoop: +{0} auto's per uur",
 "Bedste køb: +{0} biler i timen", "Beste kjøp: +{0} biler i timen", "Paras osto: +{0} autoa tunnissa",
 "Najlepszy zakup: +{0} aut na godzinę", "En iyi alım: saatte +{0} araba", "Pembelian terbaik: +{0} mobil per jam", "Pembelian terbaik: +{0} kereta sejam"],
"Calculator: the foreman pays for himself in under an hour away.": [
 "Kalkulatorin: Der Vorarbeiter hat seinen Lohn in unter einer Stunde Abwesenheit drin.",
 "Calculatrice : le contremaître est rentabilisé en moins d'une heure d'absence.",
 "Calculadora: el capataz se paga solo en menos de una hora fuera.",
 "Calcolatrice: il caposquadra si ripaga in meno di un'ora di assenza.",
 "Calculista: o encarregado se paga em menos de uma hora fora.",
 "Calculator: de voorman verdient zichzelf terug in minder dan een uur weg.",
 "Kalkulatør: værkføreren tjener sin løn ind på under en time væk.",
 "Kalkulatør: formannen tjener inn lønnen sin på under en time borte.",
 "Laskija: työnjohtaja maksaa itsensä alle tunnin poissaolossa.",
 "Kalkulatorka: brygadzista zwraca się w mniej niż godzinę nieobecności.",
 "Hesapçı: ustabaşı bir saatten kısa sürede kendini amorti eder.",
 "Penghitung: mandor balik modal dalam kurang dari sejam kamu pergi.",
 "Pengira: mandur pulang modal dalam masa kurang sejam anda tiada."],
"Calculator: the foreman pays for himself after about an hour away.": [
 "Kalkulatorin: Der Vorarbeiter hat seinen Lohn nach etwa einer Stunde Abwesenheit drin.",
 "Calculatrice : le contremaître est rentabilisé après environ une heure d'absence.",
 "Calculadora: el capataz se paga solo tras una hora fuera, más o menos.",
 "Calcolatrice: il caposquadra si ripaga dopo circa un'ora di assenza.",
 "Calculista: o encarregado se paga depois de cerca de uma hora fora.",
 "Calculator: de voorman verdient zichzelf terug na ongeveer een uur weg.",
 "Kalkulatør: værkføreren tjener sin løn ind efter omkring en time væk.",
 "Kalkulatør: formannen tjener inn lønnen sin etter omtrent en time borte.",
 "Laskija: työnjohtaja maksaa itsensä noin tunnin poissaolon jälkeen.",
 "Kalkulatorka: brygadzista zwraca się po około godzinie nieobecności.",
 "Hesapçı: ustabaşı yaklaşık bir saat sonra kendini amorti eder.",
 "Penghitung: mandor balik modal setelah sekitar sejam kamu pergi.",
 "Pengira: mandur pulang modal selepas kira-kira sejam anda tiada."],
"Calculator: the foreman pays for himself after about {0} hours away.": [
 "Kalkulatorin: Der Vorarbeiter hat seinen Lohn nach etwa {0} Stunden Abwesenheit drin.",
 "Calculatrice : le contremaître est rentabilisé après environ {0} heures d'absence.",
 "Calculadora: el capataz se paga solo tras unas {0} horas fuera.",
 "Calcolatrice: il caposquadra si ripaga dopo circa {0} ore di assenza.",
 "Calculista: o encarregado se paga depois de cerca de {0} horas fora.",
 "Calculator: de voorman verdient zichzelf terug na ongeveer {0} uur weg.",
 "Kalkulatør: værkføreren tjener sin løn ind efter omkring {0} timer væk.",
 "Kalkulatør: formannen tjener inn lønnen sin etter omtrent {0} timer borte.",
 "Laskija: työnjohtaja maksaa itsensä noin {0} tunnin poissaolon jälkeen.",
 "Kalkulatorka: brygadzista zwraca się po około {0} godz. nieobecności.",
 "Hesapçı: ustabaşı yaklaşık {0} saat sonra kendini amorti eder.",
 "Penghitung: mandor balik modal setelah sekitar {0} jam kamu pergi.",
 "Pengira: mandur pulang modal selepas kira-kira {0} jam anda tiada."],
}
ut = {en: dict(zip(K, v)) for en, v in T.items()}
for en, v in T.items(): assert len(v) == 13, en
json.dump(ut, open(os.path.join(HIT, 'nya-ns2.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(ut), 'texter')
