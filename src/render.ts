import { pilates } from "./data/pilates";
import type { EditorDraft, ExerciseDraft } from "./data/arrange";
import {
  activeSet,
  areasInOrder,
  choiceSummary,
  isMirror,
  plannedMinutes,
  programLabel,
  sessionSteps,
  sourceArea,
} from "./data/program";
import type { Discipline, SavedProgram, SidePattern } from "./data/types";
import type { AppState, ViewId } from "./state";

export interface ViewModel {
  discipline: Discipline;
  order: string[];
  standardOrder: string[];
  customAreaIds: ReadonlySet<string>;
  customSetIds: ReadonlySet<string>;
}

/** Header mark. Replace public/brand/mark.svg to swap the emblem, then run npm run icons. */
export const LOGO_SRC = "/brand/mark.svg";

const dateFormat = new Intl.DateTimeFormat("da-DK", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function esc(value: string): string {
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

function lotus(): string {
  return `<svg class="lotus" viewBox="0 0 160 88" aria-hidden="true">
    <path d="M18 74c22-6 36-4 62 2 26-6 40-8 62-2"/>
    <path d="M28 76c18 8 86 8 104 0"/>
    <path d="M80 76C80 48 64 30 80 8c16 22 0 40 0 68"/>
    <path d="M80 76C58 60 40 42 52 20c16 12 24 32 28 56"/>
    <path d="M80 76c22-16 40-34 28-56-16 12-24 32-28 56"/>
    <path d="M80 76C46 66 18 50 26 32c20 8 38 24 54 44"/>
    <path d="M80 76c34-10 62-26 54-44-20 8-38 24-54 44"/>
  </svg>`;
}

export function headerHtml(state: AppState, programs: SavedProgram[], model: ViewModel): string {
  const label = programLabel(
    model.discipline,
    state.selections,
    state.areaOrder,
    programs,
    state.activeProgramId,
    model.standardOrder,
  );
  const pill = `${label.name}${label.dirty ? " · ændret" : ""}`;
  const menu = state.menuOpen
    ? `<div class="program-menu" role="menu">
        <button type="button" role="menuitem" data-action="reset">Standardprogram</button>
        ${programs
          .map(
            (program) =>
              `<button type="button" role="menuitem" data-action="open-program" data-id="${esc(program.id)}">${esc(program.name)}</button>`,
          )
          .join("")}
      </div>`
    : "";
  return `<a class="brand" href="#program" data-action="view" data-view="program">
      <img src="${LOGO_SRC}" width="36" height="36" alt="">
      <span class="brand-name">Essens Yoga</span>
    </a>
    <div class="program-pick">
      <button type="button" class="program-pill" data-action="toggle-menu" aria-expanded="${state.menuOpen ? "true" : "false"}">${esc(pill)} <span aria-hidden="true">▾</span></button>
      ${menu}
    </div>
    <button type="button" class="gem" data-action="view" data-view="saved">Gem</button>`;
}

export function navHtml(view: ViewId): string {
  const back =
    view === "program"
      ? ""
      : `<button type="button" class="nav-back" data-action="view" data-view="program">Program</button>`;
  return `${back}
    <button type="button" class="nav-programs" data-action="view" data-view="saved"${view === "saved" ? ' aria-current="page"' : ""}>Programmer</button>
    <button type="button" class="nav-add" data-action="add-variation">+ Tilføj variation</button>`;
}

export function viewHtml(state: AppState, programs: SavedProgram[], model: ViewModel): string {
  if (state.view === "session") return sessionHtml(state, model);
  if (state.view === "saved") return savedHtml(state, programs, model);
  if (state.editor) return editorHtml(state.editor, model);
  return programHtml(state, model);
}

function programHtml(state: AppState, model: ViewModel): string {
  const steps = sessionSteps(model.discipline, state.selections, state.areaOrder);
  const minutes = plannedMinutes(model.discipline, state.areaOrder);
  const untimed =
    minutes.untimed.length > 0 ? `<p class="lede-note">Uden fast tid: ${esc(minutes.untimed.join(" · "))}.</p>` : "";
  const hint = state.installHintDismissed
    ? ""
    : `<aside class="hint">
        <p>I Safari: tryk på Del, og vælg <strong>Føj til hjemmeskærm</strong>. Så åbner programmet som en app og virker også offline.</p>
        <button type="button" data-action="dismiss-hint">Skjul</button>
      </aside>`;

  const visible = areasInOrder(model.discipline, state.areaOrder);
  const sections = visible
    .map((area, index) => {
      const areaSteps = steps.filter((step) => step.area.id === area.id);
      const set = activeSet(model.discipline, area, state.selections);
      const source = sourceArea(model.discipline, area);
      const open = state.expandedAreaId === area.id;
      const minute = typeof area.minutes === "number" ? `${area.minutes} min` : "";
      const upDisabled = index === 0 ? " disabled" : "";
      const downDisabled = index === visible.length - 1 ? " disabled" : "";
      const customArea = model.customAreaIds.has(area.id);
      const canCycle = source.sets.length > 1;
      const shuffler = `<div class="shuffler">
          <button type="button" data-action="cycle-set" data-area="${esc(source.id)}" data-dir="-1" aria-label="Forrige variation"${canCycle ? "" : " disabled"}>‹</button>
          <span>${esc(set.name)}</span>
          <button type="button" data-action="cycle-set" data-area="${esc(source.id)}" data-dir="1" aria-label="Næste variation"${canCycle ? "" : " disabled"}>›</button>
        </div>`;
      const tabs = `<div class="set-switch" role="group" aria-label="Variationer for ${esc(area.name)}">
          ${source.sets
            .map((candidate) => {
              const pressed = candidate.id === set.id;
              return `<button type="button" class="set-choice" data-action="select-set" data-area="${esc(source.id)}" data-set="${esc(candidate.id)}" aria-pressed="${pressed ? "true" : "false"}">${esc(candidate.name)}</button>`;
            })
            .join("")}
          ${isMirror(area) ? "" : `<button type="button" class="set-choice set-new" data-action="new-variation" data-area="${esc(source.id)}">+ Ny</button>`}
        </div>`;
      const editSet = !isMirror(area) && set.custom && !(customArea && source.sets.length === 1);
      const deleteSetLabel = state.pendingDeleteSetId === set.id ? "Slet variation?" : "Slet variation";
      const deleteAreaLabel = state.pendingDeleteAreaId === area.id ? "Slet område?" : "Slet område";
      const actions = `<div class="area-actions">
            <button type="button" class="text-button" data-action="move-area" data-id="${esc(area.id)}" data-dir="-1"${upDisabled}>Op</button>
            <button type="button" class="text-button" data-action="move-area" data-id="${esc(area.id)}" data-dir="1"${downDisabled}>Ned</button>
            ${isMirror(area) ? `<span class="mirror-note">Følger første side</span>` : `<button type="button" class="text-button" data-action="new-variation" data-area="${esc(source.id)}">+ Ny variation</button>`}
            ${editSet ? `<button type="button" class="text-button" data-action="edit-set" data-area="${esc(source.id)}" data-set="${esc(set.id)}">Rediger</button>` : ""}
            ${editSet ? `<button type="button" class="text-button" data-action="${state.pendingDeleteSetId === set.id ? "delete-set" : "delete-set-ask"}" data-set="${esc(set.id)}" data-area="${esc(source.id)}">${deleteSetLabel}</button>` : ""}
            ${customArea ? `<button type="button" class="text-button" data-action="edit-area" data-area="${esc(area.id)}">Rediger område</button>` : ""}
            ${customArea ? `<button type="button" class="text-button" data-action="${state.pendingDeleteAreaId === area.id ? "delete-area" : "delete-area-ask"}" data-area="${esc(area.id)}">${deleteAreaLabel}</button>` : ""}
          </div>`;
      const cards = areaSteps
        .map((step) => {
          const option = step.exercise.option
            ? `<p class="option"><span class="kicker">Mulighed</span>${esc(step.exercise.option)}</p>`
            : "";
          return `<article class="exercise">
            <div class="exercise-top">
              <h3><button type="button" data-action="start-at" data-index="${step.index}" aria-label="Gå til ${esc(step.exercise.name)} i sessionen">${esc(step.exercise.name)}</button></h3>
              <span class="reps">${esc(step.exercise.dosage)}</span>
            </div>
            <p>${esc(step.exercise.instruction)}</p>
            <p class="meta">${esc([step.sideLabel, step.exercise.props.join(" · ")].filter(Boolean).join(" · "))}</p>
            ${step.exercise.cue ? `<p class="cue"><span class="kicker">Cue</span>“${esc(step.exercise.cue)}”</p>` : ""}
            ${option}
          </article>`;
        })
        .join("");
      return `<section class="block${open ? " is-open" : ""}" id="area-${esc(area.id)}">
        <div class="rail" aria-hidden="true"><span class="node">${String(index + 1).padStart(2, "0")}</span></div>
        <div class="card">
          <div class="block-head">
            <button type="button" class="block-toggle" data-action="toggle-area" data-id="${esc(area.id)}" aria-expanded="${open ? "true" : "false"}">
              <span class="block-name">${esc(area.name)}</span>
              <span class="block-meta">${areaSteps.length} øvelser${minute ? ` · ${minute}` : ""}</span>
            </button>
            ${open ? "" : shuffler}
          </div>
          ${open ? `${tabs}${actions}${cards}` : ""}
        </div>
      </section>`;
    })
    .join("");
  const parked = model.discipline.areas
    .filter((area) => model.customAreaIds.has(area.id) && !state.areaOrder.includes(area.id))
    .map(
      (area) => `<li><span>${esc(area.name)}</span><button type="button" data-action="include-area" data-id="${esc(area.id)}">Tilføj</button></li>`,
    )
    .join("");

  return `<section class="hero">
      <h1>Program</h1>
      <p class="tagline">${visible.length} områder · ${minutes.known} min planlagt</p>
      <p class="props-summary">${esc(pilates.propsSummary)}</p>
      ${untimed}
      ${hint}
      <button type="button" class="text-button start-link" data-action="start">Start session</button>
    </section>
    <div class="sequence">${sections}</div>
    <button type="button" class="text-button" data-action="new-area">Nyt område</button>
    ${
      parked
        ? `<section class="parked"><h2>Ikke med i dette program</h2><ul class="saved-list">${parked}</ul></section>`
        : ""
    }`;
}

function sessionHtml(state: AppState, model: ViewModel): string {
  const steps = sessionSteps(model.discipline, state.selections, state.areaOrder);
  if (steps.length === 0) {
    return `<section class="session-done"><h1>Ingen øvelser</h1></section>`;
  }
  if (state.sessionIndex >= steps.length) {
    return `<section class="session-done">
      ${lotus()}
      <p class="eyebrow">Session</p>
      <h1>Programmet er slut</h1>
      <p>Godt arbejde. Du kan gå programmet igennem igen eller vende tilbage til listen.</p>
      <div class="session-actions">
        <button type="button" class="ghost" data-action="session-go" data-index="${steps.length - 1}">Forrige</button>
        <button type="button" class="primary" data-action="start">Start forfra</button>
      </div>
    </section>`;
  }
  const step = steps[Math.max(0, state.sessionIndex)];
  const progress = ((step.index + 1) / steps.length) * 100;
  const minute = typeof step.area.minutes === "number" ? ` · ${step.area.minutes} min` : "";
  const side = step.sideLabel ? `<p class="side-flag">${esc(step.sideLabel)}</p>` : "";
  const option = step.exercise.option
    ? `<p class="option"><span class="kicker">Mulighed</span>${esc(step.exercise.option)}</p>`
    : "";
  const example = step.set.custom
    ? `<p class="example-flag">Din variation</p>`
    : step.set.example
      ? `<p class="example-flag">Eksempel-sæt · kan udskiftes</p>`
      : "";
  const cue = step.exercise.cue ? `<p class="cue cue-large"><span class="kicker">Cue</span>“${esc(step.exercise.cue)}”</p>` : "";
  const prevDisabled = step.index === 0 ? " disabled" : "";
  return `<section class="session" aria-live="polite">
      <p class="eyebrow">${esc(step.area.name)}${minute}</p>
      <p class="count">Øvelse ${step.index + 1} af ${steps.length}</p>
      <div class="progress" aria-hidden="true"><span style="width:${progress}%"></span></div>
      ${example}
      ${side}
      <h1>${esc(step.exercise.name)}</h1>
      <p class="instruction">${esc(step.exercise.instruction)}</p>
      ${step.exercise.dosage ? `<p class="meta">${esc(step.exercise.dosage)}</p>` : ""}
      <p class="props">${esc(step.exercise.props.join(" · "))}</p>
      ${cue}
      ${option}
    </section>
    <div class="session-actions">
      <button type="button" class="ghost" data-action="session-go" data-index="${step.index - 1}"${prevDisabled}>Forrige</button>
      <button type="button" class="primary" data-action="session-go" data-index="${step.index + 1}">${step.index === steps.length - 1 ? "Afslut" : "Næste"}</button>
    </div>`;
}

function savedHtml(state: AppState, programs: SavedProgram[], model: ViewModel): string {
  const summary = choiceSummary(model.discipline, state.selections, state.areaOrder)
    .map(
      (choice) =>
        `<li><span>${esc(choice.areaName)}</span><span>${esc(choice.setName)}${choice.custom ? " · din" : choice.example ? " · eksempel" : ""}</span></li>`,
    )
    .join("");
  const list =
    programs.length === 0
      ? `<p class="empty">Ingen gemte programmer endnu. Vælg sæt i programmet, og gem kombinationen her på telefonen.</p>`
      : `<ul class="saved-list">${programs
          .map((program) => {
            const open = program.id === state.activeProgramId;
            const pending = state.pendingDeleteId === program.id;
            const remove = pending
              ? `<button type="button" class="text-danger" data-action="delete-confirm" data-id="${esc(program.id)}">Slet?</button>`
              : `<button type="button" data-action="delete-ask" data-id="${esc(program.id)}">Slet</button>`;
            return `<li>
              <div>
                <p class="saved-name">${esc(program.name)}${open ? " · åbnet" : ""}</p>
                <p class="meta">${esc(dateFormat.format(new Date(program.savedAt)))}</p>
              </div>
              <div class="saved-actions">
                <button type="button" data-action="open-program" data-id="${esc(program.id)}">Åbn</button>
                ${remove}
              </div>
            </li>`;
          })
          .join("")}</ul>`;

  return `<section class="saved">
      <p class="eyebrow">På denne telefon</p>
      <h1>Gemte programmer</h1>
      <p>Kombinationen gemmes kun her i browseren. Der er ingen konto.</p>
      <ul class="summary">${summary}</ul>
      <p class="mirror-note">Hofter og balder – anden side følger altid første side.</p>
      <form data-action="save">
        <label for="program-name">Navn</label>
        <input id="program-name" name="programName" type="text" maxlength="40" autocomplete="off" enterkeyhint="done" placeholder="F.eks. Morgenhold" value="${esc(state.draftName)}">
        <button type="submit" class="primary">Gem program</button>
      </form>
      ${list}
      <button type="button" class="ghost" data-action="reset">Nulstil til standardprogram</button>
    </section>`;
}

const sideOptions: { id: SidePattern; label: string }[] = [
  { id: "none", label: "Ingen sideskift" },
  { id: "both", label: "Begge sider" },
  { id: "alternating", label: "Skift side" },
  { id: "unilateral", label: "Én side" },
];

function editorHtml(editor: EditorDraft, model: ViewModel): string {
  const area = editor.areaId ? model.discipline.areas.find((item) => item.id === editor.areaId) : undefined;
  const title = editor.kind === "area" ? (editor.areaId ? "Rediger område" : "Nyt område") : editor.setId ? "Rediger variation" : "Ny variation";
  const showSetName = editor.kind === "variation" || (area && !isMirror(area) && area.sets.length > 1);
  const exercises = editor.exercises.map((exercise, index) => exerciseFields(exercise, index, editor.exercises.length > 1)).join("");
  const remove =
    editor.kind === "area" && editor.areaId
      ? `<button type="button" class="ghost" data-action="delete-area" data-area="${esc(editor.areaId)}">Slet område</button>`
      : editor.setId
        ? `<button type="button" class="ghost" data-action="delete-set" data-set="${esc(editor.setId)}" data-area="${esc(editor.areaId || "")}">Slet variation</button>`
        : "";
  return `<section class="editor">
      <p class="eyebrow">${esc(title)}</p>
      <h1>${area ? esc(area.name) : "Dit område"}</h1>
      <p>De trykte øvelser bliver stående. Det du skriver her, gemmes kun på telefonen.</p>
      <form data-action="save-editor">
        ${
          editor.kind === "area"
            ? `<label for="area-name">Navn</label>
               <input id="area-name" data-field="name" type="text" maxlength="60" value="${esc(editor.name)}" placeholder="F.eks. Opvarmning">
               <label for="area-minutes">Minutter, hvis du vil</label>
               <input id="area-minutes" data-field="minutes" type="text" inputmode="numeric" maxlength="3" value="${esc(editor.minutes)}" placeholder="F.eks. 8">`
            : `<label for="set-name">Navn på variationen</label>
               <input id="set-name" data-field="name" type="text" maxlength="60" value="${esc(editor.name)}" placeholder="F.eks. Uden bold">`
        }
        ${
          showSetName && editor.kind === "area"
            ? `<label for="variation-name">Navn på variationen</label>
               <input id="variation-name" data-field="setName" type="text" maxlength="60" value="${esc(editor.setName)}">`
            : ""
        }
        ${exercises}
        <button type="button" class="ghost" data-action="add-draft-exercise">Tilføj øvelse</button>
        ${editor.kind === "variation" ? `<button type="button" class="ghost" data-action="copy-set" data-area="${esc(editor.areaId || "")}">Hent øvelser fra det valgte sæt</button>` : ""}
        <button type="submit" class="primary">${editor.kind === "area" ? "Gem område" : "Gem variation"}</button>
        ${remove}
        <button type="button" class="ghost" data-action="close-editor">Annuller</button>
      </form>
    </section>`;
}

function exerciseFields(exercise: ExerciseDraft, index: number, canRemove: boolean): string {
  const options = sideOptions
    .map(
      (option) =>
        `<option value="${option.id}"${exercise.sides === option.id ? " selected" : ""}>${option.label}</option>`,
    )
    .join("");
  return `<fieldset class="draft-exercise">
      <legend>Øvelse ${index + 1}</legend>
      <label for="ex-name-${esc(exercise.id)}">Navn</label>
      <input id="ex-name-${esc(exercise.id)}" data-field="name" data-exercise-id="${esc(exercise.id)}" type="text" maxlength="80" value="${esc(exercise.name)}">
      <label for="ex-instruction-${esc(exercise.id)}">Instruktion</label>
      <textarea id="ex-instruction-${esc(exercise.id)}" data-field="instruction" data-exercise-id="${esc(exercise.id)}">${esc(exercise.instruction)}</textarea>
      <label for="ex-dosage-${esc(exercise.id)}">Gentagelser eller tid</label>
      <input id="ex-dosage-${esc(exercise.id)}" data-field="dosage" data-exercise-id="${esc(exercise.id)}" type="text" maxlength="80" value="${esc(exercise.dosage)}">
      <label for="ex-sides-${esc(exercise.id)}">Side</label>
      <select id="ex-sides-${esc(exercise.id)}" data-field="sides" data-exercise-id="${esc(exercise.id)}">${options}</select>
      <label for="ex-props-${esc(exercise.id)}">Rekvisitter, adskilt med komma</label>
      <input id="ex-props-${esc(exercise.id)}" data-field="props" data-exercise-id="${esc(exercise.id)}" type="text" maxlength="120" value="${esc(exercise.props)}">
      <label for="ex-cue-${esc(exercise.id)}">Cue</label>
      <textarea id="ex-cue-${esc(exercise.id)}" data-field="cue" data-exercise-id="${esc(exercise.id)}">${esc(exercise.cue)}</textarea>
      ${canRemove ? `<button type="button" class="text-button" data-action="remove-draft-exercise" data-exercise-id="${esc(exercise.id)}">Fjern øvelse</button>` : ""}
    </fieldset>`;
}
