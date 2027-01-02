import {
  loadClasses,
  programDuration,
  newClassId,
  newSlotId,
  saveClasses,
  type Slot,
  type StudioClass,
} from "./classes";
import { catalog, exerciseById, phases, type CatalogExercise, type Level, type Phase } from "./data/catalog";
import {
  blankExercise,
  deleteCustomExercise,
  isCustomExercise,
  loadExerciseLibrary,
  saveExercise,
} from "./exercises";
import "./styles.css";

type Screen = "home" | "plan" | "teach";

interface Picker {
  mode: "add" | "swap";
  slotId: string | null;
}

interface Editor {
  source: "picker" | "plan";
  draft: CatalogExercise;
  isNew: boolean;
}

interface Confirm {
  kind: "program" | "exercise";
  id: string;
  name: string;
}

loadExerciseLibrary();
const classes = loadClasses();

const ui = {
  screen: "home" as Screen,
  classId: null as string | null,
  expandedSlotId: null as string | null,
  editingTitle: false,
  picker: null as Picker | null,
  editor: null as Editor | null,
  confirm: null as Confirm | null,
  query: "",
  phase: "Alle" as "Alle" | Phase,
  teachIndex: 0,
  remaining: 0,
  running: false,
};

let timer = 0;

const header = required("#header");
const main = required("#main");

render();

