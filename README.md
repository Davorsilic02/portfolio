# Portfolio — Davor Silic

Sito personale, tratto dal file Figma "Silic_Davor_ONE" (Inter, JetBrains Mono).

- Pagine nella cartella principale: `index.html` (home), `progetti.html`, `progetto-01.html` … `progetto-09.html`, `about.html`, `contatti.html`; colonne con la griglia Bootstrap 5.3.8 (`css/bootstrap-grid.css`, da non modificare), stile in `style.css`.
- `classica/`: solo rimandi alle pagine nuove, per non rompere i vecchi link.
- `creativa/`: sito separato, con pagine e stile propri. Nessun collegamento tra i due siti. Usa anch'esso `img/`, `video/` e `js/main.js`.

Quando cambi `style.css` o `js/main.js`, aumenta il numero `?v=` in tutte le pagine: così chi ha già visitato il sito non resta con lo stile vecchio.

Immagini in `img/` (WebP in più larghezze: `nome-<larghezza>.webp`), video in `video/`, script in `js/main.js`.

Anteprima locale: `python -m http.server 8000` dalla cartella, poi http://localhost:8000.
