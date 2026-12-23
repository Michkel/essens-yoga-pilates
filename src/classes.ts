import { exerciseById, findExercise, type Level } from "./data/catalog";

export interface Slot {
  id: string;
  exerciseId: string;
  minutes: number;
  level: Level;
}

export interface StudioClass {
  id: string;
  title: string;
  slots: Slot[];
  image?: string;
  durationLabel?: string;
  level?: string;
  intensity?: string;
  equipment?: string[];
  equipmentNote?: string;
  description?: string;
  note?: string;
}

const KEY = "essensyoga.classes.v1";
const OFFERED_KEY = "essensyoga.offered-seeds.v1";
const ADDED_SEED_IDS = [
  "class-deep-core",
  "class-body-burn",
  "class-sculpted-arms",
  "class-lean-legs",
  "class-abs-waist",
  "class-sideline",
  "class-standing",
];

function slot(exerciseId: string, minutes?: number): Slot {
  const exercise = exerciseById(exerciseId);
  return {
    id: `slot-${exerciseId}-${Math.random().toString(16).slice(2, 8)}`,
    exerciseId,
    minutes: minutes ?? exercise.minutes,
    level: "som-beskrevet",
  };
}

export function seedClasses(): StudioClass[] {
  return [
    {
      id: "class-morgenflow",
      title: "Morgenflow",
      slots: [
        slot("lateral-breathing", 3),
        slot("vinduesvisker", 3),
        slot("pelvic-tilt", 4),
        slot("shoulder-bridge", 5),
        slot("knee-folds", 4),
        slot("single-leg-circles", 4),
        slot("clam-shell", 4),
        slot("the-hundred", 5),
        slot("bird-dog", 4),
        slot("mermaid", 4),
        slot("relaxation", 5),
      ],
    },
    {
      id: "class-kerne-ryg",
      title: "Kerne & ryg",
      slots: [
        slot("lateral-breathing", 3),
        slot("toe-taps", 4),
        slot("the-hundred", 6),
        slot("chest-lift", 4),
        slot("double-leg-stretch", 5),
        slot("single-leg-stretch", 4),
        slot("prone-arm-sweep", 4),
        slot("prone-swimming", 5),
        slot("bird-dog", 5),
        slot("spine-twist", 5),
        slot("relaxation", 5),
      ],
    },
    {
      id: "class-aften",
      title: "Rolig aftenpilates",
      slots: [
        slot("lateral-breathing", 4),
        slot("vinduesvisker", 4),
        slot("baekkentip-uden", 4),
        slot("bridge-uden", 4),
        slot("mermaid", 5),
        slot("figure-four", 5),
        slot("spine-twist", 4),
        slot("relaxation", 5),
      ],
    },
    themed("class-deep-core", "Deep Core & Posture", [
      ["lateral-breathing", 3],
      ["vinduesvisker", 3],
      ["pelvic-tilt", 4],
      ["doed-bille", 4],
      ["knee-folds", 4],
      ["the-hundred", 5],
      ["chest-lift", 4],
      ["prone-arm-sweep", 4],
      ["prone-swimming", 5],
      ["bird-dog", 5],
      ["mermaid", 4],
      ["relaxation", 4],
    ]),
    themed("class-body-burn", "Booty Burn", [
      ["lateral-breathing", 3],
      ["vinduesvisker", 3],
      ["shoulder-bridge", 5],
      ["clam-shell", 4],
      ["donkey-kicks", 4],
      ["side-kick", 4],
      ["inner-thigh-lift", 4],
      ["hofteloft-alle-fire", 4],
      ["side-leg-lifts", 4],
      ["bird-dog", 4],
      ["figure-four", 4],
      ["relaxation", 4],
    ]),
    themed("class-sculpted-arms", "Sexy, Sculpted Arms", [
      ["standing-roll-down", 4],
      ["arm-circles", 4],
      ["standing-arms", 4],
      ["biceps-curls", 5],
      ["triceps-kickbacks", 5],
      ["overhead-press", 4],
      ["chest-press", 4],
      ["standing-oblique", 3],
      ["standing-knee-lift", 4],
      ["relaxation", 4],
    ]),
    themed("class-lean-legs", "Toned & Lean Legs", [
      ["lateral-breathing", 3],
      ["vinduesvisker", 3],
      ["shoulder-bridge", 5],
      ["single-leg-circles", 4],
      ["side-leg-lifts", 4],
      ["clam-shell", 4],
      ["donkey-kicks", 4],
      ["side-kick", 4],
      ["inner-thigh-lift", 4],
      ["standing-knee-lift", 4],
      ["figure-four", 4],
      ["relaxation", 4],
    ]),
    themed("class-abs-waist", "Abs & Waist Burn", [
      ["lateral-breathing", 3],
      ["pelvic-tilt", 4],
      ["the-hundred", 5],
      ["chest-lift", 4],
      ["criss-cross", 5],
      ["double-leg-stretch", 4],
      ["single-leg-stretch", 4],
      ["side-plank", 4],
      ["mermaid", 4],
      ["spine-twist", 4],
      ["relaxation", 4],
    ]),
    themed("class-sideline", "Sideline Sculpt", [
      ["lateral-breathing", 3],
      ["vinduesvisker", 3],
      ["side-kick", 5],
      ["side-leg-lifts", 4],
      ["clam-shell", 4],
      ["inner-thigh-lift", 4],
      ["side-plank", 4],
      ["hofteloft-alle-fire", 4],
      ["mermaid", 4],
      ["figure-four", 4],
      ["relaxation", 4],
    ]),
    themed("class-standing", "Standing Arms & Abs", [
      ["standing-roll-down", 4],
      ["lateral-breathing", 3],
      ["standing-knee-lift", 4],
      ["standing-arms", 4],
      ["biceps-curls", 4],
      ["triceps-kickbacks", 4],
      ["overhead-press", 4],
      ["standing-oblique", 4],
      ["the-hundred", 4],
      ["criss-cross", 4],
      ["bird-dog", 4],
      ["relaxation", 4],
    ]),
  ];
}