document.querySelector("#app")?.addEventListener("click", (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>("[data-action]");
  if (!target) return;
  const action = target.dataset.action;
  if (action === "home") {
    stopTimer();
    ui.screen = "home";
    ui.picker = null;
    ui.editor = null;
    ui.confirm = null;
    ui.editingTitle = false;
    render();
    return;
  }
  if (action === "new-class") {
    const created: StudioClass = { id: newClassId(), title: "Nyt program", slots: [] };
    classes.unshift(created);
    persist();
    openPlan(created.id);
    return;
  }
  if (action === "edit-class") {
    openPlan(target.dataset.id || "");
    return;
  }
  if (action === "teach-class") {
    startTeach(target.dataset.id || ui.classId || "");
    return;
  }
  if (action === "ask-delete-program") {
    const studioClass = classes.find((item) => item.id === (target.dataset.id || ui.classId));
    if (!studioClass) return;
    ui.confirm = { kind: "program", id: studioClass.id, name: studioClass.title };
    render();
    return;
  }
  if (action === "ask-delete-exercise") {
    const exercise = catalog.find((item) => item.id === target.dataset.id);
    if (!exercise || !isCustomExercise(exercise.id)) return;
    ui.confirm = { kind: "exercise", id: exercise.id, name: exercise.name };
    render();
    return;
  }
  if (action === "cancel-confirm") {
    ui.confirm = null;
    render();
    return;
  }
  if (action === "confirm-delete") {
    applyDelete();
    return;
  }
  if (action === "toggle-slot") {
    const id = target.dataset.id || null;
    ui.expandedSlotId = ui.expandedSlotId === id ? null : id;
    render();
    return;
  }
  if (action === "edit-title") {
    ui.editingTitle = true;
    render();
    const input = document.querySelector<HTMLInputElement>("#class-title");
    input?.focus();
    input?.select();
    return;
  }
  if (action === "open-picker") {
    ui.picker = { mode: target.dataset.mode === "swap" ? "swap" : "add", slotId: target.dataset.slot || null };
    ui.query = "";
    ui.phase = "Alle";
    ui.editor = null;
    render();
    document.querySelector<HTMLInputElement>("#search")?.focus();
    return;
  }
  if (action === "close-picker") {
    ui.picker = null;
    ui.editor = null;
    render();
    return;
  }
  if (action === "filter-phase") {
    ui.phase = (target.dataset.phase as "Alle" | Phase) || "Alle";
    render();
    return;
  }
  if (action === "pick-exercise") {
    applyExercise(target.dataset.id || "");
    return;
  }
  if (action === "new-exercise") {
    ui.editor = { source: "picker", draft: blankExercise(), isNew: true };
    render();
    document.querySelector<HTMLInputElement>("#exercise-name")?.focus();
    return;
  }
  if (action === "edit-exercise") {
    const exercise = catalog.find((item) => item.id === target.dataset.id);
    if (!exercise) return;
    ui.editor = {
      source: target.dataset.source === "plan" ? "plan" : "picker",
      draft: { ...exercise, instruction: exercise.cue || exercise.instruction },
      isNew: false,
    };
    render();
    document.querySelector<HTMLInputElement>("#exercise-name")?.focus();
    return;
  }
  if (action === "close-editor") {
    ui.editor = null;
    render();
    return;
  }
  if (action === "editor-phase") {
    if (!ui.editor) return;
    ui.editor.draft.phase = (target.dataset.phase as Phase) || "Kerne";
    render();
    return;
  }
  if (action === "save-exercise") {
    saveEditor();
    return;
  }
  if (action === "level") {
    const slot = currentSlot(target.dataset.slot || "");
    if (!slot) return;
    slot.level = target.dataset.level as Level;
    persist();
    render();
    return;
  }
  if (action === "duration") {
    const slot = currentSlot(target.dataset.slot || "");
    if (!slot) return;
    slot.minutes = Math.max(1, slot.minutes + Number(target.dataset.delta || 0));
    persist();
    render();
    return;
  }
  if (action === "move-slot") {
    moveSlot(target.dataset.slot || "", Number(target.dataset.dir || 0));
    return;
  }
  if (action === "remove-slot") {
    const studioClass = currentClass();
    if (!studioClass) return;
    studioClass.slots = studioClass.slots.filter((slot) => slot.id !== target.dataset.slot);
    if (ui.expandedSlotId === target.dataset.slot) ui.expandedSlotId = null;
    persist();
    render();
    return;
  }
  if (action === "template") {
    const studioClass = currentClass();
    if (!studioClass || studioClass.slots.length > 0) return;
    studioClass.slots = ["lateral-breathing", "pelvic-tilt", "bird-dog", "relaxation"].map((exerciseId) => ({
      id: newSlotId(),
      exerciseId,
      minutes: exerciseById(exerciseId).minutes,
      level: "som-beskrevet" as Level,
    }));
    persist();
    render();
    return;
  }
  if (action === "teach-step") {
    const studioClass = currentClass();
    if (!studioClass) return;
    const next = ui.teachIndex + Number(target.dataset.dir || 0);
    if (next < 0 || next > studioClass.slots.length) return;
    ui.teachIndex = next;
    resetTimer();
    render();
    return;
  }
  if (action === "timer-toggle") {
    if (ui.running) stopTimer();
    else startTimer();
    render();
    return;
  }
  if (action === "timer-reset") {
    resetTimer();
    render();
  }
});

document.querySelector("#app")?.addEventListener("input", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) && !(target instanceof HTMLTextAreaElement)) return;
  if (target.id === "search" && target instanceof HTMLInputElement) {
    ui.query = target.value;
    const cursor = target.selectionStart ?? target.value.length;
    render();
    const again = document.querySelector<HTMLInputElement>("#search");
    again?.focus();
    again?.setSelectionRange(cursor, cursor);
  }
  if (target.id === "class-title" && target instanceof HTMLInputElement) {
    const studioClass = currentClass();
    if (!studioClass) return;
    studioClass.title = target.value;
    persist();
  }
  if (ui.editor && target.dataset.field) {
    const field = target.dataset.field;
    if (field === "minutes") ui.editor.draft.minutes = Math.max(1, Number(target.value) || 1);
    else if (field === "name" || field === "summary" || field === "instruction" || field === "easier" || field === "harder") {
      ui.editor.draft[field] = target.value;
    }
  }
});

