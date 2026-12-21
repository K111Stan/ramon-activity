# Elefanten-Activity (Kindergarten Edition ab 4 Jahren)

Ein interaktives Familienspiel für bis zu 4 Spieler, angelehnt an **Activity Kindergarten** ab 4 Jahren – liebevoll gestaltet im warmen Kinderbuch-Stil und optimiert fürs Tablet im Browser (auch offline als PWA installierbar).

## Funktionen

- **3 Spielmodi (2–4 Spieler)**
  - **2 Teams (Original):** Zwei Elefanten ziehen um die Wette zum Badesee.
  - **Jeder-gegen-Jeden:** Bis zu 4 eigene Elefanten – der erratende Mitspieler bekommt einen Bonusschritt (+1)!
  - **Kooperativ:** Alle helfen gemeinsam einem Elefanten bis zum See.
- **Original-Spielregeln (ohne Würfel)**
  - Jede Karte hat eine Rückenfarbe (**Rot**, **Gelb**, **Grün**, **Blau**).
  - Wird der Begriff erraten, hüpft der Elefant zum **nächsten Fußabdruck dieser Farbe** – oder direkt in den See!
  - Variable Spielplanlänge: **Kurz (12)**, **Mittel (16)** oder **Lang (24 Felder)**.
- **Fairer Ablauf für kleine Kinder**
  - Direkt nach dem Kartenziehen erscheint der Vollbild-Hinweis **„STOPP! Augen zuhalten!“** (mit Vorlese-Stimme und Namen der Mitspieler).
  - **48 illustrierte Begriffskarten** (Tiere, Tätigkeiten, Sachen & Fahrzeuge, Essen & Natur) – **jeder Begriff mit Kinderbuch-Bild UND Großbuchstaben-Text**.
  - **Freie Wahl der Darstellungsart:** Pantomime, Erklären oder direkt **Zeichnen auf dem integrierten Tablet-Zeichenbrett** (Finger/Stift, 8 Farben, 3 Pinselgrößen, Radierer, Rückgängig).
  - **Gedrückt halten zum Spicken**, falls der Begriff zwischendurch vergessen wird.
  - **Optionaler sanfter Timer:** Standardmäßig aus (kein Zeitdruck für 4-Jährige), auf Wunsch 60 / 90 / 120 Sekunden.
  - **Vorlese-Stimme (de-DE)** und sanfte Soundeffekte separat ein-/ausschaltbar.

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
