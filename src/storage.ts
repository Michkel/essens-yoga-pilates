import type { UserArea, UserLibrary, UserSet } from "./data/arrange";
import { emptyLibrary } from "./data/arrange";
import type { Exercise, SavedProgram, SidePattern } from "./data/types";

const KEY = "essensyoga.pilates.v1";
const SIDES: readonly SidePattern[] = ["none", "both", "alternating", "unilateral"];

export interface PersistedState {
  programs: SavedProgram[];
  selections: Record<string, string> | null;
  areaOrder: string[] | null;
  library: UserLibrary;
  activeProgramId: string | null;
  installHintDismissed: boolean;
}

const empty: PersistedState = {
  programs: [],
  selections: null,
  areaOrder: null,
  library: emptyLibrary,
  activeProgramId: null,
  installHintDismissed: false,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...empty };
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return { ...empty };
    const programs = Array.isArray(parsed.programs)
      ? parsed.programs.filter(isSavedProgram)
      : [];
    const selections = isStringMap(parsed.selections) ? parsed.selections : null;
    const activeProgramId = typeof parsed.activeProgramId === "string" ? parsed.activeProgramId : null;
    return {
      programs,
      selections,
      areaOrder: isStringList(parsed.areaOrder) ? parsed.areaOrder : null,
      library: parseLibrary(parsed.library),
      activeProgramId,
      installHintDismissed: parsed.installHintDismissed === true,
    };
  } catch {
    return { ...empty };
  }
}

export function saveState(state: PersistedState): void {
  localStorage.setItem(KEY, JSON.stringify(state));
}

function isSavedProgram(value: unknown): value is SavedProgram {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    value.discipline === "pilates" &&
    isStringMap(value.selections) &&
    (value.areaOrder === undefined || isStringList(value.areaOrder)) &&
    typeof value.savedAt === "string"
  );
}

function isStringList(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parseLibrary(value: unknown): UserLibrary {
  if (!isRecord(value)) return { ...emptyLibrary, exercises: [], sets: [], areas: [] };
  return {
    exercises: Array.isArray(value.exercises) ? value.exercises.filter(isExercise) : [],
    sets: Array.isArray(value.sets) ? value.sets.filter(isUserSet) : [],
    areas: Array.isArray(value.areas) ? value.areas.filter(isUserArea) : [],
  };
}

function isExercise(value: unknown): value is Exercise {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.instruction === "string" &&
    typeof value.dosage === "string" &&
    typeof value.cue === "string" &&
    SIDES.includes(value.sides as SidePattern) &&
    isStringList(value.props)
  );
}

function isUserSet(value: unknown): value is UserSet {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" && typeof value.areaId === "string" && typeof value.name === "string" && isStringList(value.exerciseIds);
}

function isUserArea(value: unknown): value is UserArea {
  if (!isRecord(value)) return false;
  return typeof value.id === "string" && typeof value.name === "string" && typeof value.defaultSetId === "string";
}

function isStringMap(value: unknown): value is Record<string, string> {
  if (!isRecord(value)) return false;
  return Object.values(value).every((entry) => typeof entry === "string");
}
