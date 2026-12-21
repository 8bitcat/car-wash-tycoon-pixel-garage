# Översättningar för veckans utmaning (rapporten ns5). Kör: python tools/i18n/nya-ns5.py && node tools/i18n-lagg.mjs tools/i18n/nya-ns5.json
# Ordning: de fr es it pt nl da nb fi pl tr id ms
import json, os
K = ['de', 'fr', 'es', 'it', 'pt', 'nl', 'da', 'nb', 'fi', 'pl', 'tr', 'id', 'ms']
T = {
"Weekly challenge: «{0}» done! {1} of 3.": [
 "Wochenaufgabe: «{0}» geschafft! {1} von 3.", "Défi de la semaine : « {0} » réussi ! {1} sur 3.", "Reto semanal: «{0}» ¡hecho! {1} de 3.",
 "Sfida della settimana: «{0}» fatto! {1} su 3.", "Desafio da semana: «{0}» feito! {1} de 3.", "Weekuitdaging: «{0}» gelukt! {1} van 3.",
 "Ugens udfordring: «{0}» klaret! {1} af 3.", "Ukens utfordring: «{0}» klart! {1} av 3.", "Viikon haaste: «{0}» tehty! {1}/3.",
 "Wyzwanie tygodnia: «{0}» zrobione! {1} z 3.", "Haftanın görevi: «{0}» tamam! 3'te {1}.", "Tantangan mingguan: «{0}» selesai! {1} dari 3.", "Cabaran minggu ini: «{0}» selesai! {1} daripada 3."],
"Weekly challenge complete!": ["Wochenaufgabe geschafft!", "Défi de la semaine réussi !", "¡Reto semanal completado!", "Sfida della settimana completata!", "Desafio da semana concluído!", "Weekuitdaging voltooid!",
 "Ugens udfordring er klaret!", "Ukens utfordring er fullført!", "Viikon haaste suoritettu!", "Wyzwanie tygodnia ukończone!", "Haftanın görevi tamamlandı!", "Tantangan mingguan selesai!", "Cabaran minggu ini selesai!"],
"All three goals done. You earned a Shine Badge: +10% coins forever.": [
 "Alle drei Ziele geschafft. Du bekommst ein Glanzabzeichen: +10 % Münzen für immer.",
 "Les trois objectifs sont atteints. Tu gagnes un insigne d'éclat : +10 % de pièces pour toujours.",
 "Los tres objetivos cumplidos. Ganas una insignia de brillo: +10 % de monedas para siempre.",
 "Tutti e tre gli obiettivi raggiunti. Hai vinto un distintivo brillante: +10% di monete per sempre.",
 "Os três objetivos foram cumpridos. Você ganhou uma medalha de brilho: +10% de moedas para sempre.",
 "Alle drie de doelen gehaald. Je krijgt een glansbadge: voor altijd +10% munten.",
 "Alle tre mål er klaret. Du fik et glansmærke: +10 % mønter for altid.",
 "Alle tre målene er klare. Du fikk et glansmerke: +10 % mynter for alltid.",
 "Kaikki kolme tavoitetta tehty. Sait kiiltomerkin: +10 % kolikoita ikuisesti.",
 "Wszystkie trzy cele zrobione. Dostajesz odznakę blasku: +10% monet na zawsze.",
 "Üç hedefin hepsi tamam. Bir Parlaklık Rozeti kazandın: sonsuza dek +%10 jeton.",
 "Ketiga target selesai. Kamu mendapat Lencana Kilau: +10% koin selamanya.",
 "Ketiga-tiga matlamat selesai. Anda dapat Lencana Kilau: +10% syiling selama-lamanya."],
"Weekly challenge · {0}/3": ["Wochenaufgabe · {0}/3", "Défi de la semaine · {0}/3", "Reto semanal · {0}/3", "Sfida della settimana · {0}/3", "Desafio da semana · {0}/3", "Weekuitdaging · {0}/3",
 "Ugens udfordring · {0}/3", "Ukens utfordring · {0}/3", "Viikon haaste · {0}/3", "Wyzwanie tygodnia · {0}/3", "Haftanın görevi · {0}/3", "Tantangan mingguan · {0}/3", "Cabaran minggu ini · {0}/3"],
"Badge won!": ["Abzeichen gewonnen!", "Insigne gagné !", "¡Insignia ganada!", "Distintivo vinto!", "Medalha ganha!", "Badge gewonnen!", "Mærket er vundet!", "Merket er vunnet!", "Merkki voitettu!", "Odznaka zdobyta!", "Rozet kazanıldı!", "Lencana didapat!", "Lencana dimenangi!"],
"Prize: 1 Shine Badge": ["Preis: 1 Glanzabzeichen", "Prix : 1 insigne d'éclat", "Premio: 1 insignia de brillo", "Premio: 1 distintivo brillante", "Prêmio: 1 medalha de brilho", "Prijs: 1 glansbadge",
 "Præmie: 1 glansmærke", "Premie: 1 glansmerke", "Palkinto: 1 kiiltomerkki", "Nagroda: 1 odznaka blasku", "Ödül: 1 Parlaklık Rozeti", "Hadiah: 1 Lencana Kilau", "Hadiah: 1 Lencana Kilau"],
"Show": ["Zeigen", "Voir", "Ver", "Vedi", "Ver", "Toon", "Vis", "Vis", "Näytä", "Pokaż", "Göster", "Lihat", "Lihat"],
"Wash {0} cars": ["Wasche {0} Autos", "Lave {0} voitures", "Lava {0} coches", "Lava {0} auto", "Lave {0} carros", "Was {0} auto's", "Vask {0} biler", "Vask {0} biler", "Pese {0} autoa", "Umyj {0} aut", "{0} araba yıka", "Cuci {0} mobil", "Cuci {0} kereta"],
"Finish {0} days": ["Schaffe {0} Tage", "Termine {0} jours", "Completa {0} días", "Completa {0} giorni", "Conclua {0} dias", "Haal {0} dagen", "Klar {0} dage", "Klar {0} dager", "Suorita {0} päivää", "Ukończ {0} dni", "{0} günü tamamla", "Selesaikan {0} hari", "Selesaikan {0} hari"],
"Finish {0} orders": ["Erledige {0} Aufträge", "Termine {0} commandes", "Completa {0} encargos", "Completa {0} ordini", "Conclua {0} pedidos", "Voltooi {0} opdrachten", "Klar {0} opgaver", "Fullfør {0} oppdrag", "Tee {0} tilausta", "Wykonaj {0} zlecenia", "{0} sipariş tamamla", "Selesaikan {0} pesanan", "Selesaikan {0} tempahan"],
"Start {0} rush hours": ["Starte {0} Stoßzeiten", "Lance {0} heures de pointe", "Inicia {0} horas punta", "Avvia {0} ore di punta", "Inicie {0} horas de pico", "Start {0} spitsuren", "Start {0} myldretider", "Start {0} rushtider", "Aloita {0} ruuhkaa", "Uruchom {0} godziny szczytu", "{0} yoğun saat başlat", "Mulai {0} jam sibuk", "Mulakan {0} waktu puncak"],
"Wash {0} golden cars": ["Wasche {0} goldene Autos", "Lave {0} voitures dorées", "Lava {0} coches dorados", "Lava {0} auto d'oro", "Lave {0} carros dourados", "Was {0} gouden auto's", "Vask {0} guldbiler", "Vask {0} gullbiler", "Pese {0} kultaista autoa", "Umyj {0} złote auta", "{0} altın araba yıka", "Cuci {0} mobil emas", "Cuci {0} kereta emas"],
"Get {0} visits from regulars": ["Bekomme {0} Besuche von Stammkunden", "Reçois {0} visites d'habitués", "Recibe {0} visitas de habituales", "Ricevi {0} visite di clienti abituali", "Receba {0} visitas de clientes fiéis", "Krijg {0} bezoeken van vaste klanten",
 "Få {0} besøg af stamkunder", "Få {0} besøk av stamkunder", "Saa {0} kanta-asiakkaan käyntiä", "Zdobądź {0} wizyt stałych klientów", "Müdavimlerden {0} ziyaret al", "Dapatkan {0} kunjungan pelanggan tetap", "Dapatkan {0} lawatan pelanggan tetap"],
"Wash {0} vehicles on the lines": ["Wasche {0} Fahrzeuge auf den Linien", "Lave {0} véhicules sur les lignes", "Lava {0} vehículos en las líneas", "Lava {0} veicoli sulle linee", "Lave {0} veículos nas linhas", "Was {0} voertuigen op de lijnen",
 "Vask {0} køretøjer på linjerne", "Vask {0} kjøretøy på linjene", "Pese {0} ajoneuvoa linjoilla", "Umyj {0} pojazdów na liniach", "Hatlarda {0} araç yıka", "Cuci {0} kendaraan di jalur", "Cuci {0} kenderaan di laluan"],
}
ut = {en: dict(zip(K, v)) for en, v in T.items()}
for en, v in T.items(): assert len(v) == 13, en
json.dump(ut, open(os.path.join(os.path.dirname(__file__), 'nya-ns5.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print(len(ut), 'texter')
