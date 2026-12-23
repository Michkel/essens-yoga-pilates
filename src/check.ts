import { catalog, exerciseById } from "./data/catalog";
import { classMinutes, seedClasses } from "./classes";

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

assert(catalog.length >= 22, "Kataloget skal rumme de trykte øvelser");
const seeds = seedClasses();
assert(seeds.length === 10, "Der skal være tre startprogrammer og syv tema-programmer");
assert(seeds.slice(0, 3).map((item) => classMinutes(item)).join() === "45,50,35", "Startprogrammerne skal vare 45, 50 og 35 minutter");
assert(
  seeds.slice(3).map((item) => item.title).join("|") ===
    "Deep Core & Posture|Booty Burn|Sexy, Sculpted Arms|Toned & Lean Legs|Abs & Waist Burn|Sideline Sculpt|Standing Arms & Abs",
  "Tema-programmerne skal have de aftalte titler uden numre",
);
for (const studioClass of seeds) {
  assert(studioClass.slots.length >= 8, `${studioClass.title} skal have en fuld rækkefølge`);
  for (const slot of studioClass.slots) exerciseById(slot.exerciseId);
}
for (const studioClass of seeds.slice(3)) {
  assert(studioClass.image?.startsWith("/programs/"), `${studioClass.title} skal have et programbillede`);
  assert(studioClass.durationLabel && studioClass.level && studioClass.intensity, `${studioClass.title} skal have varighed, niveau og intensitet`);
  assert(studioClass.description && studioClass.equipment?.length, `${studioClass.title} skal have beskrivelse og udstyr`);
}
console.log(`OK · ${catalog.length} øvelser · ${seeds.length} programmer`);
