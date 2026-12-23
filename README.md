# Essens Yoga – Pilates

Den her app er din pilatesbog på telefonen. Du åbner **Mine programmer**, retter en time, og trykker **Undervis**, når holdet står klar. Alt er på dansk, og appen kan ligge på hjemmeskærmen som en almindelig app.

Du behøver ikke at kunne kode for at passe den. Når projektet ligger på GitHub og er forbundet til ChatGPT Codex, kan du skrive på helt almindeligt dansk, hvad du gerne vil have ændret.

## Det kan du allerede

- Se dine programmer på forsiden **Mine programmer**
- Lave et nyt program med **+ Nyt program**
- Åbne et program, skifte øvelser, ændre minutter og flytte rækkefølgen
- Oprette og rette øvelser fra øvelsesvælgeren
- Slette et program, når du har bekræftet det
- Undervise med stor skrift, timer og **Næste**

Appen husker dine ændringer på telefonen. Der er ikke noget login.

De syv nye programmer er:

- Deep Core & Posture
- Booty Burn
- Sexy, Sculpted Arms
- Toned & Lean Legs
- Abs & Waist Burn
- Sideline Sculpt
- Standing Arms & Abs

## Giv ChatGPT lov til at hjælpe dig

1. Pak projektet ud, hvis du har fået det som en zip-fil.
2. Opret en konto på [github.com](https://github.com), hvis du ikke har en.
3. Lav et nyt repository, for eksempel `essens-yoga-pilates`.
4. Upload alle filerne fra projektmappen. Lad være med at uploade mapperne `node_modules` og `dist`, hvis de dukker op. De bliver lavet igen, når projektet bygges.
5. Gå til [chatgpt.com/codex](https://chatgpt.com/codex) og log ind med din ChatGPT-konto.
6. Forbind Codex til GitHub, og vælg dit repository.
7. Skriv på dansk, hvad du gerne vil have lavet. Codex læser selv filen `AGENTS.md`, så den kender appens regler.

Når Codex er færdig, kan den gemme ændringen i GitHub. Hvis siden er sat op som beskrevet nedenfor, kommer den nye version automatisk online.

### Eksempler du kan indsætte

> Tilføj et nyt program, der hedder Rolig hofte. Det skal vare cirka 12 minutter, være til let øvede, og bruge måtte. Start med vejrtrækning og slut med afspænding. Behold det varme, lyse design.

> I programmet Booty Burn skal Clam Shell komme før Donkey Kicks. Ret ikke de andre programmer.

> Tilføj en ny øvelse, der hedder Hoftecirkler. Den hører til Ben & balance, varer 4 minutter, og skal have en kort dansk instruktion og et cue, jeg kan sige højt.

> Gør knappen Undervis lidt større på iPhone, men behold farverne, skrifttyperne og forsiden Mine programmer.

> Ret beskrivelsen på Sideline Sculpt, så der står, at den er gravid-venlig. Lad billedet og øvelserne være, som de er.

Skriv gerne, hvad der ikke må ændres. For eksempel: "Behold dansk tekst, og kald dem programmer, ikke timer."

## Få appen online og ind på iPhone

Den nemmeste faste løsning er at forbinde GitHub-repositoryet til en gratis host. Så bliver siden opdateret, hver gang der kommer en ændring.

**Netlify**

1. Opret en gratis konto på [netlify.com](https://www.netlify.com).
2. Vælg at importere dit GitHub-repository.
3. Sæt build command til `npm run build`.
4. Sæt publish directory til `dist`.
5. Gem. Netlify giver dig en adresse, der ender på `netlify.app`. Du kan senere sætte dit eget domæne på.

**Cloudflare Pages**

1. Opret en gratis konto på [pages.cloudflare.com](https://pages.cloudflare.com).
2. Forbind det samme GitHub-repository.
3. Sæt build command til `npm run build`.
4. Sæt output directory til `dist`.
5. Gem, og brug den adresse, Cloudflare giver dig.

Siden skal ligge i roden af adressen, så både forsiden, ikonet og offline-filen kan findes.

På iPhone:

1. Åbn adressen i **Safari**. Det skal være Safari, ikke kun en besked eller Instagram.
2. Tryk på **Del**.
3. Tryk på **Føj til hjemmeskærm**.
4. Åbn appen fra det nye ikon.

Efter første besøg kan den bruges uden net, når den er åbnet fra hjemmeskærmen. Det kræver en nyere iPhone med iOS 16.4 eller nyere.

## Til den, der bygger projektet

Appen er en statisk Vite- og TypeScript-side uden server.

```bash
npm install
npm run dev
npm run check
npm run build
npm run preview
```

`npm run build` skriver den færdige side til `dist/`. `npm run preview` viser den mappe lokalt. `npm run icons` laver ikonerne igen, hvis logoet i `public/brand/` bliver skiftet. Det kræver Chrome.

Programmerne ligger i `src/classes.ts`. Øvelserne ligger i `src/data/pilates.ts`, og deres fase og standardtid ligger i `src/data/catalog.ts`. Billederne til de syv programmer ligger i `public/programs/`. Udseendet ligger i `src/styles.css`.

Codex og andre kodeassistenter skal læse `AGENTS.md` før de ændrer noget. Gemte programmer ligger i telefonens `localStorage` under `essensyoga.classes.v1`. Skift ikke det navn, og skift ikke id på et program eller en øvelse, der allerede er i brug.
