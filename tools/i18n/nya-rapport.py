# Översättningar för förslagen ur apprapporten (Carls val 19 dec). Kör: python tools/i18n/nya-rapport.py && node tools/i18n-lagg.mjs tools/i18n/nya-rapport.json
# Ordning: de fr es it pt nl da nb fi pl tr id ms
import json, os
K = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']
T = {
"Café": ["Café", "Café", "Café", "Caffè", "Café", "Café", "Café", "Kafé", "Kahvila", "Kawiarnia", "Kafe", "Kafe", "Kafe"],
"Sign": ["Schild", "Panneau", "Cartel", "Insegna", "Placa", "Bord", "Skilt", "Skilt", "Kyltti", "Szyld", "Tabela", "Papan", "Papan"],
"Break room": ["Pause", "Pause", "Descanso", "Pausa", "Pausa", "Pauze", "Pause", "Pause", "Tauko", "Przerwa", "Mola", "Istirahat", "Rehat"],
"Bottleneck · {0} s": ["Engpass · {0} s", "Goulot · {0} s", "Cuello · {0} s", "Collo · {0} s", "Gargalo · {0} s", "Knelpunt · {0} s", "Flaskehals · {0} s", "Flaskehals · {0} s", "Pullonkaula · {0} s", "Wąskie · {0} s", "Darboğaz · {0} sn", "Hambatan · {0} dtk", "Sesak · {0} saat"],
"Hire · {0}": ["Einstellen · {0}", "Embaucher · {0}", "Contratar · {0}", "Assumi · {0}", "Contratar · {0}", "Aannemen · {0}", "Ansæt · {0}", "Ansett · {0}", "Palkkaa · {0}", "Zatrudnij · {0}", "İşe al · {0}", "Rekrut · {0}", "Ambil · {0}"],
"Machine · {0}": ["Maschine · {0}", "Machine · {0}", "Máquina · {0}", "Macchina · {0}", "Máquina · {0}", "Machine · {0}", "Maskine · {0}", "Maskin · {0}", "Kone · {0}", "Maszyna · {0}", "Makine · {0}", "Mesin · {0}", "Mesin · {0}"],
"Cash desk": ["Kasse", "Caisse", "Caja", "Cassa", "Caixa", "Kassa", "Kassen", "Kassen", "Kassa", "Kasa", "Kasa", "Kasir", "Kaunter"],
"Gift": ["Geschenk", "Cadeau", "Regalo", "Regalo", "Presente", "Cadeau", "Gave", "Gave", "Lahja", "Prezent", "Hediye", "Hadiah", "Hadiah"],
}
ut = {en: dict(zip(K, v)) for en, v in T.items()}
assert all(len(v) == 13 for v in T.values()), [en for en, v in T.items() if len(v) != 13]
p = os.path.join(os.path.dirname(__file__), 'nya-rapport.json')
json.dump(ut, open(p, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(ut), 'texter')
