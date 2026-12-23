import type { Discipline, Exercise } from "./types";

/**
 * Pilates Matwork for Essens Yoga.
 *
 * Default sets follow the printed program (60 minutter · Styrke ·
 * Stabilitet · Kropskontrol · Mobilitet). Handwritten edits are applied:
 * bækkentip, bold + håndvægte i shoulder bridge, pointede tæer og flex
 * fod i single leg circles, bold + vægt i side leg lifts, Clam Shell,
 * Donkey Kicks med vægt, Prone Swimming, and the new area order
 * (arme for sig, hofter på hver side, The Hundred flyttet til mave).
 * The arrow beside Vinduesvisker is ignored.
 *
 * Clam Shell and Prone Swimming were handwritten additions without a
 * printed description, so those two instructions are written for the app.
 * Sets flagged `example: true` are stand-ins the instructor can replace.
 *
 * To add an exercise: append it to `exercises`, then reference its id
 * from a set. Do not edit exercises in the running app.
 */

const MAATTE = "Pilatesmåtte";
const BOLD = "Lille pilatesbold";
const VAEGTE = "Lette håndvægte";
const POLSTRING = "Polstring under knæene";

export const exercises: Exercise[] = [
  {
    id: "lateral-breathing",
    name: "Lateral Breathing",
    instruction:
      "Lig på ryggen med bøjede knæ. Placér hænderne på de nederste ribben. Træk vejret ind gennem næsen, og mærk ribbenene udvide sig til siderne. Pust ud, og mærk ribbenene samle sig igen.",
    dosage: "Nogle rolige åndedrag",
    sides: "none",
    props: [MAATTE],
    cue: "Træk vejret ind i siderne af brystkassen. På udåndingen samler du blidt ribbenene igen.",
  },
  {
    id: "vinduesvisker",
    name: "Vinduesvisker med ben",
    instruction:
      "Lig på ryggen med fødderne i måtten. Lad begge knæ falde roligt til den ene side, tilbage til midten og videre til den anden side. Hold skuldrene i måtten.",
    dosage: "8-10 gentagelser",
    sides: "alternating",
    props: [MAATTE],
    cue: "Lad knæene falde blidt fra side til side som vinduesviskere. Bevæg dig roligt, og mærk bevægelsen omkring hofter og lænd.",
  },
  {
    id: "pelvic-tilt",
    name: "Pelvic Tilt – Bækkentip",
    instruction:
      "Lig på ryggen med bøjede knæ og en lille bold mellem knæene. Pres ganske let ind mod bolden. Pust ud, og vip bækkenet, så lænden nærmer sig måtten. Træk vejret ind, og vend tilbage til neutral.",
    dosage: "8-10 gentagelser",
    sides: "none",
    props: [MAATTE, BOLD],
    cue: "Vip bækkenet ganske blidt. Tænk på, at skambenet bevæger sig op mod navlen.",
  },
  {
    id: "shoulder-bridge",
    name: "Shoulder Bridge – bold og håndvægte",
    instruction:
      "Bolden bliver mellem knæene. Pres let ind mod bolden. Pust ud, og løft bækkenet, så kroppen danner en diagonal linje fra skuldre til knæ. Hold kort, og rul langsomt ned igen. Hold en let håndvægt i hver hånd langs kroppen.",
    dosage: "8-10 gentagelser",
    sides: "none",
    props: [MAATTE, BOLD, VAEGTE],
    cue: "Løft én ryghvirvel ad gangen. Mærk arbejdet i balder og baglår, og sænk lige så kontrolleret.",
  },
  {
    id: "knee-folds",
    name: "Knee Folds",
    instruction:
      "Lig på ryggen med fødderne i måtten. Løft det ene ben til tabletop, så knæet er over hoften. Sæt foden roligt ned igen, og skift side.",
    dosage: "8-10 gentagelser på hvert ben",
    sides: "alternating",
    props: [MAATTE],
    cue: "Løft ét ben ad gangen uden at bevæge bækkenet. Hold kroppen helt rolig.",
  },
  {
    id: "toe-taps",
    name: "Toe Taps",
    instruction:
      "Begge ben i tabletop. Sænk den ene fod roligt mod måtten, før benet tilbage, og skift side. Hold bækkenet stabilt.",
    dosage: "8-10 gentagelser på hvert ben",
    sides: "alternating",
    props: [MAATTE],
    cue: "Sænk foden mod måtten, og løft den tilbage igen. Hold maven aktiv, og undgå at lænden svajer.",
  },
  {
    id: "single-leg-circles",
    name: "Single Leg Circles",
    instruction:
      "Lig på ryggen med det ene ben løftet og pointede tæer. Det andet ben ligger langt langs måtten med foden i flex. Tegn små cirkler med det løftede ben, mens bækkenet holdes stabilt. Skift retning.",
    dosage: "8 cirkler i hver retning",
    sides: "unilateral",
    props: [MAATTE],
    cue: "Lad benet tegne cirkler, mens bækkenet bliver helt roligt.",
  },
  {
    id: "side-leg-lifts",
    name: "Side Leg Lifts – med bold og vægt",
    instruction:
      "Lig på siden med overkroppen lang. Løft det øverste ben til cirka hoftehøjde, og sænk langsomt. Hold tæerne fremad, og undgå at rulle hoften bagud. Tag den lille pilatesbold og en let håndvægt med.",
    dosage: "10-12 gentagelser",
    sides: "unilateral",
    props: [MAATTE, BOLD, VAEGTE],
    cue: "Løft benet uden at rulle hoften bagud. Bevægelsen skal være rolig og kontrolleret.",
  },
  {
    id: "clam-shell",
    name: "Clam Shell (Muslingen)",
    instruction:
      "Lig på siden med hofter og knæ bøjet og fødderne samlet. Hold bækkenet stabilt, og løft det øverste knæ, så benet åbner som en musling. Sænk roligt. Undgå at rulle hoften bagud.",
    dosage: "10-12 gentagelser",
    sides: "unilateral",
    props: [MAATTE],
    cue: "Hold fødderne samlede, og åbn kun i knæet. Bækkenet bliver helt roligt.",
  },
  {
    id: "donkey-kicks",
    name: "Donkey Kicks – med vægt",
    instruction:
      "På alle fire. Hold det ene knæ bøjet cirka 90 grader, og læg en let håndvægt i knæhasen. Pres hælen op mod loftet. Hold ryggen stabil, og sænk kontrolleret.",
    dosage: "10 løft, 10 små pulser og 10 små løft i toppen",
    sides: "unilateral",
    props: [MAATTE, VAEGTE, POLSTRING],
    cue: "Pres hælen op mod loftet, men lad ryggen være stabil. Det er balden, der skal arbejde.",
    option: "Brug polstring under knæene. Tilpas hvis knæene generes.",
  },
  {
    id: "biceps-curls",
    name: "Biceps Curls – håndvægte",
    instruction:
      "Sid behageligt med en let håndvægt i hver hånd. Hold overarmene tæt ind til kroppen. Bøj albuerne, før hænderne op mod skuldrene, og sænk langsomt.",
    dosage: "10-12 gentagelser",
    sides: "none",
    props: [MAATTE, VAEGTE],
    cue: "Hold overarmene tæt ind til kroppen. Løft og sænk roligt uden at svinge med kroppen.",
  },
  {
    id: "triceps-kickbacks",
    name: "Triceps Kickbacks – håndvægte",
    instruction:
      "Stå let foroverbøjet med en håndvægt i hver hånd. Bøj albuerne, og hold dem tæt ind til kroppen. Stræk underarmene bagud, og bøj langsomt igen.",
    dosage: "10-12 gentagelser",
    sides: "none",
    props: [VAEGTE],
    cue: "Hold albuerne stille. Stræk armene bagud, og mærk arbejdet på bagsiden af overarmene. Hold ryggen lang og stabil.",
  },
  {
    id: "the-hundred",
    name: "The Hundred",
    instruction:
      "Lig på ryggen med benene i tabletop. Stræk armene langs kroppen, og pump armene småt og kontrolleret. Træk vejret ind over fem pulsslag og ud over fem.",
    dosage: "5-10 runder",
    sides: "none",
    props: [MAATTE],
    cue: "Hold armene lange, og lad bevægelsen komme fra skuldrene. Træk vejret roligt og rytmisk.",
    option: "Hold hovedet i måtten eller sæt fødderne ned. Start uden håndvægte.",
  },
  {
    id: "chest-lift",
    name: "Chest Lift",
    instruction:
      "Lig på ryggen med hænderne let bag hovedet. Pust ud, og løft hoved og skuldre fra måtten. Kig diagonalt frem mod knæene, og sænk langsomt.",
    dosage: "8-10 gentagelser",
    sides: "none",
    props: [MAATTE],
    cue: "Lad brystbenet bevæge sig op mod loftet. Hænderne støtter hovedet – de trækker ikke i nakken.",
  },
  {
    id: "double-leg-stretch",
    name: "Double Leg Stretch",
    instruction:
      "Lig på ryggen med knæene trukket ind mod brystet. Pust ud, og stræk arme og ben væk fra kroppen. Før armene rundt, og træk knæene ind igen.",
    dosage: "6-8 gentagelser",
    sides: "none",
    props: [MAATTE],
    cue: "Gør kroppen lang, og saml dig igen. Stræk kun benene så langt væk, som du kan kontrollere.",
    option: "Hold hovedet i måtten, og lad benene blive højere.",
  },
  {
    id: "prone-arm-sweep",
    name: "Prone Arm Sweep",
    instruction:
      "Lig på maven med hænderne under panden. Løft brystet ganske lidt, før armene ud til siden i en T-position og videre langs kroppen mod hofterne. Før armene tilbage, og sænk.",
    dosage: "6-8 gentagelser",
    sides: "none",
    props: [MAATTE],
    cue: "Løft ganske lidt gennem brystet. Før armene roligt rundt, og mærk arbejdet mellem skulderbladene.",
  },
  {
    id: "prone-swimming",
    name: "Prone Swimming",
    instruction:
      "Lig på maven med armene strakt frem og benene lange. Løft ganske lidt gennem brystet, og svøm skiftevis med modsat arm og ben i små, rolige bevægelser. Hold nakken lang, og lad lænden blive stille.",
    dosage: "6-8 gentagelser til hver side",
    sides: "alternating",
    props: [MAATTE],
    cue: "Bevæg dig småt og roligt. Mærk ryggen arbejde, uden at svaje i lænden.",
  },
  {
    id: "bird-dog",
    name: "Bird Dog",
    instruction:
      "På alle fire. Stræk modsatte arm og ben væk fra kroppen. Hold bækkenet parallelt med måtten, og undgå at rotere i bækkenet. Før arm og ben tilbage, og skift side.",
    dosage: "8 gentagelser på hver side",
    sides: "alternating",
    props: [MAATTE],
    cue: "Ræk langt i begge retninger. Hold hofterne parallelle med måtten, og undgå at rotere i bækkenet.",
  },
  {
    id: "mermaid",
    name: "Mermaid",
    instruction:
      "Sid i en behagelig position. Placér den ene hånd i måtten, og før den anden arm op over hovedet. Bøj overkroppen blidt til siden. Gentag på den anden side.",
    dosage: "3-4 gentagelser på hver side",
    sides: "both",
    props: [MAATTE],
    cue: "Skab længde gennem siden af kroppen. Træk vejret roligt ind i det stræk, du mærker.",
  },
  {
    id: "spine-twist",
    name: "Spine Twist – evt. én let håndvægt",
    instruction:
      "Sid med benene strakte eller let bøjede. Hold eventuelt en let håndvægt med begge hænder foran brystet. Træk vejret ind, skab længde, og pust ud, mens du roterer overkroppen.",
    dosage: "6 gentagelser på hver side",
    sides: "both",
    props: [MAATTE, "Let håndvægt, valgfri"],
    cue: "Bliv høj gennem rygsøjlen, og lad rotationen komme fra overkroppen.",
  },
  {
    id: "figure-four",
    name: "Figure Four Stretch",
    instruction:
      "Lig på ryggen. Placér den ene ankel over det modsatte lår. Bliv i positionen, eller træk benene forsigtigt ind mod brystet. Mærk strækket i balden.",
    dosage: "30 sekunder på hver side",
    sides: "both",
    props: [MAATTE],
    cue: "Lad hoften give slip. Du skal mærke et behageligt stræk – ikke presse dig ind i det.",
  },
  {
    id: "relaxation",
    name: "Relaxation",
    instruction:
      "Lig på ryggen med armene langs kroppen. Lad skuldrene synke, slip spændinger i kæbe og ansigt, og lad vejrtrækningen blive naturlig.",
    dosage: "2-3 minutter",
    sides: "none",
    props: [MAATTE],
    cue: "Mærk kroppen mod måtten. Giv slip på det, du ikke længere behøver at holde.",
  },

  // Example-set exercises. Short mat variations, not from the printout.
  {
    id: "baekkentip-uden",
    name: "Bækkentip",
    instruction:
      "Lig på ryggen med bøjede knæ og fødderne i måtten. Pust ud, og vip bækkenet, så lænden nærmer sig måtten. Træk vejret ind, og vend tilbage til neutral.",
    dosage: "8-10 gentagelser",
    sides: "none",
    props: [MAATTE],
    cue: "Vip bækkenet ganske blidt. Tænk på, at skambenet bevæger sig op mod navlen.",
  },
  {
    id: "bridge-uden",
    name: "Shoulder Bridge",
    instruction:
      "Lig på ryggen med bøjede knæ. Pust ud, og løft bækkenet, så kroppen danner en diagonal linje fra skuldre til knæ. Rul langsomt ned igen, én ryghvirvel ad gangen.",
    dosage: "8-10 gentagelser",
    sides: "none",
    props: [MAATTE],
    cue: "Løft én ryghvirvel ad gangen. Mærk arbejdet i balder og baglår, og sænk lige så kontrolleret.",
  },
  {
    id: "sideben-loft",
    name: "Sidebenløft",
    instruction:
      "Lig på siden med overkroppen lang. Løft det øverste ben roligt til cirka hoftehøjde, og sænk det igen. Hold tæerne fremad, og lad hoften blive stabil.",
    dosage: "10-12 gentagelser",
    sides: "unilateral",
    props: [MAATTE],
    cue: "Løft benet uden at rulle hoften bagud. Bevægelsen skal være rolig og kontrolleret.",
  },
  {
    id: "hofteloft-alle-fire",
    name: "Hofteløft på alle fire",
    instruction:
      "På alle fire. Hold knæet bøjet, og løft det ud til siden uden at rokke i bækkenet. Sænk roligt.",
    dosage: "8-10 gentagelser",
    sides: "unilateral",
    props: [MAATTE],
    cue: "Hold bækkenet stille, og løft knæet ud til siden.",
    option: "Brug polstring under knæene, hvis knæene generes.",
  },
  {
    id: "donkey-kicks-uden",
    name: "Donkey Kicks",
    instruction:
      "På alle fire. Hold det ene knæ bøjet cirka 90 grader, og pres hælen op mod loftet. Hold ryggen stabil, og sænk kontrolleret.",
    dosage: "10 løft",
    sides: "unilateral",
    props: [MAATTE],
    cue: "Pres hælen op mod loftet, men lad ryggen være stabil. Det er balden, der skal arbejde.",
    option: "Brug polstring under knæene. Tilpas hvis knæene generes.",
  },
  {
    id: "doed-bille",
    name: "Død bille",
    instruction:
      "Lig på ryggen med armene mod loftet og benene i tabletop. Sænk modsat arm og ben ned mod måtten, og vend tilbage. Skift side. Hold lænden rolig.",
    dosage: "6-8 gentagelser på hver side",
    sides: "alternating",
    props: [MAATTE],
    cue: "Hold lænden rolig mod måtten, og bevæg dig langsomt.",
  },
  {
    id: "single-leg-stretch",
    name: "Single Leg Stretch",
    instruction:
      "Lig på ryggen med hoved og skuldre let løftet. Træk det ene knæ ind mod brystet, og stræk det andet ben ud i en lang diagonal. Skift ben i et roligt tempo.",
    dosage: "6-8 gentagelser på hvert ben",
    sides: "alternating",
    props: [MAATTE],
    cue: "Hold maven aktiv, og lad benene skifte uden at lænden løfter sig.",
    option: "Hold hovedet i måtten, hvis nakken bliver træt.",
  },

  // Variations added for the themed programs. Same calm mat style as the printed bank.
  {
    id: "arm-circles",
    name: "Arm Circles",
    instruction:
      "Sid eller stå højt. Stræk armene ud til siden i skulderhøjde. Tegn små, rolige cirkler fremad og derefter bagud. Hold skuldrene nede og nakken lang.",
    dosage: "8 cirkler hver vej",
    sides: "none",
    props: [MAATTE],
    cue: "Hold cirklerne små. Skuldrene bliver tunge, mens armene arbejder.",
  },
  {
    id: "overhead-press",
    name: "Overhead Press – håndvægte",
    instruction:
      "Sid eller stå med en let håndvægt i hver hånd ved skuldrene. Pust ud, og stræk armene op over hovedet uden at svaje i lænden. Sænk langsomt tilbage.",
    dosage: "8-10 gentagelser",
    sides: "none",
    props: [VAEGTE],
    cue: "Pres vægtene op, og hold ribbenene rolige. Sænk lige så kontrolleret.",
  },
  {
    id: "chest-press",
    name: "Chest Press – håndvægte",
    instruction:
      "Lig på ryggen med bøjede knæ og en let håndvægt i hver hånd. Hold albuerne let bøjede, og pres vægtene op over brystet. Sænk dem ud til siden i en blød bue.",
    dosage: "8-10 gentagelser",
    sides: "none",
    props: [MAATTE, VAEGTE],
    cue: "Hold skulderbladene rolige i måtten. Bevægelsen er lille og jævn.",
  },
  {
    id: "criss-cross",
    name: "Criss Cross",
    instruction:
      "Lig på ryggen med hænderne let bag hovedet og benene i tabletop. Pust ud, løft skuldrene, og før den ene albue mod det modsatte knæ, mens det andet ben strækkes. Skift side.",
    dosage: "6-8 gentagelser på hver side",
    sides: "alternating",
    props: [MAATTE],
    cue: "Rotér fra taljen, ikke fra albuerne. Hold lænden rolig, og skift uden at dumpe ned.",
    option: "Hold hovedet i måtten, og lad benene blive højere.",
  },
  {
    id: "side-plank",
    name: "Side Plank",
    instruction:
      "Lig på siden med underarmen i måtten og benene lange eller med det nederste knæ i måtten. Løft hoften, så kroppen danner en lang linje. Hold, og sænk roligt. Gentag på den anden side.",
    dosage: "3 rolige åndedrag på hver side",
    sides: "both",
    props: [MAATTE, POLSTRING],
    cue: "Skub gulvet væk, og hold taljen lang. Hoften synker ikke ned mod måtten.",
    option: "Bliv på knæet, hvis den lange planke bliver for tung.",
  },
  {
    id: "side-kick",
    name: "Side Kick",
    instruction:
      "Lig på siden med kroppen i én lang linje. Løft det øverste ben til hoftehøjde, før det roligt frem og tilbage. Hold hoften stabil, og gentag på den anden side.",
    dosage: "8 spark hver vej på hver side",
    sides: "both",
    props: [MAATTE],
    cue: "Benet bevæger sig, hoften bliver stille. Spark kun så langt, som du kan holde linjen.",
  },
  {
    id: "inner-thigh-lift",
    name: "Inner Thigh Lift",
    instruction:
      "Lig på siden med det øverste ben bøjet foran kroppen og foden i måtten. Stræk det nederste ben, og løft det roligt et lille stykke. Sænk uden at slippe maven. Gentag på den anden side.",
    dosage: "10-12 gentagelser på hver side",
    sides: "both",
    props: [MAATTE],
    cue: "Løftet er lille. Mærk indersiden af låret arbejde, mens bækkenet bliver roligt.",
  },
  {
    id: "standing-roll-down",
    name: "Stående afrulning",
    instruction:
      "Stå med fødderne i hoftebredde. Bøj knæene let, sænk hagen, og rul langsomt ned gennem rygsøjlen. Rul op igen, én hvirvel ad gangen, og bliv høj til sidst.",
    dosage: "4-6 rolige gentagelser",
    sides: "none",
    props: [MAATTE],
    cue: "Rul ned med tyngde, og byg dig op igen uden at haste. Hold vægten jævnt i fødderne.",
  },
  {
    id: "standing-arms",
    name: "Stående armstræk",
    instruction:
      "Stå højt med en let håndvægt i hver hånd. Før armene frem, ud til siden og op, og sænk dem igen i et roligt tempo. Hold ribbenene over bækkenet.",
    dosage: "8 gentagelser i hver retning",
    sides: "none",
    props: [VAEGTE],
    cue: "Stå langt gennem issen. Armene bevæger sig, mens kroppen bliver stille.",
  },
  {
    id: "standing-oblique",
    name: "Stående sidebøjning",
    instruction:
      "Stå med fødderne i hoftebredde. Før den ene arm op, og bøj blidt til den modsatte side. Vend tilbage til midten, og gentag på den anden side.",
    dosage: "4 gentagelser på hver side",
    sides: "both",
    props: [MAATTE],
    cue: "Bliv lang gennem begge sider af taljen. Bøj kun så langt, som du kan trække vejret roligt.",
  },
  {
    id: "standing-knee-lift",
    name: "Stående knæløft",
    instruction:
      "Stå højt, eventuelt med en hånd på væggen. Løft det ene knæ til hoftehøjde, hold balancen et øjeblik, og sænk. Skift ben.",
    dosage: "6-8 løft på hvert ben",
    sides: "alternating",
    props: [MAATTE],
    cue: "Stå tungt i standbenet. Løft knæet uden at læne dig bagud.",
  },
];

