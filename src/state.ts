import type { EditorDraft } from "./data/arrange";

export type ViewId = "program" | "session" | "saved";

export interface AppState {
  view: ViewId;
  selections: Record<string, string>;
  areaOrder: string[];
  activeProgramId: string | null;
  sessionIndex: number;
  draftName: string;
  pendingDeleteId: string | null;
  pendingDeleteSetId: string | null;
  pendingDeleteAreaId: string | null;
  editor: EditorDraft | null;
  expandedAreaId: string | null;
  menuOpen: boolean;
  installHintDismissed: boolean;
  toast: string | null;
}
