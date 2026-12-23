import {
  builtinCatalog,
  catalog,
  phases,
  setCatalog,
  type CatalogExercise,
  type Phase,
} from "./data/catalog";

const KEY = "essensyoga.exercises.v1";

interface SavedLibrary {
  overrides: Record<string, CatalogExercise>;
  custom: CatalogExercise[];
}

export function loadExerciseLibrary(): void {
  const saved = readLibrary();
  const builtins = builtinCatalog.map((exercise) => {
    const override = saved.overrides[exercise.id];
    return override ? normalizeExercise({ ...exercise, ...override, id: exercise.id }) : { ...exercise };
  });
  setCatalog([...builtins, ...saved.custom.map(normalizeExercise)]);
}

export function isCustomExercise(id: string): boolean {
  return id.startsWith("custom-");
}

export function newExerciseId(): string {
  return `custom-${Date.now()}-${Math.random().toString(16).slice(2, 6)}`;
}

export function blankExercise(): CatalogExercise {
  return {
    id: newExerciseId(),
    name: "",
    phase: "Kerne",
    minutes: 4,
    summary: "",
    instruction: "",
    dosage: "",
    cue: "",
    easier: "",
    harder: "",
  };
}

export function saveExercise(exercise: CatalogExercise): CatalogExercise {
  const next = normalizeExercise(exercise);
  const index = catalog.findIndex((item) => item.id === next.id);
  const updated = index >= 0 ? catalog.map((item, itemIndex) => (itemIndex === index ? next : item)) : [...catalog, next];
  setCatalog(updated);
  persistLibrary();
  return next;
}

export function deleteCustomExercise(id: string): void {
  if (!isCustomExercise(id)) return;
  setCatalog(catalog.filter((exercise) => exercise.id !== id));
  persistLibrary();
}

function persistLibrary(): void {
  const overrides: Record<string, CatalogExercise> = {};
  const custom: CatalogExercise[] = [];
  for (const exercise of catalog) {
    if (isCustomExercise(exercise.id)) custom.push(exercise);
    else {
      const original = builtinCatalog.find((item) => item.id === exercise.id);
      if (original && JSON.stringify(original) !== JSON.stringify(exercise)) overrides[exercise.id] = exercise;
    }
  }
  localStorage.setItem(KEY, JSON.stringify({ overrides, custom } satisfies SavedLibrary));
}

function readLibrary(): SavedLibrary {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { overrides: {}, custom: [] };
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return { overrides: {}, custom: [] };
    const value = parsed as SavedLibrary;
    return {
      overrides: value.overrides && typeof value.overrides === "object" ? value.overrides : {},
      custom: Array.isArray(value.custom) ? value.custom.filter(isExercise) : [],
    };
  } catch {
    return { overrides: {}, custom: [] };
  }
}

function normalizeExercise(exercise: CatalogExercise): CatalogExercise {
  const phase = phases.includes(exercise.phase) ? exercise.phase : "Kerne";
  const minutes = Math.max(1, Math.round(Number(exercise.minutes) || 1));
  const instruction = (exercise.instruction || exercise.cue || "").trim();
  const cue = (exercise.cue || exercise.instruction || "").trim();
  return {
    id: exercise.id,
    name: exercise.name.trim() || "Ny øvelse",
    phase: phase as Phase,
    minutes,
    summary: (exercise.summary || instruction.split(". ")[0] || exercise.name).trim(),
    instruction,
    dosage: (exercise.dosage || "").trim(),
    cue,
    easier: (exercise.easier || "").trim(),
    harder: (exercise.harder || "").trim(),
  };
}

function isExercise(value: unknown): value is CatalogExercise {
  if (!value || typeof value !== "object") return false;
  const item = value as CatalogExercise;
  return typeof item.id === "string" && typeof item.name === "string";
}
