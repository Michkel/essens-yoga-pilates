import type {
  Area,
  Discipline,
  DisciplineId,
  Exercise,
  ExerciseSet,
  MirrorArea,
  SavedProgram,
  SetArea,
  SidePattern,
} from "./types";
import { exercises as pilatesExercises, pilates } from "./pilates";

const library = new Map<string, Exercise>(pilatesExercises.map((exercise) => [exercise.id, exercise]));

export function registerExercises(list: readonly Exercise[]): void {
  for (const exercise of list) library.set(exercise.id, exercise);
}

export function getDiscipline(id: DisciplineId): Discipline {
  switch (id) {
    case "pilates":
      return pilates;
    case "yoga":
      throw new Error("Yoga er ikke bygget endnu. Tilføj en Discipline i src/data, og returnér den her.");
    default: {
      const exhaustive: never = id;
      return exhaustive;
    }
  }
}

export function isMirror(area: Area): area is MirrorArea {
  return "mirrorOf" in area;
}

export function orderedAreas(discipline: Discipline): Area[] {
  return [...discipline.areas].sort((a, b) => a.order - b.order);
}

/** Visible program order. Printed segments stay in the list; custom ones only where `order` includes them. */
export function areasInOrder(discipline: Discipline, order?: readonly string[]): Area[] {
  const canonical = orderedAreas(discipline);
  if (!order) return canonical;
  const byId = new Map(canonical.map((area) => [area.id, area]));
  const seen = new Set<string>();
  const result: Area[] = [];
  for (const id of order) {
    const area = byId.get(id);
    if (!area || seen.has(id)) continue;
    seen.add(id);
    result.push(area);
  }
  for (const area of canonical) {
    if (!seen.has(area.id) && area.order < 100) result.push(area);
  }
  return result;
}

export function areaById(discipline: Discipline, id: string): Area | undefined {
  return discipline.areas.find((area) => area.id === id);
}

export function exerciseById(id: string): Exercise {
  const exercise = library.get(id);
  if (!exercise) {
    throw new Error(`Ukendt øvelse: ${id}`);
  }
  return exercise;
}

/** The area that actually owns the sets used here. Mirror areas delegate. */
export function sourceArea(discipline: Discipline, area: Area): SetArea {
  if (!isMirror(area)) return area;
  const source = areaById(discipline, area.mirrorOf);
  if (!source || isMirror(source)) {
    throw new Error(`Område ${area.id} peger ikke på et område med sæt.`);
  }
  return source;
}

export function defaultSelections(discipline: Discipline): Record<string, string> {
  const selections: Record<string, string> = {};
  for (const area of discipline.areas) {
    if (!isMirror(area)) selections[area.id] = area.defaultSetId;
  }
  return selections;
}

/** Drop unknown areas and unknown sets. Mirror areas are never stored. */
export function normalizeSelections(
  discipline: Discipline,
  raw: Record<string, string> | null | undefined,
): Record<string, string> {
  const selections = defaultSelections(discipline);
  if (!raw) return selections;
  for (const area of discipline.areas) {
    if (isMirror(area)) continue;
    const chosen = raw[area.id];
    if (chosen && area.sets.some((set) => set.id === chosen)) {
      selections[area.id] = chosen;
    }
  }
  return selections;
}

export function activeSet(discipline: Discipline, area: Area, selections: Record<string, string>): ExerciseSet {
  const source = sourceArea(discipline, area);
  const chosen = selections[source.id];
  return source.sets.find((set) => set.id === chosen) ?? source.sets.find((set) => set.id === source.defaultSetId)!;
}

export function sideLabel(discipline: Discipline, area: Area, sides: SidePattern): string | null {
  if (sides === "both") return "Begge sider";
  if (sides === "alternating") return "Skift side";
  if (sides === "none") return null;
  if (isMirror(area)) return "Anden side";
  const mirrored = discipline.areas.some((candidate) => isMirror(candidate) && candidate.mirrorOf === area.id);
  return mirrored ? "Første side" : "Én side";
}

export interface SessionStep {
  index: number;
  area: Area;
  exercise: Exercise;
  set: ExerciseSet;
  sideLabel: string | null;
}

export function sessionSteps(
  discipline: Discipline,
  selections: Record<string, string>,
  order?: readonly string[],
): SessionStep[] {
  const steps: SessionStep[] = [];
  for (const area of areasInOrder(discipline, order)) {
    const set = activeSet(discipline, area, selections);
    for (const exerciseId of set.exerciseIds) {
      const exercise = exerciseById(exerciseId);
      steps.push({
        index: steps.length,
        area,
        exercise,
        set,
        sideLabel: sideLabel(discipline, area, exercise.sides),
      });
    }
  }
  return steps;
}

export function plannedMinutes(discipline: Discipline, order?: readonly string[]): { known: number; untimed: string[] } {
  let known = 0;
  const untimed: string[] = [];
  for (const area of areasInOrder(discipline, order)) {
    if (typeof area.minutes === "number") known += area.minutes;
    else untimed.push(area.name);
  }
  return { known, untimed };
}

export function selectionsEqual(a: Record<string, string>, b: Record<string, string>): boolean {
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const key of keys) {
    if (a[key] !== b[key]) return false;
  }
  return true;
}

export function choiceSummary(
  discipline: Discipline,
  selections: Record<string, string>,
  order?: readonly string[],
): { areaName: string; setName: string; example: boolean; custom: boolean }[] {
  return areasInOrder(discipline, order)
    .filter((area): area is SetArea => !isMirror(area) && (area.sets.length > 1 || area.sets.some((set) => set.custom)))
    .map((area) => {
      const set = activeSet(discipline, area, selections);
      return { areaName: area.name, setName: set.name, example: Boolean(set.example), custom: Boolean(set.custom) };
    });
}

export function sameOrder(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((id, index) => id === b[index]);
}

export function programLabel(
  discipline: Discipline,
  selections: Record<string, string>,
  order: readonly string[],
  programs: SavedProgram[],
  activeProgramId: string | null,
  standardOrder: readonly string[],
): { name: string; dirty: boolean } {
  const defaults = defaultSelections(discipline);
  const active = programs.find((program) => program.id === activeProgramId);
  if (active) {
    const savedOrder = active.areaOrder ?? standardOrder;
    return {
      name: active.name,
      dirty:
        !selectionsEqual(normalizeSelections(discipline, active.selections), selections) ||
        !sameOrder(savedOrder, order),
    };
  }
  return {
    name: "Standardprogram",
    dirty: !selectionsEqual(defaults, selections) || !sameOrder(standardOrder, order),
  };
}
