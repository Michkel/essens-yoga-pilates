/**
 * Program model shared by every discipline.
 *
 * Pilates is the only discipline built today. Yoga can be added later
 * as another `Discipline` with its own areas — the session, saving and
 * set-swapping UI all read this shape and do not assume Pilates.
 *
 * An area either owns one or more exercise sets, or it mirrors another
 * area (`mirrorOf`). A mirror has no sets of its own: it repeats the
 * source area's active set on the other side.
 */

export type DisciplineId = "pilates" | "yoga";

/** How an exercise uses the two sides of the body. */
export type SidePattern = "none" | "both" | "alternating" | "unilateral";

export interface Exercise {
  id: string;
  name: string;
  /** Short teaching text. Printed wording, with handwritten edits applied. */
  instruction: string;
  /** Reps, rounds or time. */
  dosage: string;
  sides: SidePattern;
  /** Danish labels shown on the exercise. */
  props: string[];
  cue: string;
  /** Printed "Mulighed", when the sheet gives one. */
  option?: string;
}

export interface ExerciseSet {
  id: string;
  name: string;
  /**
   * Stand-in set so swapping can be tried in the app.
   * The instructor can replace these in the data file.
   */
  example?: boolean;
  /** Written on the phone. Printed sets do not have this flag. */
  custom?: boolean;
  exerciseIds: string[];
}

export interface SetArea {
  id: string;
  order: number;
  name: string;
  /** Planned minutes, when the program states them. */
  minutes?: number;
  sets: ExerciseSet[];
  defaultSetId: string;
}

export interface MirrorArea {
  id: string;
  order: number;
  name: string;
  minutes?: number;
  /** Id of the area whose active set this area repeats on the other side. */
  mirrorOf: string;
}

export type Area = SetArea | MirrorArea;

export interface Discipline {
  id: DisciplineId;
  /** Short mode name, e.g. "Pilates". */
  name: string;
  programTitle: string;
  tagline: string;
  propsSummary: string;
  areas: Area[];
}

export interface SavedProgram {
  id: string;
  name: string;
  discipline: DisciplineId;
  /**
   * areaId -> setId for areas that own sets.
   * Mirror areas are not stored; they follow their source.
   */
  selections: Record<string, string>;
  /** Segment ids from top to bottom. Missing on programs saved before reordering existed. */
  areaOrder?: string[];
  savedAt: string;
}