document.querySelector("#app")?.addEventListener("focusout", (event) => {
  const target = event.target;
  if (target instanceof HTMLInputElement && target.id === "class-title") {
    const studioClass = currentClass();
    if (studioClass && !studioClass.title.trim()) studioClass.title = "Nyt program";
    ui.editingTitle = false;
    persist();
    render();
  }
});

function render(): void {
  const studioClass = currentClass();
  header.hidden = ui.screen === "teach";
  header.innerHTML = `<a class="brand" href="#home" data-action="home">
      <img src="/brand/mark.svg" width="34" height="34" alt="">
      <span>Essens Yoga</span>
    </a>`;
  if (ui.screen === "home") main.innerHTML = homeHtml();
  else if (ui.screen === "plan" && studioClass) main.innerHTML = planHtml(studioClass);
  else if (ui.screen === "teach" && studioClass) main.innerHTML = teachHtml(studioClass);
  else main.innerHTML = homeHtml();
  if (ui.picker) main.insertAdjacentHTML("beforeend", pickerHtml());
  if (ui.editor) main.insertAdjacentHTML("beforeend", editorHtml());
  if (ui.confirm) main.insertAdjacentHTML("beforeend", confirmHtml());
}

function homeHtml(): string {
  const cards = classes
    .map((studioClass) => {
      return `<article class="class-card${studioClass.image ? " has-image" : ""}">
        <button type="button" class="class-open" data-action="edit-class" data-id="${esc(studioClass.id)}">
          ${studioClass.image ? `<img class="class-thumb" src="${esc(studioClass.image)}" alt="">` : ""}
          <span class="class-title">${esc(studioClass.title)}</span>
          <span class="class-meta">${esc(programDuration(studioClass))} · ${studioClass.slots.length} øvelser${studioClass.level ? ` · ${esc(studioClass.level)}` : ""}${studioClass.intensity ? ` · ${esc(studioClass.intensity)}` : ""}</span>
          ${programChips(studioClass)}
          ${studioClass.description ? `<span class="class-desc">${esc(studioClass.description)}</span>` : ""}
          <span class="class-edit">Rediger</span>
        </button>
        <div class="card-side">
          <button type="button" class="pill dark" data-action="teach-class" data-id="${esc(studioClass.id)}">Undervis</button>
          <button type="button" class="textish quiet" data-action="ask-delete-program" data-id="${esc(studioClass.id)}">Slet</button>
        </div>
      </article>`;
    })
    .join("");
  return `<section class="home">
    <p class="eyebrow">Essens Yoga</p>
    <h1>Mine programmer</h1>
    <button type="button" class="pill dark wide" data-action="new-class">+ Nyt program</button>
    <div class="class-list">${cards || `<p class="empty">Ingen programmer endnu. Start med Nyt program.</p>`}</div>
  </section>`;
}

function planHtml(studioClass: StudioClass): string {
  const title = ui.editingTitle
    ? `<input id="class-title" class="title-input" value="${esc(studioClass.title)}" maxlength="48" aria-label="Navn på programmet">`
    : `<button type="button" class="title-button" data-action="edit-title">${esc(studioClass.title)}</button>`;
  const rows = studioClass.slots.map((slot, index) => slotHtml(slot, index, studioClass.slots.length)).join("");
  const empty = studioClass.slots.length === 0
    ? `<div class="empty-plan">
        <p>Programmet er tomt. Læg den første øvelse ind, så bygger vi rækkefølgen derfra.</p>
        <button type="button" class="pill dark wide" data-action="open-picker" data-mode="add">+ Tilføj første øvelse</button>
        <button type="button" class="textish" data-action="template">Eller start med fire enkle faser</button>
      </div>`
    : `<button type="button" class="pill sand wide" data-action="open-picker" data-mode="add">+ Tilføj øvelse</button>`;
  return `<section class="plan">
    <div class="plan-bar">
      <button type="button" class="textish" data-action="home">Mine programmer</button>
      <span class="duration-pill">${esc(programDuration(studioClass))}</span>
      <button type="button" class="pill dark" data-action="teach-class" data-id="${esc(studioClass.id)}">Undervis</button>
    </div>
    ${studioClass.image ? `<img class="plan-thumb" src="${esc(studioClass.image)}" alt="">` : ""}
    ${title}
    ${programDetails(studioClass)}
    <div class="slots">${rows}</div>
    ${empty}
    <button type="button" class="textish quiet delete-program" data-action="ask-delete-program" data-id="${esc(studioClass.id)}">Slet program</button>
  </section>`;
}

