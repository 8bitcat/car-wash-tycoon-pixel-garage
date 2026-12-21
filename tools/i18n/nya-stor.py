# Översättningar för Storlinjen (1.0.5, Carl 21 dec): bussar, lastbilar och spårvagnar.
# Kör: python tools/i18n/nya-stor.py && node tools/i18n-lagg.mjs tools/i18n/nya-stor.json
# Ordning: de fr es it pt nl da nb fi pl tr id ms
import json, os
K = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']
T = {
"City Bus": ["Stadtbus", "Bus urbain", "Autobús urbano", "Autobus urbano", "Ônibus urbano", "Stadsbus", "Bybus", "Bybuss", "Kaupunkibussi", "Autobus miejski", "Şehir otobüsü", "Bus kota", "Bas bandar"],
"Coach": ["Reisebus", "Autocar", "Autocar", "Pullman", "Ônibus de turismo", "Touringcar", "Turistbus", "Turbuss", "Turistibussi", "Autokar", "Tur otobüsü", "Bus wisata", "Bas persiaran"],
"Bendy Bus": ["Gelenkbus", "Bus articulé", "Autobús articulado", "Autosnodato", "Ônibus articulado", "Harmonicabus", "Ledbus", "Leddbuss", "Nivelbussi", "Przegubowiec", "Körüklü otobüs", "Bus gandeng", "Bas berengsel"],
"Truck and Trailer": ["Lkw mit Anhänger", "Camion et remorque", "Camión con remolque", "Camion con rimorchio", "Caminhão com reboque", "Vrachtwagen met aanhanger", "Lastbil med anhænger", "Lastebil med henger", "Rekka ja perävaunu", "Ciężarówka z przyczepą", "Römorklu kamyon", "Truk gandeng", "Lori treler"],
"Tanker": ["Tankwagen", "Camion-citerne", "Camión cisterna", "Autocisterna", "Caminhão-tanque", "Tankwagen", "Tankbil", "Tankbil", "Säiliöauto", "Cysterna", "Tanker", "Truk tangki", "Lori tangki"],
"Tram": ["Straßenbahn", "Tramway", "Tranvía", "Tram", "Bonde", "Tram", "Sporvogn", "Trikk", "Raitiovaunu", "Tramwaj", "Tramvay", "Trem", "Trem"],
"Buses, trucks and trams": ["Busse, Lkw und Straßenbahnen", "Bus, camions et trams", "Autobuses, camiones y tranvías", "Autobus, camion e tram", "Ônibus, caminhões e bondes", "Bussen, vrachtwagens en trams", "Busser, lastbiler og sporvogne", "Busser, lastebiler og trikker", "Bussit, rekat ja raitiovaunut", "Autobusy, ciężarówki i tramwaje", "Otobüs, kamyon ve tramvay", "Bus, truk, dan trem", "Bas, lori dan trem"],
"Big line": ["Großlinie", "Grande ligne", "Línea grande", "Linea grande", "Linha grande", "Grote lijn", "Storlinjen", "Storlinjen", "Isolinja", "Duża linia", "Büyük hat", "Jalur besar", "Laluan besar"],
"Big vehicle line": ["Großfahrzeug-Linie", "Ligne des gros véhicules", "Línea de vehículos grandes", "Linea veicoli grandi", "Linha de veículos grandes", "Lijn voor grote voertuigen", "Linje til store køretøjer", "Linje for store kjøretøy", "Isojen ajoneuvojen linja", "Linia dużych pojazdów", "Büyük araç hattı", "Jalur kendaraan besar", "Laluan kenderaan besar"],
"A long wash hall for big vehicles that pay a lot. Level 1: buses. Level 2: trucks and a brush gantry. Level 3: tram rails and a rinse arch. Each level washes faster.": [
 "Eine lange Waschhalle für große Fahrzeuge, die viel zahlen. Stufe 1: Busse. Stufe 2: Lkw und ein Bürstenportal. Stufe 3: Straßenbahnschienen und ein Spülbogen. Jede Stufe wäscht schneller.",
 "Un long hall de lavage pour les gros véhicules qui paient beaucoup. Niveau 1 : bus. Niveau 2 : camions et portique à brosses. Niveau 3 : rails de tram et arche de rinçage. Chaque niveau lave plus vite.",
 "Una nave de lavado larga para vehículos grandes que pagan mucho. Nivel 1: autobuses. Nivel 2: camiones y un pórtico de cepillos. Nivel 3: vías de tranvía y un arco de aclarado. Cada nivel lava más rápido.",
 "Un lungo capannone di lavaggio per veicoli grandi che pagano molto. Livello 1: autobus. Livello 2: camion e un portale a spazzole. Livello 3: binari del tram e un arco di risciacquo. Ogni livello lava più in fretta.",
 "Um longo galpão de lavagem para veículos grandes que pagam muito. Nível 1: ônibus. Nível 2: caminhões e um pórtico de escovas. Nível 3: trilhos de bonde e um arco de enxágue. Cada nível lava mais rápido.",
 "Een lange wasstraat voor grote voertuigen die veel betalen. Niveau 1: bussen. Niveau 2: vrachtwagens en een borstelportaal. Niveau 3: tramrails en een spoelboog. Elk niveau wast sneller.",
 "En lang vaskehal til store køretøjer, der betaler meget. Niveau 1: busser. Niveau 2: lastbiler og en børsteportal. Niveau 3: sporvognsskinner og en skyllebue. Hvert niveau vasker hurtigere.",
 "En lang vaskehall for store kjøretøy som betaler mye. Nivå 1: busser. Nivå 2: lastebiler og en børsteportal. Nivå 3: trikkeskinner og en skyllebue. Hvert nivå vasker raskere.",
 "Pitkä pesuhalli isoille ajoneuvoille, jotka maksavat paljon. Taso 1: bussit. Taso 2: rekat ja harjaportaali. Taso 3: raitiovaunukiskot ja huuhtelukaari. Jokainen taso pesee nopeammin.",
 "Długa myjnia dla dużych pojazdów, które dużo płacą. Poziom 1: autobusy. Poziom 2: ciężarówki i portal ze szczotkami. Poziom 3: tory tramwajowe i łuk płuczący. Każdy poziom myje szybciej.",
 "Çok para ödeyen büyük araçlar için uzun bir yıkama holü. Seviye 1: otobüsler. Seviye 2: kamyonlar ve fırça portalı. Seviye 3: tramvay rayları ve durulama kemeri. Her seviye daha hızlı yıkar.",
 "Aula cuci panjang untuk kendaraan besar yang membayar mahal. Level 1: bus. Level 2: truk dan portal sikat. Level 3: rel trem dan lengkung bilas. Setiap level mencuci lebih cepat.",
 "Dewan basuh panjang untuk kenderaan besar yang membayar banyak. Tahap 1: bas. Tahap 2: lori dan portal berus. Tahap 3: landasan trem dan gerbang bilas. Setiap tahap membasuh lebih cepat."],
}
ut = {en: dict(zip(K, v)) for en, v in T.items()}
for en, v in T.items(): assert len(v) == 13, en
json.dump(ut, open(os.path.join(os.path.dirname(__file__), 'nya-stor.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok', len(T))
