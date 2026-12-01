# Atelier — Live Photography

Sito statico, senza framework e senza passaggi di compilazione. È compatibile con Netlify Drop e con il deploy automatico da GitHub.

## Pubblicazione iniziale su Netlify Drop
1. Estrai lo ZIP sul computer.
2. Apri https://app.netlify.com/drop.
3. Trascina la cartella `atelier-gallerie` (quella che contiene `index.html`, `gallery.html`, `galleries.json` e `assets`).
4. Netlify pubblicherà il sito e mostrerà il suo indirizzo `.netlify.app`.

## Aggiungere fotografie
Le gallerie sono definite nel file `galleries.json`. Per ogni foto aggiungi un oggetto nell'array `photos` con `src` e, facoltativamente, `caption` e `alt`.

Esempio:
```json
{
  "id": "matrimonio-luca-anna",
  "title": "Luca & Anna",
  "subtitle": "Matrimonio · 2026",
  "category": "WEDDING",
  "description": "Una giornata piena di luce.",
  "cover": "images/luca-anna/01.jpg",
  "photos": [
    { "src": "images/luca-anna/01.jpg", "caption": "La cerimonia", "alt": "Gli sposi durante la cerimonia" },
    { "src": "images/luca-anna/02.jpg", "caption": "Un momento insieme" }
  ]
}
```

Per aggiungere una galleria:
1. Crea una cartella in `images`, ad esempio `images/luca-anna`.
2. Carica lì le foto (JPG, PNG o WebP; usa nomi semplici senza spazi, ad esempio `01.jpg`).
3. Aggiungi un nuovo oggetto dentro l'array `galleries` di `galleries.json`, separandolo dagli altri con una virgola.
4. Imposta `cover` sul percorso della foto che vuoi usare come copertina.
5. Salva e pubblica le modifiche.

L'`id` deve essere unico e composto preferibilmente da lettere minuscole, numeri e trattini. L'indirizzo della pagina sarà `gallery.html?g=ID`.

## Gestione tramite GitHub (consigliata)
1. Crea un repository GitHub, ad esempio `atelier-gallerie`.
2. Carica tutti i file e le cartelle di questo progetto nel repository (non caricare solo lo ZIP: prima estrailo).
3. Su Netlify scegli **Add new project → Import an existing project → GitHub**.
4. Autorizza Netlify, seleziona il repository e pubblica. Non servono build command né publish directory: il sito è statico e `index.html` si trova nella root.
5. Da quel momento, ogni modifica salvata su GitHub nel branch di produzione (normalmente `main`) avvia automaticamente un nuovo deploy su Netlify.

Per aggiungere foto direttamente da GitHub: apri il repository → **Add file → Upload files** → trascina le immagini nella cartella desiderata (puoi creare prima una cartella aggiungendo un file al suo interno) → **Commit changes**. Poi modifica `galleries.json` con **Add file → Create new file** oppure apri il file e premi la matita per modificarlo. Dopo il commit, Netlify aggiornerà il sito automaticamente se il repository è collegato.

## Nota sulle immagini
Le fotografie caricate nel repository saranno pubbliche insieme al sito: non usare questo sistema per consegnare immagini che devono rimanere private. Per gallerie molto grandi o file originali pesanti, è preferibile un servizio di archiviazione/CDN dedicato.


## Gallerie dimostrative
Il progetto include esempi per **concerti**, **eventi** e **sport**. Le immagini SVG presenti sono segnaposto grafici: sostituiscile con le tue fotografie JPG, PNG o WebP aggiornando i percorsi in `galleries.json`.
