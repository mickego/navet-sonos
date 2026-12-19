"""Spoken phrases for the extra languages (sv/en live in speech.py)."""

from __future__ import annotations

# greeting: night (<5), morning (<10), forenoon (<12), afternoon (<17/18), evening (<22), late night
# time/date: str.format templates. date fields: day (weekday name), d (day number), month (name)
LANG: dict[str, dict] = {
    "de": {
        "greet": ["Gute Nacht", "Guten Morgen", "Guten Vormittag", "Guten Tag", "Guten Abend", "Gute Nacht"],
        "time": "Es ist {h:02d}:{m:02d} Uhr",
        "date": "Heute ist {day}, der {d}. {month}",
        "weather": "Das Wetter ist gerade ",
        "is": "ist",
        "days": ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"],
        "months": ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"],
        "units": {"°C": "Grad", "°F": "Grad Fahrenheit", "%": "Prozent", "km/h": "Kilometer pro Stunde", "m/s": "Meter pro Sekunde", "kWh": "Kilowattstunden", "W": "Watt", "kW": "Kilowatt", "hPa": "Hektopascal", "mm": "Millimeter", "V": "Volt", "A": "Ampere"},
    },
    "nb": {
        "greet": ["God natt", "God morgen", "God formiddag", "God ettermiddag", "God kveld", "God natt"],
        "time": "Klokken er {h:02d}:{m:02d}",
        "date": "I dag er det {day} den {d}. {month}",
        "weather": "Været akkurat nå er ",
        "is": "er",
        "days": ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"],
        "months": ["januar", "februar", "mars", "april", "mai", "juni", "juli", "august", "september", "oktober", "november", "desember"],
        "units": {"°C": "grader", "°F": "grader Fahrenheit", "%": "prosent", "km/h": "kilometer i timen", "m/s": "meter per sekund", "kWh": "kilowattimer", "W": "watt", "kW": "kilowatt", "hPa": "hektopascal", "mm": "millimeter", "V": "volt", "A": "ampere"},
    },
    "da": {
        "greet": ["Godnat", "God morgen", "God formiddag", "God eftermiddag", "God aften", "Godnat"],
        "time": "Klokken er {h:02d}:{m:02d}",
        "date": "I dag er det {day} den {d}. {month}",
        "weather": "Vejret lige nu er ",
        "is": "er",
        "days": ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"],
        "months": ["januar", "februar", "marts", "april", "maj", "juni", "juli", "august", "september", "oktober", "november", "december"],
        "units": {"°C": "grader", "°F": "grader Fahrenheit", "%": "procent", "km/h": "kilometer i timen", "m/s": "meter i sekundet", "kWh": "kilowatttimer", "W": "watt", "kW": "kilowatt", "hPa": "hektopascal", "mm": "millimeter", "V": "volt", "A": "ampere"},
    },
    "fi": {
        "greet": ["Hyvää yötä", "Hyvää huomenta", "Hyvää päivää", "Hyvää päivää", "Hyvää iltaa", "Hyvää yötä"],
        "time": "Kello on {h:02d}.{m:02d}",
        "date": "Tänään on {day} {d}. {month}ta",
        "weather": "Sää juuri nyt on ",
        "is": "on",
        "days": ["maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai", "sunnuntai"],
        "months": ["tammikuu", "helmikuu", "maaliskuu", "huhtikuu", "toukokuu", "kesäkuu", "heinäkuu", "elokuu", "syyskuu", "lokakuu", "marraskuu", "joulukuu"],
        "units": {"°C": "astetta", "°F": "Fahrenheit-astetta", "%": "prosenttia", "km/h": "kilometriä tunnissa", "m/s": "metriä sekunnissa", "kWh": "kilowattituntia", "W": "wattia", "kW": "kilowattia", "hPa": "hehtopascalia", "mm": "millimetriä", "V": "volttia", "A": "ampeeria"},
    },
    "fr": {
        "greet": ["Bonne nuit", "Bonjour", "Bonjour", "Bon après-midi", "Bonsoir", "Bonne nuit"],
        "time": "Il est {h:02d} heures {m:02d}",
        "date": "Aujourd'hui nous sommes {day} {d} {month}",
        "weather": "Le temps en ce moment est ",
        "is": "est",
        "days": ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"],
        "months": ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
        "units": {"°C": "degrés", "°F": "degrés Fahrenheit", "%": "pour cent", "km/h": "kilomètres par heure", "m/s": "mètres par seconde", "kWh": "kilowattheures", "W": "watts", "kW": "kilowatts", "hPa": "hectopascals", "mm": "millimètres", "V": "volts", "A": "ampères"},
    },
    "es": {
        "greet": ["Buenas noches", "Buenos días", "Buenos días", "Buenas tardes", "Buenas tardes", "Buenas noches"],
        "time": "Son las {h:02d}:{m:02d}",
        "date": "Hoy es {day}, {d} de {month}",
        "weather": "El tiempo ahora es ",
        "is": "es",
        "days": ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"],
        "months": ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"],
        "units": {"°C": "grados", "°F": "grados Fahrenheit", "%": "por ciento", "km/h": "kilómetros por hora", "m/s": "metros por segundo", "kWh": "kilovatios hora", "W": "vatios", "kW": "kilovatios", "hPa": "hectopascales", "mm": "milímetros", "V": "voltios", "A": "amperios"},
    },
}


def greeting(lang: str, hour: int) -> str:
    g = LANG[lang]["greet"]
    if hour < 5:
        return g[0]
    if hour < 10:
        return g[1]
    if hour < 12:
        return g[2]
    if hour < 17:
        return g[3]
    if hour < 22:
        return g[4]
    return g[5]