const PROGRAM_DETAILS: Record<string, Omit<StudioClass, "id" | "title" | "slots">> = {
  "class-deep-core": {
    image: "/programs/deep-core-posture.jpg",
    durationLabel: "11:25 min",
    level: "Let øvede",
    intensity: "Sved på panden",
    equipment: ["Måtte", "Ankelvægte"],
    equipmentNote: "1 kg vægte",
    description:
      "Stærk core, lækker holdning? Yes, please! Vi arbejder med din deep core og langsomme, kontrollerede øvelser i den her workout. En du kan mærke på måtten og se i spejlet bagefter!",
    note: "Gravid-note: Fra minut 03:55 til 07:00 er der planke og maveliggende øvelser, som springes over.",
  },
  "class-body-burn": {
    image: "/programs/booty-burn.jpg",
    durationLabel: "11:26 min",
    level: "Let øvede",
    intensity: "Sved på panden",
    equipment: ["Måtte", "Ankelvægte", "Elastik"],
    equipmentNote: "Ankelvægte og booty band",
    description:
      "It's booty day. Vi går målrettet efter glutes med små, kontrollerede øvelser, der ser langt nemmere ud, end de føles. Tilføj gerne ankelvægte og booty band for ekstra spice.",
  },
  "class-sculpted-arms": {
    image: "/programs/sexy-sculpted-arms.jpg",
    durationLabel: "11:14 min",
    level: "Øvede",
    intensity: "Sved på panden",
    equipment: ["Måtte", "Håndvægte"],
    equipmentNote: "2 kg håndvægte anbefales",
    description:
      "Because strong arms are always sexy. Vi går målrettet efter arme og skuldre med små, kontrollerede øvelser — alt sammen stående.",
  },
  "class-lean-legs": {
    image: "/programs/toned-lean-legs.jpg",
    durationLabel: "11:04 min",
    level: "Øvede",
    intensity: "Sved på panden",
    equipment: ["Måtte", "Ankelvægte", "Elastik"],
    equipmentNote: "1 kg ankelvægte + booty band",
    description:
      "It's leg day, Pilates edition. Vi arbejder målrettet med inderlår, yderlår og glutes gennem små, kontrollerede øvelser. Den slags burn, du godt kan mærke på trappen i morgen.",
  },
  "class-abs-waist": {
    image: "/programs/abs-waist-burn.jpg",
    durationLabel: "15:18 min",
    level: "Let øvede",
    intensity: "Sved på panden",
    equipment: ["Måtte", "Ankelvægte", "Håndvægte"],
    equipmentNote: "1 kg ankelvægte + 2 kg håndvægte",
    description:
      "A little something for the abs. Vi arbejder målrettet med de dybe og skrå mavemuskler med fokus på muskelkontakt, kontrol, en stærk core og mere definerede abs.",
  },
  "class-sideline": {
    image: "/programs/sideline-sculpt.jpg",
    durationLabel: "13:15 min",
    level: "Let øvede",
    intensity: "Sved på panden",
    equipment: ["Måtte"],
    equipmentNote: "Gravid-venlig",
    description:
      "At ligge ned og træne er lidt af en pilates girl cheat code... Ser nemt ud, men lad dig ikke snyde. Vi arbejder målrettet med lår og talje gennem små, kontrollerede bevægelser, der giver en seriøs burn. Denne workout er gravid-venlig.",
  },
  "class-standing": {
    image: "/programs/standing-arms-abs.jpg",
    durationLabel: "12:31 min",
    level: "Øvede",
    intensity: "Sved på panden",
    equipment: ["Måtte", "Håndvægte"],
    description:
      "To af mine favoritter i én workout. Vi går målrettet efter arme, skuldre og core med stående pilatesøvelser, der udfordrer din styrke, stabilitet og kontrol. Du behøver ikke engang rulle træningsmåtten ud.",
  },
};

