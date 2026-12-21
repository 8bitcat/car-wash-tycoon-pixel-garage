# Översättningar för kalkyleraren (1.0.6, Carl 21 dec): flaskhalstipset kräver en anställd kalkylerare.
# Kör: python tools/i18n/nya-kalk.py && node tools/i18n-lagg.mjs tools/i18n/nya-kalk.json
# Ordning: de fr es it pt nl da nb fi pl tr id ms
import json, os
K = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']
T = {
"Calculator": ["Kalkulatorin", "Calculatrice", "Calculadora", "Calcolatrice", "Calculista", "Calculator", "Kalkulatør", "Kalkulatør", "Laskija", "Kalkulatorka", "Hesapçı", "Penghitung", "Pengira"],
"Hire a calculator who works out which hall is the bottleneck. She shows it on the map and in the halls, and walks over with her notepad.": [
 "Stelle eine Kalkulatorin ein, die ausrechnet, welche Halle der Engpass ist. Sie zeigt ihn auf der Karte und in den Hallen und geht mit ihrem Block hin.",
 "Engage une calculatrice qui trouve quel hall est le goulot. Elle le montre sur la carte et dans les halls, et y va avec son bloc-notes.",
 "Contrata a una calculadora que averigua qué nave es el cuello de botella. Lo muestra en el mapa y en las naves, y va allí con su libreta.",
 "Assumi una calcolatrice che scopre quale capannone è il collo di bottiglia. Lo mostra sulla mappa e nei capannoni e ci va col suo blocco.",
 "Contrate uma calculista que descobre qual galpão é o gargalo. Ela mostra no mapa e nos galpões e vai até lá com seu bloco.",
 "Neem een calculator aan die uitrekent welke hal de bottleneck is. Ze toont het op de kaart en in de hallen en loopt erheen met haar blocnote.",
 "Ansæt en kalkulatør, der regner ud, hvilken hal der er flaskehalsen. Hun viser det på kortet og i hallerne og går derhen med sin blok.",
 "Ansett en kalkulatør som regner ut hvilken hall som er flaskehalsen. Hun viser det på kartet og i hallene og går dit med blokken sin.",
 "Palkkaa laskija, joka selvittää, mikä halli on pullonkaula. Hän näyttää sen kartalla ja halleissa ja kävelee sinne lehtiönsä kanssa.",
 "Zatrudnij kalkulatorkę, która wylicza, która hala jest wąskim gardłem. Pokazuje to na mapie i w halach i idzie tam z notesem.",
 "Hangi holün darboğaz olduğunu hesaplayan bir hesapçı işe al. Haritada ve hollerde gösterir, not defteriyle oraya yürür.",
 "Pekerjakan penghitung yang mencari aula mana yang jadi penghambat. Dia menunjukkannya di peta dan di aula, lalu berjalan ke sana dengan bukunya.",
 "Ambil pengira yang mengira dewan mana yang menjadi kesesakan. Dia tunjukkan di peta dan di dewan, dan berjalan ke sana dengan bukunya."],
"Which hall is slowest? Hire a Calculator under Around and she shows the bottleneck.": [
 "Welche Halle ist am langsamsten? Stelle unter Umgebung eine Kalkulatorin ein, dann zeigt sie den Engpass.",
 "Quel hall est le plus lent ? Engage une Calculatrice dans Autour et elle montre le goulot.",
 "¿Qué nave es la más lenta? Contrata una Calculadora en Alrededor y te muestra el cuello de botella.",
 "Qual è il capannone più lento? Assumi una Calcolatrice in Intorno e ti mostra il collo di bottiglia.",
 "Qual galpão é o mais lento? Contrate uma Calculista em Arredores e ela mostra o gargalo.",
 "Welke hal is het traagst? Neem bij Rondom een Calculator aan en ze toont de bottleneck.",
 "Hvilken hal er langsomst? Ansæt en Kalkulatør under Omkring, så viser hun flaskehalsen.",
 "Hvilken hall er tregest? Ansett en Kalkulatør under Rundt, så viser hun flaskehalsen.",
 "Mikä halli on hitain? Palkkaa Laskija kohdasta Ympäristö, niin hän näyttää pullonkaulan.",
 "Która hala jest najwolniejsza? Zatrudnij Kalkulatorkę w Wokół, a pokaże wąskie gardło.",
 "En yavaş hol hangisi? Çevre bölümünden bir Hesapçı işe al, darboğazı göstersin.",
 "Aula mana yang paling lambat? Pekerjakan Penghitung di Sekitar dan dia menunjukkan penghambatnya.",
 "Dewan mana paling perlahan? Ambil Pengira di Sekitar dan dia tunjukkan kesesakannya."],
}
ut = {en: dict(zip(K, v)) for en, v in T.items()}
for en, v in T.items(): assert len(v) == 13, en
json.dump(ut, open(os.path.join(os.path.dirname(__file__), 'nya-kalk.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(ut), 'texter')
