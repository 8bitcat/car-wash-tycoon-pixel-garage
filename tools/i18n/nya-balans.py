# Översättningar för balansrundan (23 dec 2026). Kör: python tools/i18n/nya-balans.py && node tools/i18n-lagg.mjs tools/i18n/nya-balans.json
# Ordning: de fr es it pt nl da nb fi pl tr id ms
import json, os
K = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']
T = {
"A good start for new car wash owners. It is always in the Shop.": [
 "Ein guter Start für neue Waschanlagen-Besitzer. Das Paket gibt es immer im Shop.",
 "Un bon départ pour les nouveaux propriétaires. Le pack reste toujours dans la boutique.",
 "Un buen comienzo para nuevos dueños. El paquete está siempre en la tienda.",
 "Un buon inizio per i nuovi proprietari. Il pacchetto è sempre nel negozio.",
 "Um bom começo para novos donos de lava-rápido. O pacote está sempre na loja.",
 "Een goede start voor nieuwe eigenaren. Het pakket staat altijd in de winkel.",
 "En god start for nye ejere af en bilvask. Pakken er altid i butikken.",
 "En god start for nye eiere av bilvask. Pakken er alltid i butikken.",
 "Hyvä alku uusille pesulan omistajille. Paketti on aina kaupassa.",
 "Dobry start dla nowych właścicieli myjni. Pakiet jest zawsze w sklepie.",
 "Yeni oto yıkama sahipleri için iyi bir başlangıç. Paket her zaman mağazada.",
 "Awal yang baik untuk pemilik baru. Paket ini selalu ada di toko.",
 "Permulaan yang baik untuk pemilik baharu. Pakej ini sentiasa ada di kedai."],
"Gifts taken: {0} · +{1}% coins": [
 "Geschenke: {0} · +{1}% Münzen", "Cadeaux pris : {0} · +{1} % pièces", "Regalos: {0} · +{1} % monedas", "Regali presi: {0} · +{1}% monete",
 "Presentes: {0} · +{1}% moedas", "Cadeaus: {0} · +{1}% munten", "Gaver hentet: {0} · +{1} % mønter", "Gaver hentet: {0} · +{1} % mynter",
 "Lahjoja: {0} · +{1} % kolikoita", "Prezenty: {0} · +{1}% monet", "Hediyeler: {0} · +%{1} jeton", "Hadiah diambil: {0} · +{1}% koin", "Hadiah diambil: {0} · +{1}% syiling"],
"A new gift waits every day you open the car wash. The bonus grows with every gift and never goes down.": [
 "Jeden Tag, an dem du die Waschanlage öffnest, wartet ein neues Geschenk. Der Bonus wächst mit jedem Geschenk und sinkt nie.",
 "Un nouveau cadeau t'attend chaque jour où tu ouvres la station. Le bonus grandit à chaque cadeau et ne baisse jamais.",
 "Cada día que abres el lavadero te espera un regalo nuevo. El bono crece con cada regalo y nunca baja.",
 "Ogni giorno che apri l'autolavaggio ti aspetta un nuovo regalo. Il bonus cresce con ogni regalo e non scende mai.",
 "Um novo presente espera a cada dia em que você abre o lava-rápido. O bônus cresce a cada presente e nunca diminui.",
 "Elke dag dat je de wasstraat opent, ligt er een nieuw cadeau klaar. De bonus groeit met elk cadeau en gaat nooit omlaag.",
 "En ny gave venter hver dag, du åbner bilvasken. Bonussen vokser med hver gave og falder aldrig.",
 "En ny gave venter hver dag du åpner bilvasken. Bonusen vokser med hver gave og går aldri ned.",
 "Uusi lahja odottaa joka päivä, kun avaat pesulan. Bonus kasvaa jokaisesta lahjasta eikä koskaan laske.",
 "Nowy prezent czeka każdego dnia, gdy otwierasz myjnię. Bonus rośnie z każdym prezentem i nigdy nie spada.",
 "Oto yıkamayı açtığın her gün yeni bir hediye bekler. Bonus her hediyeyle büyür ve asla azalmaz.",
 "Hadiah baru menunggu setiap hari kamu membuka tempat cuci. Bonus bertambah dengan setiap hadiah dan tidak pernah turun.",
 "Hadiah baharu menanti setiap hari anda membuka pusat cuci. Bonus bertambah dengan setiap hadiah dan tidak pernah turun."],
}
ut = {}
for en, v in T.items():
    assert len(v) == 13, en
    ut[en] = dict(zip(K, v))
json.dump(ut, open(os.path.join(os.path.dirname(__file__), 'nya-balans.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(ut), 'texter')