function themed(id: string, title: string, items: Array<[string, number]>): StudioClass {
  return {
    id,
    title,
    slots: items.map(([exerciseId, minutes]) => slot(exerciseId, minutes)),
    ...PROGRAM_DETAILS[id],
  };
}

export function programDuration(studioClass: StudioClass): string {
  return studioClass.durationLabel || `${classMinutes(studioClass)} min`;
}

export function classMinutes(studioClass: StudioClass): number {
  return studioClass.slots.reduce((sum, item) => sum + item.minutes, 0);
}

export function loadClasses(): StudioClass[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      const seeded = seedClasses();
      saveClasses(seeded);
      markSeedsOffered(seeded.map((item) => item.id));
      return seeded;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return seedAndSave();
    const saved = parsed.filter(isStudioClass).map((studioClass) => ({
      ...studioClass,
      slots: studioClass.slots.filter((slot) => slot && typeof slot.exerciseId === "string" && findExercise(slot.exerciseId)),
    }));
    return refreshSeedDetails(offerNewSeeds(saved));
  } catch {
    return seedAndSave();
  }
}

export function saveClasses(classes: StudioClass[]): void {
  localStorage.setItem(KEY, JSON.stringify(classes));
}

function seedAndSave(): StudioClass[] {
  const seeded = seedClasses();
  saveClasses(seeded);
  markSeedsOffered(seeded.map((item) => item.id));
  return seeded;
}

function offerNewSeeds(saved: StudioClass[]): StudioClass[] {
  const offered = readOfferedSeeds();
  const present = new Set(saved.map((item) => item.id));
  const additions = seedClasses().filter(
    (item) => ADDED_SEED_IDS.includes(item.id) && !offered.has(item.id) && !present.has(item.id),
  );
  const next = additions.length > 0 ? [...saved, ...additions] : saved;
  if (additions.length > 0) saveClasses(next);
  markSeedsOffered(ADDED_SEED_IDS);
  return next;
}

function refreshSeedDetails(saved: StudioClass[]): StudioClass[] {
  const seeds = new Map(seedClasses().map((item) => [item.id, item]));
  let changed = false;
  const next = saved.map((item) => {
    const seed = seeds.get(item.id);
    if (!seed || !PROGRAM_DETAILS[item.id]) return item;
    changed = true;
    return {
      ...item,
      title: seed.title,
      image: seed.image,
      durationLabel: seed.durationLabel,
      level: seed.level,
      intensity: seed.intensity,
      equipment: seed.equipment,
      equipmentNote: seed.equipmentNote,
      description: seed.description,
      note: seed.note,
    };
  });
  if (changed) saveClasses(next);
  return next;
}

function readOfferedSeeds(): Set<string> {
  try {
    const raw = localStorage.getItem(OFFERED_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : []);
  } catch {
    return new Set();
  }
}

function markSeedsOffered(ids: string[]): void {
  const offered = readOfferedSeeds();
  for (const id of ids) offered.add(id);
  localStorage.setItem(OFFERED_KEY, JSON.stringify([...offered]));
}

function isStudioClass(value: unknown): value is StudioClass {
  if (!value || typeof value !== "object") return false;
  const item = value as StudioClass;
  return typeof item.id === "string" && typeof item.title === "string" && Array.isArray(item.slots);
}

export function newSlotId(): string {
  return `slot-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
}

export function newClassId(): string {
  return `class-${Date.now()}`;
}