function slotHtml(slot: Slot, index: number, total: number): string {
  const exercise = exerciseById(slot.exerciseId);
  const open = ui.expandedSlotId === slot.id;
  const levelNote = slot.level === "lettere" ? exercise.easier || exercise.cue : slot.level === "sværere" ? exercise.harder || exercise.cue : exercise.cue;
  return `<article class="slot${open ? " is-open" : ""}">
    <div class="slot-row">
      <button type="button" class="slot-main" data-action="toggle-slot" data-id="${esc(slot.id)}" aria-expanded="${open ? "true" : "false"}">
        <span class="seq">${String(index + 1).padStart(2, "0")}</span>
        <span class="slot-copy">
          <span class="slot-title">${esc(exercise.name)}</span>
          <span class="phase">${esc(exercise.phase)} · ${slot.minutes} min</span>
        </span>
      </button>
      <button type="button" class="pill sand" data-action="open-picker" data-mode="swap" data-slot="${esc(slot.id)}">Skift</button>
    </div>
    ${
      open
        ? `<div class="slot-detail">
            <p>${esc(exercise.instruction || exercise.cue)}</p>
            ${exercise.dosage ? `<p class="dose">${esc(exercise.dosage)}</p>` : ""}
            <p class="cue">${esc(levelNote)}</p>
            <div class="level-row" role="group" aria-label="Sværhedsgrad">
              ${levelButton(slot, "lettere", "Lettere")}
              ${levelButton(slot, "som-beskrevet", "Som beskrevet")}
              ${levelButton(slot, "sværere", "Sværere")}
            </div>
            <div class="slot-tools">
              <button type="button" class="pill sand" data-action="duration" data-slot="${esc(slot.id)}" data-delta="-1">− 1 min</button>
              <button type="button" class="pill sand" data-action="duration" data-slot="${esc(slot.id)}" data-delta="1">+ 1 min</button>
              <button type="button" class="pill sand" data-action="move-slot" data-slot="${esc(slot.id)}" data-dir="-1"${index === 0 ? " disabled" : ""}>↑</button>
              <button type="button" class="pill sand" data-action="move-slot" data-slot="${esc(slot.id)}" data-dir="1"${index === total - 1 ? " disabled" : ""}>↓</button>
              <button type="button" class="pill sand" data-action="edit-exercise" data-id="${esc(exercise.id)}" data-source="plan">Rediger øvelse</button>
              <button type="button" class="pill sand" data-action="remove-slot" data-slot="${esc(slot.id)}">Fjern</button>
            </div>
          </div>`
        : ""
    }
  </article>`;
}

function programChips(studioClass: StudioClass): string {
  const chips = [...(studioClass.equipment || []), studioClass.equipmentNote].filter((item): item is string => Boolean(item));
  if (chips.length === 0) return "";
  return `<span class="chips">${chips.map((chip) => `<span class="chip">${esc(chip)}</span>`).join("")}</span>`;
}

function programDetails(studioClass: StudioClass): string {
  if (!studioClass.description && !studioClass.level && !studioClass.equipment?.length) return "";
  return `<div class="program-details">
    <p class="class-meta">${[studioClass.level, studioClass.intensity].filter(Boolean).map((item) => esc(item || "")).join(" · ")}</p>
    ${programChips(studioClass)}
    ${studioClass.description ? `<p class="program-desc">${esc(studioClass.description)}</p>` : ""}
    ${studioClass.note ? `<p class="program-note">${esc(studioClass.note)}</p>` : ""}
  </div>`;
}

