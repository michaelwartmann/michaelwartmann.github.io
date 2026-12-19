# Leaf Lotse

Deutschsprachige installierbare PWA für den Nissan LEAF ZE2 (Europa, Modelljahr 2026).
Unabhängig von Nissan; keine Fahrzeugsteuerung, keine FIN im Quellcode.

- Spracheingabe: Web Speech API; Tastatur als Alternative.
- Sprachausgabe: Browser-Sprachsynthese.
- Handbuch: zentraler Vercel-Server, Index aus dem deutschen Originalhandbuch OM25DE-0ZE2E1EUR (Februar 2026, 545 PDF-Seiten); kein Upload durch Nutzer, keine Hersteller-PDFs im öffentlichen Repository.
- KI: vorhandener OpenRouter-Proxy; Frage und passende Handbuchauszüge, verlinkte PDF-Seiten. Bei Ausfall Handbuchfundstellen / Offline-Kurzhilfe.
- Installation: Chrome/Android oder Safari/iOS, Browser-Menü „Zum Startbildschirm“. App-Shell offline verfügbar; zentrale Suche und KI benötigen Internet.

Keine sicherheitskritischen Entscheidungen allein auf Basis einer KI treffen. Nicht während der Fahrt bedienen.

Backend source is in `backend-source/`. Generate the private manual module locally using `python index_manual.py /path/to/manual.pdf` (requires pdftotext); deploy the backend folder to Vercel, not the generated module to GitHub. Production API: https://leaf-lotse.vercel.app/api/ask. The server uses best-effort per-instance throttling, not a hard global spending cap.
