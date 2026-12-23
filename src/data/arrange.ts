import { orderedAreas, registerExercises, exerciseById, isMirror } from "./program";
import { pilates } from "./pilates";
import type { Discipline, Exercise, ExerciseSet, SetArea, SidePattern } from "./types";

export interface UserSet {
  id: string;
  areaId: string;
  name: string;
  exerciseIds: string[];
}

export interface UserArea {
  id: string;
  name: string;
  minutes?: number;
  defaultSetId: string;
}

export interface UserLibrary {
  exercises: Exercise[];
  sets: UserSet[];
  areas: UserArea[];
}

export const emptyLibrary: UserLibrary = { exercises: [], sets: [], areas: [] };

export interface ExerciseDraft {
  id: string;
  name: string;
  instruction: string;
  dosage: string;
  sides: SidePattern;
  props: string;
  cue: string;
}

export interface EditorDraft {
  kind: "variation" | "area";
  areaId: string | null;
  setId: string | null;
  name: string;
  setName: string;
  minutes: string;
  exercises: ExerciseDraft[];
}

export type SaveEditorResult =
  | { ok: true; library: UserLibrary; areaId: string; setId: string; createdArea: boolean }
  | { ok: false; error: string };

export function newId(prefix: string): string {
  const body =
    typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${body}`;
}

export function builtinAreaIds(): string[] {
  return orderedAreas(pilates).map((area) => area.id);
}

export function normalizeOrder(baseIds: readonly string[], customIds: readonly string[], raw: readonly string[] | null | undefined): string[] {
  const allowed = new Set([...baseIds, ...customIds]);
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of raw ?? baseIds) {
    if (!allowed.has(id) || seen.has(id)) continue;
    seen.add(id);
    result.push(id);
  }
  for (const id of baseIds) {
    if (!seen.has(id)) result.push(id);
  }
  return result;
}

export function moveId(order: readonly string[], id: string, direction: -1 | 1): string[] {
  const index = order.indexOf(id);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= order.length) return [...order];
  const next = [...order];
  const [item] = next.splice(index, 1);
  next.splice(target, 0, item);
  return next;
}

export function compileDiscipline(user: UserLibrary): Discipline {
  registerExercises(user.exercises);
  const knownExercise = (id: string) => {
    try {
      exerciseById(id);
      return true;
    } catch {
      return false;
    }
  };
  const asSet = (set: UserSet): ExerciseSet => ({
    id: set.id,
    name: set.name,
    custom: true,
    exerciseIds: set.exerciseIds.filter(knownExercise),
  });

  const areas = pilates.areas.map((area) => {
    if (isMirror(area)) return area;
    const extra = user.sets
      .filter((set) => set.areaId === area.id)
      .map(asSet)
      .filter((set) => set.exerciseIds.length > 0);
    if (extra.length === 0) return area;
    return { ...area, sets: [...area.sets, ...extra] };
  });

  const customAreas: SetArea[] = user.areas.flatMap((area, index) => {
    const sets = user.sets.filter((set) => set.areaId === area.id).map(asSet).filter((set) => set.exerciseIds.length > 0);
    if (sets.length === 0) return [];
    const defaultSetId = sets.some((set) => set.id === area.defaultSetId) ? area.defaultSetId : sets[0].id;
    return [
      {
        id: area.id,
        order: 100 + index,
        name: area.name,
        minutes: area.minutes,
        defaultSetId,
        sets,
      },
    ];
  });

  return { ...pilates, areas: [...areas, ...customAreas] };
}

export function blankDraft(): ExerciseDraft {
  return { id: newId("user-ex"), name: "", instruction: "", dosage: "", sides: "none", props: "", cue: "" };
}

export function draftsFromIds(library: UserLibrary, ids: readonly string[]): ExerciseDraft[] {
  return ids.map((id) => {
    const custom = library.exercises.find((exercise) => exercise.id === id);
    const exercise = custom ?? exerciseById(id);
    return {
      id: custom ? exercise.id : newId("user-ex"),
      name: exercise.name,
      instruction: exercise.instruction,
      dosage: exercise.dosage,
      sides: exercise.sides,
      props: exercise.props.join(", "),
      cue: exercise.cue,
    };
  });
}

export function saveEditor(library: UserLibrary, editor: EditorDraft): SaveEditorResult {
  const areaName = editor.name.trim();
  const setName = (editor.kind === "variation" ? editor.name : editor.setName).trim();
  const kept = editor.exercises.filter((draft) => draft.name.trim());
  if (editor.kind === "area" && !areaName) return { ok: false, error: "Skriv et navn til området." };
  if (editor.kind === "variation" && !setName) return { ok: false, error: "Skriv et navn til variationen." };
  if (kept.length === 0) return { ok: false, error: "Skriv mindst én øvelse med et navn." };

  const exercises = kept.map(toExercise);
  const exerciseIds = exercises.map((exercise) => exercise.id);
  const previousIds = editor.setId ? (library.sets.find((set) => set.id === editor.setId)?.exerciseIds ?? []) : [];
  const keptIds = new Set(exerciseIds);
  const usedElsewhere = new Set(library.sets.filter((set) => set.id !== editor.setId).flatMap((set) => set.exerciseIds));
  const drop = new Set(previousIds.filter((id) => !keptIds.has(id) && !usedElsewhere.has(id)));
  const replaced = [
    ...library.exercises.filter((exercise) => !drop.has(exercise.id) && !keptIds.has(exercise.id)),
    ...exercises,
  ];

  if (editor.kind === "variation") {
    if (!editor.areaId) return { ok: false, error: "Variationen mangler et område." };
    const setId = editor.setId ?? newId("user-set");
    const sets = editor.setId
      ? library.sets.map((set) => (set.id === setId ? { ...set, name: setName, exerciseIds } : set))
      : [...library.sets, { id: setId, areaId: editor.areaId, name: setName, exerciseIds }];
    return { ok: true, library: { ...library, exercises: replaced, sets }, areaId: editor.areaId, setId, createdArea: false };
  }

  const setId = editor.setId ?? newId("user-set");
  const createdArea = !editor.areaId;
  const areaId = editor.areaId ?? newId("user-area");
  const resolvedSetName = setName || "Standard";
  const sets = editor.setId
    ? library.sets.map((set) => (set.id === setId ? { ...set, name: resolvedSetName, exerciseIds } : set))
    : [...library.sets, { id: setId, areaId, name: resolvedSetName, exerciseIds }];
  const minutes = parseMinutes(editor.minutes);
  const areas = createdArea
    ? [...library.areas, { id: areaId, name: areaName, minutes, defaultSetId: setId }]
    : library.areas.map((area) => (area.id === areaId ? { ...area, name: areaName, minutes, defaultSetId: area.defaultSetId || setId } : area));
  return { ok: true, library: { exercises: replaced, sets, areas }, areaId, setId, createdArea };
}

export function deleteSet(library: UserLibrary, setId: string): UserLibrary {
  const set = library.sets.find((item) => item.id === setId);
  if (!set) return library;
  const sets = library.sets.filter((item) => item.id !== setId);
  const area = library.areas.find((item) => item.id === set.areaId);
  let areas = library.areas;
  if (area) {
    const remaining = sets.filter((item) => item.areaId === area.id);
    if (remaining.length === 0) areas = areas.filter((item) => item.id !== area.id);
    else if (area.defaultSetId === setId) {
      areas = areas.map((item) => (item.id === area.id ? { ...item, defaultSetId: remaining[0].id } : item));
    }
  }
  return { exercises: dropOrphans({ ...library, sets, areas }, set.exerciseIds), sets, areas };
}

export function deleteArea(library: UserLibrary, areaId: string): UserLibrary {
  const doomed = library.sets.filter((set) => set.areaId === areaId);
  const sets = library.sets.filter((set) => set.areaId !== areaId);
  const areas = library.areas.filter((area) => area.id !== areaId);
  return { exercises: dropOrphans({ ...library, sets, areas }, doomed.flatMap((set) => set.exerciseIds)), sets, areas };
}

function dropOrphans(library: UserLibrary, ids: readonly string[]): Exercise[] {
  const used = new Set(library.sets.flatMap((set) => set.exerciseIds));
  const remove = new Set(ids.filter((id) => !used.has(id)));
  return library.exercises.filter((exercise) => !remove.has(exercise.id));
}

function toExercise(draft: ExerciseDraft): Exercise {
  const props = draft.props
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  return {
    id: draft.id,
    name: draft.name.trim(),
    instruction: draft.instruction.trim(),
    dosage: draft.dosage.trim(),
    sides: draft.sides,
    props: props.length > 0 ? props : ["Pilatesmåtte"],
    cue: draft.cue.trim(),
  };
}

function parseMinutes(value: string): number | undefined {
  const minutes = Number.parseInt(value, 10);
  if (!Number.isFinite(minutes) || minutes <= 0) return undefined;
  return minutes;
}