function levelButton(slot: Slot, level: Level, label: string): string {
  return `<button type="button" class="pill ${slot.level === level ? "dark" : "sand"}" data-action="level" data-slot="${esc(slot.id)}" data-level="${level}">${label}</button>`;
}

function pickerHtml(): string {
  const query = ui.query.trim().toLocaleLowerCase("da");
  const items = catalog.filter((exercise) => {
    const phaseOk = ui.phase === "Alle" || exercise.phase === ui.phase;
    const text = `${exercise.name} ${exercise.summary} ${exercise.phase}`.toLocaleLowerCase("da");
    return phaseOk && (!query || text.includes(query));
  });
  const filters = (["Alle", ...phases] as const)
    .map(
      (phase) =>
        `<button type="button" class="pill ${ui.phase === phase ? "dark" : "sand"}" data-action="filter-phase" data-phase="${esc(phase)}">${esc(phase)}</button>`,
    )
    .join("");
  const list = items
    .map(
      (exercise) => `<div class="pick" role="button" tabindex="0" data-action="pick-exercise" data-id="${esc(exercise.id)}">
        <span class="pick-copy">
          <span class="pick-name">${esc(exercise.name)}</span>
          <span class="pick-meta">${esc(exercise.phase)} · ${exercise.minutes} min</span>
          <span class="pick-sum">${esc(exercise.summary)}</span>
        </span>
        <button type="button" class="textish quiet" data-action="edit-exercise" data-id="${esc(exercise.id)}" data-source="picker">Rediger</button>
      </div>`,
    )
    .join("");
  return `<div class="sheet" role="dialog" aria-label="Vælg øvelse">
    <div class="sheet-bar">
      <h2>${ui.picker?.mode === "swap" ? "Skift øvelse" : "Tilføj øvelse"}</h2>
      <div class="sheet-actions">
        <button type="button" class="pill sand" data-action="new-exercise">+ Ny øvelse</button>
        <button type="button" class="textish" data-action="close-picker">Luk</button>
      </div>
    </div>
    <input id="search" type="search" placeholder="Søg øvelse…" value="${esc(ui.query)}" autocomplete="off">
    <div class="filters">${filters}</div>
    <div class="pick-list">${list || `<p class="empty">Ingen øvelser matcher.</p>`}</div>
  </div>`;
}

function editorHtml(): string {
  const draft = ui.editor?.draft;
  if (!draft) return "";
  const phasePills = phases
    .map(
      (phase) =>
        `<button type="button" class="pill ${draft.phase === phase ? "dark" : "sand"}" data-action="editor-phase" data-phase="${esc(phase)}">${esc(phase)}</button>`,
    )
    .join("");
  return `<div class="sheet editor" role="dialog" aria-label="${ui.editor?.isNew ? "Ny øvelse" : "Rediger øvelse"}">
    <div class="sheet-bar">
      <h2>${ui.editor?.isNew ? "Ny øvelse" : "Rediger øvelse"}</h2>
      <button type="button" class="textish" data-action="close-editor">Luk</button>
    </div>
    <form class="exercise-form" id="exercise-form">
      <label>Navn<input id="exercise-name" data-field="name" value="${esc(draft.name)}" maxlength="64"></label>
      <div class="field">
        <span>Fase</span>
        <div class="filters">${phasePills}</div>
      </div>
      <label>Standardvarighed<input data-field="minutes" type="number" min="1" max="60" value="${draft.minutes}"></label>
      <label>Kort beskrivelse<input data-field="summary" value="${esc(draft.summary)}" maxlength="120"></label>
      <label>Undervisnings-cues / instruktion<textarea data-field="instruction" rows="4">${esc(draft.instruction || draft.cue)}</textarea></label>
      <label>Lettere<textarea data-field="easier" rows="2">${esc(draft.easier)}</textarea></label>
      <label>Sværere<textarea data-field="harder" rows="2">${esc(draft.harder)}</textarea></label>
      <button type="button" class="pill dark wide" data-action="save-exercise">Gem øvelse</button>
      ${
        !ui.editor?.isNew && isCustomExercise(draft.id)
          ? `<button type="button" class="textish quiet" data-action="ask-delete-exercise" data-id="${esc(draft.id)}">Slet øvelse</button>`
          : ""
      }
    </form>
  </div>`;
}

