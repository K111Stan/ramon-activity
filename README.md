# Fantasie-Activity (Kindergarten Edition ab 4 Jahren)

Ein interaktives Familienspiel für bis zu 4 Spieler, angelehnt an **Activity Kindergarten** ab 4 Jahren – liebevoll gestaltet im warmen Kinderbuch-Stil und optimiert fürs Tablet im Browser (auch offline als PWA installierbar).

## Funktionen

- **3 Spielmodi (2–4 Spieler)**
  - **2 Teams (Original):** Zwei Spielfiguren ziehen um die Wette zum Ziel.
  - **Jeder-gegen-Jeden:** Bis zu 4 eigene Figuren – der erratende Mitspieler bekommt einen Bonusschritt (+1)!
  - **Kooperativ:** Alle helfen gemeinsam einer Figur bis ins Ziel.
- **6 wählbare Spielbretter**
  - **Wiesen-Badesee**, **Märchenschloss**, **Eispalast**, **Korallenriff**, **Lebkuchenland** und **Pokémon-Tal** – jeweils mit eigenem Design, passenden Feld-Symbolen und individuellem Ziel.
- **22 wählbare Spielfiguren & Animationen**
  - **Tiere:** Elefant (in 4 Farben), Löwe, Hase, Frosch, Katze.
  - **Pokémon (5):** Bisasam, Glumanda, Schiggy, Pikachu und Evoli.
  - **Disney-Figuren:** Micky Maus, Minnie Maus, Elsa, Olaf, Rapunzel, Mutter Gothel, Simba, Stitch, Arielle.
  - **Märchen & Fantasie:** Einhorn, Lebkuchenmann, Lebkuchenfrau.
  - Sichtbares Feld-für-Feld-Hüpfen, Charakter-Animationen und Antipp-Sounds.
- **Kind oder Erwachsener einstellbar**
  - Kinder spielen entspannt ohne Zeitdruck (oder mit optionaler Sanduhr: 60 / 90 / 120 s).
  - Erwachsene erhalten **vor jeder Aufgabe eine klare Zeitvorgabe** (20 / 30 / 45 s) – läuft die Zeit ab, zählt die Karte automatisch als *nicht erraten*.
- **Original-Spielregeln (ohne Würfel)**
  - Jede Karte hat eine Rückenfarbe (**Rot**, **Gelb**, **Grün**, **Blau**).
  - Wird der Begriff erraten, hüpft die Figur zum **nächsten Feld dieser Farbe** – oder direkt ins Ziel!
  - Variable Spielplanlänge: **Kurz (12)**, **Mittel (16)** oder **Lang (24 Felder)**.
- **Fairer Ablauf für kleine Kinder**
  - Direkt nach dem Kartenziehen erscheint der Vollbild-Hinweis **„STOPP! Augen zuhalten!“** (mit Vorlese-Stimme und Namen der Mitspieler).
  - **144 illustrierte Begriffskarten** (36 Tiere, 36 Tätigkeiten, 36 Sachen & Fahrzeuge, 36 Essen & Natur) – **jeder Begriff mit Bild UND Großbuchstaben-Text**.
  - **Freie Wahl der Darstellungsart:** Pantomime, Erklären oder direkt **Zeichnen auf dem integrierten Tablet-Zeichenbrett** (Finger/Stift, 8 Farben, 3 Pinselgrößen, Radierer, Rückgängig).
  - **Gedrückt halten zum Spicken**, falls der Begriff zwischendurch vergessen wird.
  - **Automatische Ergebnis-Ansage (de-DE):** Beim Aufdecken wird das Wort und wer wie viele Felder vorrücken darf automatisch vorgelesen.

## Auf dem Tablet spielen (PWA)

1. Öffne die veröffentlichte Seite im Tablet-Browser (z. B. Safari auf dem iPad oder Chrome auf Android):  
   `https://k111stan.github.io/ramon-activity/`
2. Optional zum Startbildschirm hinzufügen:
   - **iPad (Safari):** Teilen-Symbol → *„Zum Home-Bildschirm“*
   - **Android (Chrome):** Menü (⋮) → *„App installieren“* bzw. *„Zum Startbildschirm hinzufügen“*
3. Danach läuft das Spiel im Vollbildmodus und funktioniert auch offline!

## Lokal entwickeln & testen

```bash
npm install
npm run dev      # Entwicklungsserver starten
npm test         # Unit-Tests der Spiel-Logik (Vitest)
npm run build    # TypeScript-Prüfung & Produktions-Build in dist/
```
