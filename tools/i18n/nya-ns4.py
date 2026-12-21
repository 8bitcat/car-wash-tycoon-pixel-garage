# Översättningar för stamkunderna (rapporten ns4). Kör: python tools/i18n/nya-ns4.py && node tools/i18n-lagg.mjs tools/i18n/nya-ns4.json
# Ordning: de fr es it pt nl da nb fi pl tr id ms
import json, os
K = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']
T = {
"A new regular!": ["Ein neuer Stammkunde!", "Un nouvel habitué !", "¡Un cliente habitual nuevo!", "Un nuovo cliente abituale!", "Um novo cliente fiel!", "Een nieuwe vaste klant!",
 "En ny stamkunde!", "En ny stamkunde!", "Uusi kanta-asiakas!", "Nowy stały klient!", "Yeni bir müdavim!", "Pelanggan tetap baru!", "Pelanggan tetap baharu!"],
"{0} liked the wash and will come back with the {1}. Every visit gives more tips. {0} now has a page in the Car Book.": [
 "{0} mochte die Wäsche und kommt mit dem {1} wieder. Jeder Besuch bringt mehr Trinkgeld. {0} hat jetzt eine Seite im Autobuch.",
 "{0} a aimé le lavage et reviendra avec sa {1}. Chaque visite donne plus de pourboire. {0} a maintenant une page dans le Livre des voitures.",
 "A {0} le gustó el lavado y volverá con su {1}. Cada visita da más propina. {0} ya tiene una página en el Libro de coches.",
 "A {0} è piaciuto il lavaggio e tornerà con la sua {1}. Ogni visita dà più mance. {0} ora ha una pagina nel Libro delle auto.",
 "{0} gostou da lavagem e vai voltar com o {1}. Cada visita dá mais gorjeta. {0} agora tem uma página no Livro de carros.",
 "{0} vond de wasbeurt fijn en komt terug met de {1}. Elk bezoek geeft meer fooi. {0} heeft nu een pagina in het Autoboek.",
 "{0} kunne lide vasken og kommer tilbage med sin {1}. Hvert besøg giver mere drikkepenge. {0} har nu en side i Bilbogen.",
 "{0} likte vasken og kommer tilbake med sin {1}. Hvert besøk gir mer tips. {0} har nå en side i Bilboka.",
 "{0} piti pesusta ja tulee takaisin autollaan ({1}). Jokainen käynti tuo enemmän tippiä. {0} sai oman sivun Autokirjaan.",
 "{0} polubił(a) mycie i wróci ze swoim autem ({1}). Każda wizyta daje więcej napiwków. {0} ma teraz stronę w Księdze aut.",
 "{0} yıkamayı sevdi ve {1} ile geri gelecek. Her ziyaret daha çok bahşiş verir. {0} artık Araba Kitabı'nda bir sayfaya sahip.",
 "{0} suka cuciannya dan akan kembali dengan {1}. Setiap kunjungan memberi lebih banyak tip. {0} sekarang punya halaman di Buku Mobil.",
 "{0} suka cucian itu dan akan kembali dengan {1}. Setiap lawatan memberi lebih banyak tip. {0} kini ada halaman dalam Buku Kereta."],
"{0} is a level {1} regular: +{2}% tips!": [
 "{0} ist Stammkunde Stufe {1}: +{2} % Trinkgeld!", "{0} est un habitué niveau {1} : +{2} % de pourboire !", "¡{0} es cliente habitual de nivel {1}: +{2} % de propina!",
 "{0} è un cliente abituale di livello {1}: +{2}% di mance!", "{0} é cliente fiel nível {1}: +{2}% de gorjeta!", "{0} is vaste klant niveau {1}: +{2}% fooi!",
 "{0} er stamkunde niveau {1}: +{2} % drikkepenge!", "{0} er stamkunde nivå {1}: +{2} % tips!", "{0} on tason {1} kanta-asiakas: +{2} % tippiä!",
 "{0} to stały klient poziomu {1}: +{2}% napiwków!", "{0} artık {1}. seviye müdavim: +%{2} bahşiş!", "{0} pelanggan tetap level {1}: +{2}% tip!", "{0} pelanggan tetap tahap {1}: +{2}% tip!"],
"{0} is back with the {1}!": [
 "{0} ist wieder da mit dem {1}!", "{0} est de retour avec sa {1} !", "¡{0} ha vuelto con su {1}!", "{0} è tornato con la sua {1}!", "{0} voltou com o {1}!", "{0} is terug met de {1}!",
 "{0} er tilbage med sin {1}!", "{0} er tilbake med sin {1}!", "{0} on taas täällä ({1})!", "{0} wraca ({1})!", "{0}, {1} ile geri döndü!", "{0} kembali dengan {1}!", "{0} kembali dengan {1}!"],
"Regulars": ["Stammkunden", "Habitués", "Clientes habituales", "Clienti abituali", "Clientes fiéis", "Vaste klanten", "Stamkunder", "Stamkunder", "Kanta-asiakkaat", "Stali klienci", "Müdavimler", "Pelanggan tetap", "Pelanggan tetap"],
"+{0}% tips": ["+{0} % Trinkgeld", "+{0} % pourboire", "+{0} % propina", "+{0}% mance", "+{0}% gorjeta", "+{0}% fooi", "+{0} % drikkepenge", "+{0} % tips", "+{0} % tippiä", "+{0}% napiwków", "+%{0} bahşiş", "+{0}% tip", "+{0}% tip"],
"Comes to {0}": ["Kommt nach {0}", "Vient à {0}", "Viene a {0}", "Viene a {0}", "Vem a {0}", "Komt naar {0}", "Kommer til {0}", "Kommer til {0}", "Tulee: {0}", "Przyjeżdża: {0}", "Gelir: {0}", "Datang ke {0}", "Datang ke {0}"],
"Regulars come back with their own car. Every visit raises the level: +10% tips per level.": [
 "Stammkunden kommen mit ihrem eigenen Auto wieder. Jeder Besuch hebt die Stufe: +10 % Trinkgeld pro Stufe.",
 "Les habitués reviennent avec leur propre voiture. Chaque visite augmente le niveau : +10 % de pourboire par niveau.",
 "Los clientes habituales vuelven con su propio coche. Cada visita sube el nivel: +10 % de propina por nivel.",
 "I clienti abituali tornano con la propria auto. Ogni visita alza il livello: +10% di mance per livello.",
 "Clientes fiéis voltam com o próprio carro. Cada visita sobe o nível: +10% de gorjeta por nível.",
 "Vaste klanten komen terug met hun eigen auto. Elk bezoek verhoogt het niveau: +10% fooi per niveau.",
 "Stamkunder kommer tilbage i deres egen bil. Hvert besøg hæver niveauet: +10 % drikkepenge pr. niveau.",
 "Stamkunder kommer tilbake med sin egen bil. Hvert besøk øker nivået: +10 % tips per nivå.",
 "Kanta-asiakkaat palaavat omalla autollaan. Jokainen käynti nostaa tasoa: +10 % tippiä tasoa kohden.",
 "Stali klienci wracają swoim autem. Każda wizyta podnosi poziom: +10% napiwków za poziom.",
 "Müdavimler kendi arabalarıyla geri gelir. Her ziyaret seviyeyi artırır: seviye başına +%10 bahşiş.",
 "Pelanggan tetap kembali dengan mobil sendiri. Setiap kunjungan menaikkan level: +10% tip per level.",
 "Pelanggan tetap kembali dengan kereta sendiri. Setiap lawatan menaikkan tahap: +10% tip setiap tahap."],
}
ut = {en: dict(zip(K, v)) for en, v in T.items()}
for en, v in T.items(): assert len(v) == 13, en
json.dump(ut, open(os.path.join(os.path.dirname(__file__), 'nya-ns4.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(ut), 'texter')