function confirmHtml(): string {
  const confirm = ui.confirm;
  if (!confirm) return "";
  const extra = confirm.kind === "exercise" ? " Øvelsen fjernes også fra dine programmer." : "";
  return `<div class="confirm" role="dialog" aria-label="Bekræft sletning">
    <div class="confirm-card">
      <p>Slet "${esc(confirm.name)}"?${extra}</p>
      <div class="confirm-actions">
        <button type="button" class="pill sand" data-action="cancel-confirm">Annuller</button>
        <button type="button" class="pill dark" data-action="confirm-delete">Slet</button>
      </div>
    </div>
  </div>`;
}

function teachHtml(studioClass: StudioClass): string {
  const slot = studioClass.slots[ui.teachIndex];
  if (!slot) {
    return `<section class="teach"><button type="button" class="textish" data-action="edit-class" data-id="${esc(studioClass.id)}">Afslut</button><h1>Programmet er slut</h1></section>`;
  }
  const exercise = exerciseById(slot.exerciseId);
  const next = studioClass.slots[ui.teachIndex + 1];
  const note = slot.level === "lettere" ? exercise.easier || exercise.cue : slot.level === "sværere" ? exercise.harder || exercise.cue : exercise.dosage || exercise.cue;
  const cues = (exercise.cue || exercise.instruction).split(/(?<=\.)\s+/).filter(Boolean);
  return `<section class="teach">
    <div class="teach-top">
      <button type="button" class="textish" data-action="edit-class" data-id="${esc(studioClass.id)}">Afslut</button>
      <span>${String(ui.teachIndex + 1).padStart(2, "0")} / ${String(studioClass.slots.length).padStart(2, "0")}</span>
    </div>
    <p class="eyebrow">${esc(studioClass.title)}</p>
    <h1>${esc(exercise.name)}</h1>
    <p class="timer" id="timer">${formatTime(ui.remaining)}</p>
    <div class="timer-tools">
      <button type="button" class="pill dark" data-action="timer-toggle">${ui.running ? "Pause" : "Start"}</button>
      <button type="button" class="pill sand" data-action="timer-reset">Nulstil</button>
    </div>
    <ul class="teach-cues">${cues.map((cue) => `<li>${esc(cue)}</li>`).join("")}</ul>
    <p class="teach-note">${esc(note)}</p>
    <p class="next-up">${next ? `Næste: ${esc(exerciseById(next.exerciseId).name)}` : "Sidste øvelse"}</p>
    <div class="teach-nav">
      <button type="button" class="pill sand" data-action="teach-step" data-dir="-1"${ui.teachIndex === 0 ? " disabled" : ""}>Forrige</button>
      <button type="button" class="pill dark" data-action="teach-step" data-dir="1">Næste</button>
    </div>
  </section>`;
}

function openPlan(id: string): void {
  if (!classes.some((item) => item.id === id)) return;
  ui.classId = id;
  ui.screen = "plan";
  ui.expandedSlotId = null;
  ui.picker = null;
  ui.editor = null;
  ui.confirm = null;
  ui.editingTitle = false;
  render();
}

function startTeach(id: string): void {
  const studioClass = classes.find((item) => item.id === id);
  if (!studioClass || studioClass.slots.length === 0) {
    openPlan(id);
    return;
  }
  ui.classId = id;
  ui.screen = "teach";
  ui.teachIndex = 0;
  ui.picker = null;
  ui.editor = null;
  resetTimer();
  render();
}

