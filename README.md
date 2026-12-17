# Turnier-Mixer

Live: https://sebschroeer18-stack.github.io/turnier-mixer/

Turnier mit wechselnden Teams und Einzelwertung nach Nummern (Handball, auch andere Ballsportarten).

- **Turnierform:** gemischte Teams (jeder zählt für sich) oder feste Teams (Teamwertung; auslosen oder selbst einteilen). Teamnamen nur bei festen Teams, je Gruppe gespeichert.
- **Mischen:** gleich große Teams; Gesetzte gleich verteilt; möglichst wenige Wiederholungen bei den Mitspielern.
- **Felder:** 1 bis 4. Spiele eines Durchgangs laufen gleichzeitig mit gemeinsamer Uhr; jedes Team höchstens einmal je Durchgang (für 4 Felder 8 Teams). Im laufenden Turnier änderbar.
- **Schiris:** ohne oder 1 bis 4 je Spiel aus dem pausierenden Team, zuerst wer am seltensten gepfiffen hat; im Spiel änderbar. Bei 2 Teams: Lehrkraft.
- **Wertung „Mit Gegentoren“:** Sieg 2, Unentschieden 1 (einstellbar). Rang: Punkte, Tordifferenz, erzielte Tore, Siebenmeterwerfen.
- **Wertung „Nur Punkte“** (z. B. Völkerball): erzielte Punkte werden addiert, Gegentreffer zählen nicht; Extrapunkte je Sieg einstellbar. Rang: Punkte, Siege, Stechen.
- **Uhr:** feste Spielzeit mit Countdown-Ton (3, 2, 1, Schlusston bei 00:00) oder Stoppuhr.
- **Ton:** „Arcade Countdown“ von freesound_community, bearbeitet und in `index.html` eingebettet. Die Originaldatei bleibt lokal.
- **Teilnehmer:** wahlweise Nummern oder Namen. Namenslisten werden als Gruppen gespeichert, inklusive Gesetzter.
- **Daten:** Turnier und Namen liegen ausschließlich auf dem jeweiligen Gerät (localStorage), nie in den App-Dateien. Keine Namenslisten hier ablegen.
- **Aufbau:** `index.html` (alles in einer Datei), `sw.js` (offline), `manifest.json`, `test.js` (`node test.js`).
- **Updates:** Cache-Version in `sw.js` erhöhen, committen, pushen.
