# Översättningar för förslagen ur apprapporten 21 dec (Carls 21 val). Kör: python tools/i18n/nya-r21.py && node tools/i18n-lagg.mjs tools/i18n/nya-r21.json
# Ordning: de fr es it pt nl da nb fi pl tr id ms
import json, os
K = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']
T = {
# nu1: kalkyleraren som knapp i hallrutan
"Which hall is slowing you down? The Calculator works it out.": [
 "Welche Halle bremst dich? Die Kalkulatorin rechnet es aus.",
 "Quel hall te ralentit ? La calculatrice le trouve.",
 "¿Qué nave te frena? La calculadora lo averigua.",
 "Quale capannone ti rallenta? La calcolatrice lo scopre.",
 "Qual galpão está te atrasando? A calculista descobre.",
 "Welke hal remt je af? De calculator rekent het uit.",
 "Hvilken hal bremser dig? Kalkulatøren regner det ud.",
 "Hvilken hall bremser deg? Kalkulatøren regner det ut.",
 "Mikä halli jarruttaa? Laskija selvittää sen.",
 "Która hala cię spowalnia? Kalkulatorka to wyliczy.",
 "Hangi salon seni yavaşlatıyor? Hesapçı bulur.",
 "Aula mana yang memperlambat? Penghitung akan menghitungnya.",
 "Dewan mana yang melambatkan anda? Pengira akan mengiranya."],
"Hire · {0}": [
 "Einstellen · {0}", "Engager · {0}", "Contratar · {0}", "Assumi · {0}", "Contratar · {0}", "Aannemen · {0}",
 "Ansæt · {0}", "Ansett · {0}", "Palkkaa · {0}", "Zatrudnij · {0}", "İşe al · {0}", "Rekrut · {0}", "Upah · {0}"],
"The whole wash goes as fast as the slowest hall.": [
 "Die ganze Wäsche läuft so schnell wie die langsamste Halle.",
 "Tout le lavage va aussi vite que le hall le plus lent.",
 "Todo el lavado va tan rápido como la nave más lenta.",
 "Tutto il lavaggio va veloce quanto il capannone più lento.",
 "Toda a lavagem anda na velocidade do galpão mais lento.",
 "De hele wasstraat gaat zo snel als de traagste hal.",
 "Hele vaskeriet går lige så hurtigt som den langsomste hal.",
 "Hele vaskeriet går like fort som den tregeste hallen.",
 "Koko pesula kulkee yhtä nopeasti kuin hitain halli.",
 "Cała myjnia działa tak szybko jak najwolniejsza hala.",
 "Tüm yıkama en yavaş salon kadar hızlı ilerler.",
 "Seluruh cucian berjalan secepat aula paling lambat.",
 "Seluruh cucian bergerak sepantas dewan paling perlahan."],
}
ut = {en: dict(zip(K, v)) for en, v in T.items()}
for en, v in T.items(): assert len(v) == 13, en
json.dump(ut, open(os.path.join(os.path.dirname(__file__), 'nya-r21.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(ut), 'texter')
