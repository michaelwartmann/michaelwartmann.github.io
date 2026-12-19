# Leaf Lotse

Deutschsprachige installierbare PWA für den Nissan LEAF ZE2 (europäische Generation Modelljahr 2026).
Unabhängig von Nissan; keine Fahrzeugsteuerung, keinerlei VIN im Quellcode.

- Spracheingabe: Web Speech API, falls vom Browser unterstützt; sonst Tastatur.
- Sprachausgabe: lokale Browser-Sprachsynthese.
- Handbuch: PDF.js (CDN, Version 4.10.38); Original-Nissan-PDFs direkt laden, bei CORS-Fehler einmal manuell herunterladen und importieren; seitenweiser Textindex in IndexedDB. Kein Spiegeln der Hersteller-PDFs.
- KI: vorhandener, von Michael genehmigter OpenRouter-Proxy; nur Frage und passende Auszüge werden gesendet. Quellen werden numerisch zugeordnet. Keine persönliche FIN speichern. Ohne Treffer keine generative Antwort; bei Ausfall kuratierte Kurzantworten bzw. Handbuchfundstellen.
- Installation: Chrome/Android oder Safari/iOS, über Browser-Menü „Zum Startbildschirm“. App-Shell wird offline gecacht; KI und erster PDF-Import benötigen Internet.

Keine sicherheitskritischen Entscheidungen allein auf Basis einer KI treffen. Nicht während der Fahrt bedienen.
