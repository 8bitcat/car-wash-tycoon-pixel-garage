# Översättningar för saltdagen på vintern (rapporten ns3). Kör: python tools/i18n/nya-ns3.py && node tools/i18n-lagg.mjs tools/i18n/nya-ns3.json
# Ordning: de fr es it pt nl da nb fi pl tr id ms
import json, os
K = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']
T = {
"Salt day": ["Salztag", "Jour de sel", "Día de sal", "Giorno del sale", "Dia de sal", "Zoutdag", "Saltdag", "Saltdag", "Suolapäivä", "Dzień soli", "Tuz günü", "Hari garam", "Hari garam"],
"It's snowing in Glimmersby and the roads are salted. Every car is white with salt, {0}% more customers come and they all pay 50% more. In winter it snows two days a week.": [
 "In Glimmersby schneit es und die Straßen sind gesalzen. Alle Autos sind weiß vom Salz, es kommen {0} % mehr Kunden und alle zahlen 50 % mehr. Im Winter schneit es zwei Tage pro Woche.",
 "Il neige à Glimmersby et les routes sont salées. Toutes les voitures sont blanches de sel, {0} % de clients en plus viennent et tous paient 50 % de plus. En hiver, il neige deux jours par semaine.",
 "Nieva en Glimmersby y las carreteras tienen sal. Todos los coches están blancos de sal, llegan un {0} % más de clientes y todos pagan un 50 % más. En invierno nieva dos días por semana.",
 "Nevica a Glimmersby e le strade sono salate. Tutte le auto sono bianche di sale, arrivano il {0}% di clienti in più e tutti pagano il 50% in più. D'inverno nevica due giorni a settimana.",
 "Está nevando em Glimmersby e as estradas têm sal. Todos os carros estão brancos de sal, vêm {0}% mais clientes e todos pagam 50% a mais. No inverno neva dois dias por semana.",
 "Het sneeuwt in Glimmersby en de wegen zijn gestrooid. Alle auto's zijn wit van het zout, er komen {0}% meer klanten en ze betalen allemaal 50% meer. In de winter sneeuwt het twee dagen per week.",
 "Det sner i Glimmersby, og vejene er saltet. Alle biler er hvide af salt, der kommer {0} % flere kunder, og de betaler alle 50 % mere. Om vinteren sner det to dage om ugen.",
 "Det snør i Glimmersby, og veiene er saltet. Alle biler er hvite av salt, det kommer {0} % flere kunder, og alle betaler 50 % mer. Om vinteren snør det to dager i uka.",
 "Glimmersbyssä sataa lunta ja tiet on suolattu. Kaikki autot ovat suolasta valkoisia, asiakkaita tulee {0} % enemmän ja kaikki maksavat 50 % enemmän. Talvella sataa lunta kahtena päivänä viikossa.",
 "W Glimmersby pada śnieg, a drogi są posolone. Wszystkie auta są białe od soli, przychodzi o {0}% więcej klientów i wszyscy płacą o 50% więcej. Zimą śnieg pada dwa dni w tygodniu.",
 "Glimmersby'de kar yağıyor ve yollar tuzlandı. Tüm arabalar tuzdan bembeyaz, %{0} daha fazla müşteri geliyor ve hepsi %50 fazla ödüyor. Kışın haftada iki gün kar yağar.",
 "Salju turun di Glimmersby dan jalanan diberi garam. Semua mobil putih karena garam, pelanggan datang {0}% lebih banyak dan semuanya membayar 50% lebih. Di musim dingin salju turun dua hari seminggu.",
 "Salji turun di Glimmersby dan jalan raya digaram. Semua kereta putih dengan garam, {0}% lebih ramai pelanggan datang dan semuanya membayar 50% lebih. Pada musim sejuk salji turun dua hari seminggu."],
"Salt day! It's snowing and every salty car pays 50% more today.": [
 "Salztag! Es schneit und jedes salzige Auto zahlt heute 50 % mehr.",
 "Jour de sel ! Il neige et chaque voiture salée paie 50 % de plus aujourd'hui.",
 "¡Día de sal! Nieva y cada coche con sal paga un 50 % más hoy.",
 "Giorno del sale! Nevica e ogni auto salata paga il 50% in più oggi.",
 "Dia de sal! Está nevando e cada carro com sal paga 50% a mais hoje.",
 "Zoutdag! Het sneeuwt en elke zoute auto betaalt vandaag 50% meer.",
 "Saltdag! Det sner, og hver saltet bil betaler 50 % mere i dag.",
 "Saltdag! Det snør, og hver saltete bil betaler 50 % mer i dag.",
 "Suolapäivä! Sataa lunta ja jokainen suolainen auto maksaa tänään 50 % enemmän.",
 "Dzień soli! Pada śnieg i każde zasolone auto płaci dziś o 50% więcej.",
 "Tuz günü! Kar yağıyor ve tuzlu her araba bugün %50 fazla ödüyor.",
 "Hari garam! Salju turun dan setiap mobil bergaram membayar 50% lebih hari ini.",
 "Hari garam! Salji turun dan setiap kereta bergaram membayar 50% lebih hari ini."],
"It's snowing in Glimmersby! The roads are salted, more cars are coming and they pay 50% more today.": [
 "In Glimmersby schneit es! Die Straßen sind gesalzen, mehr Autos kommen und sie zahlen heute 50 % mehr.",
 "Il neige à Glimmersby ! Les routes sont salées, plus de voitures arrivent et elles paient 50 % de plus aujourd'hui.",
 "¡Nieva en Glimmersby! Las carreteras tienen sal, llegan más coches y pagan un 50 % más hoy.",
 "Nevica a Glimmersby! Le strade sono salate, arrivano più auto e pagano il 50% in più oggi.",
 "Está nevando em Glimmersby! As estradas têm sal, mais carros estão vindo e pagam 50% a mais hoje.",
 "Het sneeuwt in Glimmersby! De wegen zijn gestrooid, er komen meer auto's en ze betalen vandaag 50% meer.",
 "Det sner i Glimmersby! Vejene er saltet, flere biler kommer, og de betaler 50 % mere i dag.",
 "Det snør i Glimmersby! Veiene er saltet, flere biler kommer, og de betaler 50 % mer i dag.",
 "Glimmersbyssä sataa lunta! Tiet on suolattu, autoja tulee enemmän ja ne maksavat tänään 50 % enemmän.",
 "W Glimmersby pada śnieg! Drogi są posolone, przyjeżdża więcej aut i płacą dziś o 50% więcej.",
 "Glimmersby'de kar yağıyor! Yollar tuzlandı, daha çok araba geliyor ve bugün %50 fazla ödüyorlar.",
 "Salju turun di Glimmersby! Jalanan diberi garam, lebih banyak mobil datang dan membayar 50% lebih hari ini.",
 "Salji turun di Glimmersby! Jalan raya digaram, lebih banyak kereta datang dan membayar 50% lebih hari ini."],
}
ut = {en: dict(zip(K, v)) for en, v in T.items()}
for en, v in T.items(): assert len(v) == 13, en
json.dump(ut, open(os.path.join(os.path.dirname(__file__), 'nya-ns3.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(ut), 'texter')
