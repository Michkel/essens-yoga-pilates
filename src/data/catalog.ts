import { exercises } from "./pilates";

export type Phase = "Opvarmning" | "Kerne" | "Ryg & holdning" | "Ben & balance" | "Afspænding";
export type Level = "lettere" | "som-beskrevet" | "sværere";

export interface CatalogExercise {
  id: string;
  name: string;
  phase: Phase;
  minutes: number;
  summary: string;
  instruction: string;
  dosage: string;
  cue: string;
  easier: string;
  harder: string;
}

const meta: Record<string, { phase: Phase; minutes: number; easier: string; harder: string }> = {
  "lateral-breathing": { phase: "Opvarmning", minutes: 3, easier: "Læg en hånd på maven og mærk bare åndedrættet.", harder: "Hold ribbenene rolige, mens du tæller til fire på både ind- og udånding." },
  vinduesvisker: { phase: "Opvarmning", minutes: 3, easier: "Lad knæene falde mindre ud til siden.", harder: "Hold knæene samlet og bevæg dem langsommere." },
  "pelvic-tilt": { phase: "Kerne", minutes: 4, easier: "Drop bolden, og vip kun en lille smule.", harder: "Hold det lille vip i tre rolige åndedrag." },
  "shoulder-bridge": { phase: "Ben & balance", minutes: 5, easier: "Løft kun lidt, uden vægte.", harder: "Hold broen, og stræk skiftevis et ben." },
  "knee-folds": { phase: "Kerne", minutes: 4, easier: "Løft foden kun et par centimeter.", harder: "Hold knæet i tabletop, mens det andet ben løftes." },
  "toe-taps": { phase: "Kerne", minutes: 4, easier: "Sænk foden kun halvvejs.", harder: "Hold lænden helt stille, og sænk langsommere." },
  "single-leg-circles": { phase: "Ben & balance", minutes: 4, easier: "Tegn mindre cirkler, med foden i gulvet.", harder: "Gør cirklerne lidt større uden at bækkenet vipper." },
  "side-leg-lifts": { phase: "Ben & balance", minutes: 4, easier: "Løft uden bold og vægt.", harder: "Hold benet oppe og lav små pulser." },
  "clam-shell": { phase: "Ben & balance", minutes: 4, easier: "Åbn knæet kun en lille smule.", harder: "Hold åbningen i to åndedrag." },
  "donkey-kicks": { phase: "Ben & balance", minutes: 4, easier: "Drop vægten, og løft hælen lavere.", harder: "Hold hælen oppe og lav små pulser." },
  "biceps-curls": { phase: "Ryg & holdning", minutes: 4, easier: "Brug lettere vægte, eller ingen.", harder: "Sænk armene på fire rolige takter." },
  "triceps-kickbacks": { phase: "Ryg & holdning", minutes: 4, easier: "Stå mere oprejst, med lette vægte.", harder: "Hold albuerne helt stille gennem hele sættet." },
  "the-hundred": { phase: "Kerne", minutes: 5, easier: "Hold hovedet i måtten og fødderne nede.", harder: "Løft hovedet, og hold benene i tabletop." },
  "chest-lift": { phase: "Kerne", minutes: 4, easier: "Løft kun hovedet en anelse.", harder: "Hold løftet, mens du ånder roligt." },
  "double-leg-stretch": { phase: "Kerne", minutes: 5, easier: "Hold hovedet nede og benene højere.", harder: "Stræk benene lavere, uden at lænden slipper." },
  "prone-arm-sweep": { phase: "Ryg & holdning", minutes: 4, easier: "Hold panden i hænderne og løft mindre.", harder: "Løft brystet lidt mere, uden at klemme nakken." },
  "prone-swimming": { phase: "Ryg & holdning", minutes: 5, easier: "Løft kun armene, eller kun benene.", harder: "Hold løftet og svøm langsommere." },
  "bird-dog": { phase: "Ryg & holdning", minutes: 4, easier: "Stræk kun armen, eller kun benet.", harder: "Hold strækket i to åndedrag." },
  mermaid: { phase: "Afspænding", minutes: 4, easier: "Bliv lavere i sidebøjningen.", harder: "Ræk armen længere, uden at falde frem." },
  "spine-twist": { phase: "Afspænding", minutes: 4, easier: "Drej uden vægt, med bøjede knæ.", harder: "Hold længden, og drej en anelse mere." },
  "figure-four": { phase: "Afspænding", minutes: 4, easier: "Bliv i strækket uden at trække benene ind.", harder: "Træk benene lidt tættere på, hvis hoften er klar." },
  relaxation: { phase: "Afspænding", minutes: 4, easier: "Læg en pude under knæene.", harder: "Bliv liggende, og lad åndedrættet blive helt stille." },
  "baekkentip-uden": { phase: "Kerne", minutes: 4, easier: "Vip kun en lille smule.", harder: "Hold vippen, mens du ånder ud." },
  "bridge-uden": { phase: "Ben & balance", minutes: 4, easier: "Løft kun lidt fra måtten.", harder: "Rul langsommere ned, hvirvel for hvirvel." },
  "sideben-loft": { phase: "Ben & balance", minutes: 4, easier: "Løft benet lavere.", harder: "Hold benet oppe og sænk langsomt." },
  "hofteloft-alle-fire": { phase: "Ben & balance", minutes: 4, easier: "Løft knæet kun lidt ud.", harder: "Hold knæet ude i to åndedrag." },
  "donkey-kicks-uden": { phase: "Ben & balance", minutes: 4, easier: "Løft hælen lavere.", harder: "Lav små pulser øverst." },
  "doed-bille": { phase: "Kerne", minutes: 4, easier: "Bevæg kun benene.", harder: "Sænk arm og ben tættere på måtten." },
  "single-leg-stretch": { phase: "Kerne", minutes: 4, easier: "Hold hovedet i måtten.", harder: "Stræk det lange ben lavere." },
  "arm-circles": { phase: "Ryg & holdning", minutes: 4, easier: "Gør cirklerne helt små.", harder: "Hold armene i skulderhøjde gennem hele sættet." },
  "overhead-press": { phase: "Ryg & holdning", minutes: 4, easier: "Pres uden vægte, eller siddende.", harder: "Sænk vægtene på fire rolige takter." },
  "chest-press": { phase: "Ryg & holdning", minutes: 4, easier: "Pres uden vægte.", harder: "Hold et kort stop øverst, før du sænker." },
  "criss-cross": { phase: "Kerne", minutes: 5, easier: "Hold hovedet i måtten, og skift kun benene.", harder: "Stræk det lange ben lavere uden at lænden løfter sig." },
  "side-plank": { phase: "Kerne", minutes: 4, easier: "Bliv på det nederste knæ.", harder: "Løft det øverste ben et lille stykke." },
  "side-kick": { phase: "Ben & balance", minutes: 4, easier: "Hold benet i hoftehøjde uden at sparke langt.", harder: "Gør sparkene langsommere, og hold linjen." },
  "inner-thigh-lift": { phase: "Ben & balance", minutes: 4, easier: "Løft kun et par centimeter.", harder: "Hold benet oppe i to åndedrag." },
  "standing-roll-down": { phase: "Opvarmning", minutes: 4, easier: "Rul kun halvvejs ned.", harder: "Rul langsommere, hvirvel for hvirvel." },
  "standing-arms": { phase: "Ryg & holdning", minutes: 4, easier: "Lav bevægelsen uden vægte.", harder: "Hold et kort stop, når armene er længst væk." },
  "standing-oblique": { phase: "Afspænding", minutes: 3, easier: "Bøj kun en lille smule.", harder: "Hold sidebøjningen i to rolige åndedrag." },
  "standing-knee-lift": { phase: "Ben & balance", minutes: 4, easier: "Hold en hånd på væggen.", harder: "Slip støtten, og hold knæet oppe i to åndedrag." },
};

export const phases: Phase[] = ["Opvarmning", "Kerne", "Ryg & holdning", "Ben & balance", "Afspænding"];

export const builtinCatalog: CatalogExercise[] = exercises.map((exercise) => {
  const extra = meta[exercise.id];
  if (!extra) throw new Error(`Mangler fase for ${exercise.id}`);
  return {
    id: exercise.id,
    name: exercise.name,
    phase: extra.phase,
    minutes: extra.minutes,
    summary: exercise.instruction.split(". ")[0] + ".",
    instruction: exercise.instruction,
    dosage: exercise.dosage,
    cue: exercise.cue,
    easier: extra.easier,
    harder: extra.harder,
  };
});

export let catalog: CatalogExercise[] = builtinCatalog.map((exercise) => ({ ...exercise }));

export function setCatalog(next: CatalogExercise[]): void {
  catalog = next;
}

export function exerciseById(id: string): CatalogExercise {
  const found = catalog.find((exercise) => exercise.id === id);
  if (!found) throw new Error(`Ukendt øvelse: ${id}`);
  return found;
}

export function findExercise(id: string): CatalogExercise | undefined {
  return catalog.find((exercise) => exercise.id === id);
}