export const pilates: Discipline = {
  id: "pilates",
  name: "Pilates",
  programTitle: "Pilates Matwork",
  tagline: "Styrke · Stabilitet · Kropskontrol · Mobilitet",
  propsSummary:
    "Pilatesmåtte · Lille pilatesbold · To lette håndvægte (0,5-1 kg) · Eventuelt ekstra polstring under knæene",
  areas: [
    {
      id: "landing",
      order: 1,
      name: "Landing – vejrtrækning og kropsbevidsthed",
      minutes: 5,
      defaultSetId: "landing-standard",
      sets: [
        {
          id: "landing-standard",
          name: "Standard",
          exerciseIds: ["lateral-breathing", "vinduesvisker"],
        },
      ],
    },
    {
      id: "baekken",
      order: 2,
      name: "Bækkenkontrol og grundstyrke",
      minutes: 12,
      defaultSetId: "baekken-standard",
      sets: [
        {
          id: "baekken-standard",
          name: "Standard",
          exerciseIds: ["pelvic-tilt", "shoulder-bridge", "knee-folds", "toe-taps"],
        },
        {
          id: "baekken-uden-bold",
          name: "Uden bold",
          example: true,
          exerciseIds: ["baekkentip-uden", "bridge-uden", "knee-folds", "toe-taps"],
        },
      ],
    },
    {
      id: "hofter-foerste",
      order: 3,
      name: "Hofter og balder – første side",
      minutes: 9,
      defaultSetId: "hofter-standard",
      sets: [
        {
          id: "hofter-standard",
          name: "Standard",
          exerciseIds: ["single-leg-circles", "side-leg-lifts", "clam-shell", "donkey-kicks"],
        },
        {
          id: "hofter-uden-rekvisitter",
          name: "Uden bold og vægt",
          example: true,
          exerciseIds: ["sideben-loft", "clam-shell", "hofteloft-alle-fire", "donkey-kicks-uden"],
        },
      ],
    },
    {
      id: "arme",
      order: 4,
      name: "Arme",
      defaultSetId: "arme-standard",
      sets: [
        {
          id: "arme-standard",
          name: "Standard",
          exerciseIds: ["biceps-curls", "triceps-kickbacks"],
        },
      ],
    },
    {
      id: "hofter-anden",
      order: 5,
      name: "Hofter og balder – anden side",
      minutes: 9,
      mirrorOf: "hofter-foerste",
    },
    {
      id: "mave",
      order: 6,
      name: "Mave, bryst og ryg",
      minutes: 14,
      defaultSetId: "mave-standard",
      sets: [
        {
          id: "mave-standard",
          name: "Standard",
          exerciseIds: [
            "the-hundred",
            "chest-lift",
            "double-leg-stretch",
            "prone-arm-sweep",
            "prone-swimming",
          ],
        },
        {
          id: "mave-rolig",
          name: "Rolige maveøvelser",
          example: true,
          exerciseIds: ["doed-bille", "chest-lift", "single-leg-stretch"],
        },
      ],
    },
    {
      id: "stabilitet",
      order: 7,
      name: "Stabilitet og koordination",
      defaultSetId: "stabilitet-standard",
      sets: [
        {
          id: "stabilitet-standard",
          name: "Standard",
          exerciseIds: ["bird-dog"],
        },
      ],
    },
    {
      id: "mobilitet",
      order: 8,
      name: "Mobilitet og afspænding",
      minutes: 12,
      defaultSetId: "mobilitet-standard",
      sets: [
        {
          id: "mobilitet-standard",
          name: "Standard",
          exerciseIds: ["mermaid", "spine-twist", "figure-four", "relaxation"],
        },
      ],
    },
  ],
};
