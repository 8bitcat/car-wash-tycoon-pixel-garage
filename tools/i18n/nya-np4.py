# Översättningar för Bussdepån (rapporten np4, 1.0.1). Kör: python tools/i18n/nya-np4.py && node tools/i18n-lagg.mjs tools/i18n/nya-np4.json
# Skriver också köpets namn och text (högst 30/45 tecken) till tools/i18n/butik-<id>.json för App Store Connect.
# Ordning: de fr es it pt nl da nb fi pl tr id ms
import json, os
K = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']
T = {
"Bus Depot": ["Busdepot", "Dépôt de bus", "Cochera de autobuses", "Deposito autobus", "Garagem de ônibus", "Busremise", "Busdepot", "Bussdepot", "Bussivarikko", "Zajezdnia autobusowa", "Otobüs garajı", "Depo bus", "Depoh bas"],
"The Bus line at level 2 at every place, plus a fourth bus washer: buses are washed 50% faster.": [
 "Die Buslinie auf Stufe 2 an jedem Ort und ein vierter Buswäscher: Busse werden 50 % schneller gewaschen.",
 "La ligne de bus au niveau 2 partout, plus un quatrième laveur de bus : les bus sont lavés 50 % plus vite.",
 "La línea de autobuses en nivel 2 en todos los lugares y un cuarto lavador de autobuses: los autobuses se lavan un 50 % más rápido.",
 "La linea autobus al livello 2 in ogni luogo e un quarto lavatore di autobus: gli autobus vengono lavati il 50% più in fretta.",
 "A linha de ônibus no nível 2 em todos os lugares e um quarto lavador de ônibus: os ônibus são lavados 50% mais rápido.",
 "De buslijn op niveau 2 op elke plek, plus een vierde buswasser: bussen worden 50% sneller gewassen.",
 "Buslinjen på niveau 2 alle steder og en fjerde busvasker: busserne vaskes 50 % hurtigere.",
 "Busslinjen på nivå 2 på alle steder og en fjerde bussvasker: bussene vaskes 50 % raskere.",
 "Bussilinja tasolla 2 kaikissa paikoissa ja neljäs bussinpesijä: bussit pestään 50 % nopeammin.",
 "Linia autobusowa na poziomie 2 w każdym miejscu i czwarty myjący autobusy: autobusy myte są o 50% szybciej.",
 "Her yerde 2. seviyede otobüs hattı ve dördüncü bir otobüs yıkayıcı: otobüsler %50 daha hızlı yıkanır.",
 "Jalur bus di level 2 di setiap tempat dan pencuci bus keempat: bus dicuci 50% lebih cepat.",
 "Laluan bas pada tahap 2 di setiap tempat dan pencuci bas keempat: bas dicuci 50% lebih pantas."],
}
IAP = {  # [namn ≤30, text ≤45]
 'de': ["Busdepot", "Buslinie Stufe 2 und ein 4. Buswäscher"],
 'fr': ["Dépôt de bus", "Ligne de bus niveau 2 et un 4e laveur"],
 'es': ["Cochera de autobuses", "Línea de autobuses nivel 2 y un 4.º lavador"],
 'it': ["Deposito autobus", "Linea autobus livello 2 e un 4° lavatore"],
 'pt': ["Garagem de ônibus", "Linha de ônibus nível 2 e um 4º lavador"],
 'nl': ["Busremise", "Buslijn niveau 2 en een 4e buswasser"],
 'da': ["Busdepot", "Buslinjen niveau 2 og en 4. busvasker"],
 'nb': ["Bussdepot", "Busslinjen nivå 2 og en 4. bussvasker"],
 'fi': ["Bussivarikko", "Bussilinja tasolle 2 ja 4. bussinpesijä"],
 'pl': ["Zajezdnia autobusowa", "Linia autobusowa poz. 2 i 4. myjący"],
 'tr': ["Otobüs garajı", "2. seviye otobüs hattı ve 4. yıkayıcı"],
 'id': ["Depo bus", "Jalur bus level 2 dan pencuci bus keempat"],
 'ms': ["Depoh bas", "Laluan bas tahap 2 dan pencuci bas keempat"],
}
ut = {}
for en, v in T.items():
    assert len(v) == 13, en
    ut[en] = dict(zip(K, v))
har = os.path.dirname(os.path.abspath(__file__))
json.dump(ut, open(os.path.join(har, 'nya-np4.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for id, (n, d) in IAP.items():
    assert len(n) <= 30 and len(d) <= 45, (id, n, len(d))
    f = os.path.join(har, f'butik-{id}.json')
    j = json.load(open(f, encoding='utf-8'))
    j['iap']['bussdepa'] = [n, d]
    json.dump(j, open(f, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok', len(ut), 'texter,', len(IAP), 'butiksfiler')
