# Översättningar för 1.0.7 «Alla» (Carl 21 dec): mc, moped, traktor, tröska, båtar, flygplan, båttvätt och hangaren.
# Kör: python tools/i18n/nya-alla.py && node tools/i18n-lagg.mjs tools/i18n/nya-alla.json
# Ordning: de fr es it pt nl da nb fi pl tr id ms
import json, os
K = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']
T = {
"Motorbike": ["Motorrad", "Moto", "Moto", "Moto", "Moto", "Motor", "Motorcykel", "Motorsykkel", "Moottoripyörä", "Motocykl", "Motosiklet", "Motor", "Motosikal"],
"Moped": ["Moped", "Mobylette", "Ciclomotor", "Motorino", "Mobilete", "Brommer", "Knallert", "Moped", "Mopo", "Motorower", "Mobilet", "Skuter", "Skuter"],
"Tractor": ["Traktor", "Tracteur", "Tractor", "Trattore", "Trator", "Tractor", "Traktor", "Traktor", "Traktori", "Traktor", "Traktör", "Traktor", "Traktor"],
"Combine Harvester": ["Mähdrescher", "Moissonneuse", "Cosechadora", "Mietitrebbia", "Colheitadeira", "Maaidorser", "Mejetærsker", "Skurtresker", "Puimuri", "Kombajn", "Biçerdöver", "Mesin Panen", "Mesin Tuai"],
"Motorboat": ["Motorboot", "Bateau à moteur", "Lancha", "Motoscafo", "Lancha", "Motorboot", "Motorbåd", "Motorbåt", "Moottorivene", "Motorówka", "Sürat teknesi", "Perahu motor", "Bot laju"],
"Sailboat": ["Segelboot", "Voilier", "Velero", "Barca a vela", "Veleiro", "Zeilboot", "Sejlbåd", "Seilbåt", "Purjevene", "Żaglówka", "Yelkenli", "Perahu layar", "Bot layar"],
"Fishing Boat": ["Fischerboot", "Bateau de pêche", "Pesquero", "Peschereccio", "Barco de pesca", "Vissersboot", "Fiskerbåd", "Fiskebåt", "Kalastusvene", "Kuter rybacki", "Balıkçı teknesi", "Kapal nelayan", "Bot nelayan"],
"Airplane": ["Flugzeug", "Avion", "Avión", "Aereo", "Avião", "Vliegtuig", "Fly", "Fly", "Lentokone", "Samolot", "Uçak", "Pesawat", "Kapal terbang"],
"Bikes and farm": ["Motorräder und Hof", "Motos et ferme", "Motos y granja", "Moto e fattoria", "Motos e fazenda", "Motoren en boerderij", "Motorcykler og landbrug", "Motorsykler og landbruk", "Pyörät ja maatila", "Motocykle i farma", "Motorlar ve tarım", "Motor dan pertanian", "Motosikal dan ladang"],
"Boats and planes": ["Boote und Flugzeuge", "Bateaux et avions", "Barcos y aviones", "Barche e aerei", "Barcos e aviões", "Boten en vliegtuigen", "Både og fly", "Båter og fly", "Veneet ja koneet", "Łodzie i samoloty", "Tekneler ve uçaklar", "Kapal dan pesawat", "Bot dan pesawat"],
"Boat wash": ["Bootswäsche", "Lavage bateaux", "Lavado de barcos", "Lavaggio barche", "Lavagem de barcos", "Botenwas", "Bådvask", "Båtvask", "Venepesu", "Myjnia łodzi", "Tekne yıkama", "Cuci kapal", "Cuci bot"],
"Only in the Harbour: a canal with a wash pier. Level 1: motorboats and sailboats. Level 2: fishing boats and a spray arch over the water.": [
 "Nur im Hafen: ein Kanal mit Waschsteg. Stufe 1: Motorboote und Segelboote. Stufe 2: Fischerboote und ein Sprühbogen über dem Wasser.",
 "Seulement au Port : un canal avec un ponton de lavage. Niveau 1 : bateaux à moteur et voiliers. Niveau 2 : bateaux de pêche et une arche d'eau.",
 "Solo en el Puerto: un canal con un muelle de lavado. Nivel 1: lanchas y veleros. Nivel 2: pesqueros y un arco rociador sobre el agua.",
 "Solo al Porto: un canale con un pontile di lavaggio. Livello 1: motoscafi e barche a vela. Livello 2: pescherecci e un arco spruzzatore sull'acqua.",
 "Só no Porto: um canal com um píer de lavagem. Nível 1: lanchas e veleiros. Nível 2: barcos de pesca e um arco de jatos sobre a água.",
 "Alleen in de Haven: een kanaal met een wassteiger. Niveau 1: motorboten en zeilboten. Niveau 2: vissersboten en een sproeiboog boven het water.",
 "Kun i Havnen: en kanal med en vaskebro. Niveau 1: motorbåde og sejlbåde. Niveau 2: fiskerbåde og en sprøjtebue over vandet.",
 "Bare i Havna: en kanal med en vaskebrygge. Nivå 1: motorbåter og seilbåter. Nivå 2: fiskebåter og en sprutebue over vannet.",
 "Vain Satamassa: kanava ja pesulaituri. Taso 1: moottoriveneet ja purjeveneet. Taso 2: kalastusveneet ja suihkukaari veden yllä.",
 "Tylko w Porcie: kanał z pomostem do mycia. Poziom 1: motorówki i żaglówki. Poziom 2: kutry rybackie i łuk zraszający nad wodą.",
 "Sadece Liman'da: yıkama iskelesi olan bir kanal. Seviye 1: sürat tekneleri ve yelkenliler. Seviye 2: balıkçı tekneleri ve su üstünde püskürtme kemeri.",
 "Hanya di Pelabuhan: kanal dengan dermaga cuci. Level 1: perahu motor dan perahu layar. Level 2: kapal nelayan dan lengkung semprot di atas air.",
 "Hanya di Pelabuhan: terusan dengan jeti cuci. Tahap 1: bot laju dan bot layar. Tahap 2: bot nelayan dan gerbang semburan di atas air."],
"A long wash hall for big vehicles that pay a lot. Level 1: buses (and combines on the Country Road). Level 2: trucks and a brush gantry. Level 3: tram rails and a rinse arch. Level 4: a hangar for airplanes. Each level washes faster.": [
 "Eine lange Waschhalle für große Fahrzeuge, die viel zahlen. Stufe 1: Busse (und Mähdrescher an der Landstraße). Stufe 2: Lastwagen und eine Bürstenbrücke. Stufe 3: Straßenbahnschienen und ein Spülbogen. Stufe 4: ein Hangar für Flugzeuge. Jede Stufe wäscht schneller.",
 "Un long hall de lavage pour les gros véhicules qui paient bien. Niveau 1 : bus (et moissonneuses sur la Route de campagne). Niveau 2 : camions et un portique à brosses. Niveau 3 : rails de tram et une arche de rinçage. Niveau 4 : un hangar pour avions. Chaque niveau lave plus vite.",
 "Una nave de lavado larga para vehículos grandes que pagan mucho. Nivel 1: autobuses (y cosechadoras en la Carretera). Nivel 2: camiones y un pórtico de cepillos. Nivel 3: vías de tranvía y un arco de aclarado. Nivel 4: un hangar para aviones. Cada nivel lava más rápido.",
 "Un lungo capannone di lavaggio per grandi veicoli che pagano molto. Livello 1: autobus (e mietitrebbie sulla Strada di campagna). Livello 2: camion e un portale a spazzole. Livello 3: binari del tram e un arco di risciacquo. Livello 4: un hangar per aerei. Ogni livello lava più in fretta.",
 "Um galpão de lavagem comprido para veículos grandes que pagam muito. Nível 1: ônibus (e colheitadeiras na Estrada Rural). Nível 2: caminhões e um pórtico de escovas. Nível 3: trilhos de bonde e um arco de enxágue. Nível 4: um hangar para aviões. Cada nível lava mais rápido.",
 "Een lange washal voor grote voertuigen die veel betalen. Niveau 1: bussen (en maaidorsers op de Landweg). Niveau 2: vrachtwagens en een borstelportaal. Niveau 3: tramrails en een spoelboog. Niveau 4: een hangar voor vliegtuigen. Elk niveau wast sneller.",
 "En lang vaskehal til store køretøjer, der betaler godt. Niveau 1: busser (og mejetærskere på Landevejen). Niveau 2: lastbiler og en børsteportal. Niveau 3: sporvognsskinner og en skyllebue. Niveau 4: en hangar til fly. Hvert niveau vasker hurtigere.",
 "En lang vaskehall for store kjøretøy som betaler godt. Nivå 1: busser (og skurtreskere på Landeveien). Nivå 2: lastebiler og en børsteportal. Nivå 3: trikkeskinner og en skyllebue. Nivå 4: en hangar for fly. Hvert nivå vasker raskere.",
 "Pitkä pesuhalli isoille ajoneuvoille, jotka maksavat paljon. Taso 1: bussit (ja puimurit Maantiellä). Taso 2: rekat ja harjaportaali. Taso 3: raitiovaunukiskot ja huuhtelukaari. Taso 4: halli lentokoneille. Jokainen taso pesee nopeammin.",
 "Długa hala myjni dla dużych pojazdów, które dużo płacą. Poziom 1: autobusy (i kombajny na Wiejskiej drodze). Poziom 2: ciężarówki i bramownica ze szczotkami. Poziom 3: szyny tramwajowe i łuk płuczący. Poziom 4: hangar dla samolotów. Każdy poziom myje szybciej.",
 "Çok para ödeyen büyük araçlar için uzun bir yıkama holü. Seviye 1: otobüsler (ve Köy Yolu'nda biçerdöverler). Seviye 2: kamyonlar ve fırçalı portal. Seviye 3: tramvay rayları ve durulama kemeri. Seviye 4: uçaklar için hangar. Her seviye daha hızlı yıkar.",
 "Aula cuci panjang untuk kendaraan besar yang bayar mahal. Level 1: bus (dan mesin panen di Jalan Desa). Level 2: truk dan gerbang sikat. Level 3: rel trem dan lengkung bilas. Level 4: hanggar untuk pesawat. Tiap level mencuci lebih cepat.",
 "Dewan cuci panjang untuk kenderaan besar yang bayar mahal. Tahap 1: bas (dan mesin tuai di Jalan Kampung). Tahap 2: lori dan gerbang berus. Tahap 3: landasan trem dan gerbang bilas. Tahap 4: hangar untuk kapal terbang. Setiap tahap mencuci lebih cepat."],
}
ut = {en: dict(zip(K, v)) for en, v in T.items()}
for en, v in T.items(): assert len(v) == 13, en
json.dump(ut, open(os.path.join(os.path.dirname(__file__), 'nya-alla.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(ut), 'texter')