function applyExercise(exerciseId: string): void {
  const studioClass = currentClass();
  if (!studioClass || !ui.picker) return;
  const exercise = exerciseById(exerciseId);
  if (ui.picker.mode === "swap" && ui.picker.slotId) {
    const slot = studioClass.slots.find((item) => item.id === ui.picker?.slotId);
    if (slot) {
      slot.exerciseId = exercise.id;
      slot.minutes = exercise.minutes;
      slot.level = "som-beskrevet";
    }
  } else {
    studioClass.slots.push({ id: newSlotId(), exerciseId: exercise.id, minutes: exercise.minutes, level: "som-beskrevet" });
  }
  ui.picker = null;
  ui.editor = null;
  persist();
  render();
}

function saveEditor(): void {
  if (!ui.editor) return;
  const draft = ui.editor.draft;
  if (!draft.name.trim()) {
    document.querySelector<HTMLInputElement>("#exercise-name")?.focus();
    return;
  }
  const text = (draft.instruction || draft.cue).trim();
  const saved = saveExercise({
    ...draft,
    instruction: text,
    cue: text,
    summary: draft.summary.trim() || text.split(". ")[0] || draft.name.trim(),
  });
  const insertNew = ui.editor.isNew && ui.editor.source === "picker" && ui.picker;
  ui.editor = null;
  if (insertNew) applyExercise(saved.id);
  else render();
}

function applyDelete(): void {
  const confirm = ui.confirm;
  if (!confirm) return;
  if (confirm.kind === "program") {
    const index = classes.findIndex((item) => item.id === confirm.id);
    if (index >= 0) classes.splice(index, 1);
    persist();
    ui.confirm = null;
    if (ui.classId === confirm.id) {
      ui.classId = null;
      ui.screen = "home";
      ui.picker = null;
      ui.editor = null;
    }
    render();
    return;
  }
  deleteCustomExercise(confirm.id);
  for (const studioClass of classes) {
    studioClass.slots = studioClass.slots.filter((slot) => slot.exerciseId !== confirm.id);
  }
  persist();
  ui.confirm = null;
  ui.editor = null;
  render();
}

function moveSlot(slotId: string, direction: number): void {
  const studioClass = currentClass();
  if (!studioClass) return;
  const index = studioClass.slots.findIndex((slot) => slot.id === slotId);
  const next = index + direction;
  if (index < 0 || next < 0 || next >= studioClass.slots.length) return;
  const copy = [...studioClass.slots];
  const [item] = copy.splice(index, 1);
  copy.splice(next, 0, item);
  studioClass.slots = copy;
  persist();
  render();
}

function currentClass(): StudioClass | undefined {
  return classes.find((item) => item.id === ui.classId);
}

function currentSlot(slotId: string): Slot | undefined {
  return currentClass()?.slots.find((slot) => slot.id === slotId);
}

function persist(): void {
  saveClasses(classes);
}

function resetTimer(): void {
  stopTimer();
  const slot = currentClass()?.slots[ui.teachIndex];
  ui.remaining = (slot?.minutes ?? 0) * 60;
}

function startTimer(): void {
  if (ui.remaining <= 0) return;
  ui.running = true;
  window.clearInterval(timer);
  timer = window.setInterval(() => {
    ui.remaining = Math.max(0, ui.remaining - 1);
    const node = document.querySelector("#timer");
    if (node) node.textContent = formatTime(ui.remaining);
    if (ui.remaining === 0) {
      stopTimer();
      render();
    }
  }, 1000);
}

function stopTimer(): void {
  ui.running = false;
  window.clearInterval(timer);
}

function formatTime(total: number): string {
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function required(selector: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Mangler ${selector}`);
  return element;
}

function esc(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    switch (char) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  const registerWorker = () => {
    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((registration) => {
        const refresh = () => {
          registration.update().catch(() => undefined);
        };
        refresh();
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") refresh();
        });
        window.addEventListener("pageshow", refresh);
      })
      .catch(() => undefined);
  };
  if (document.readyState === "complete") registerWorker();
  else window.addEventListener("load", registerWorker);
}
