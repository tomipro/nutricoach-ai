import assert from "assert/strict";

import {
  buildAdjustedFallbackPlan,
  buildFallbackPlan,
} from "../src/lib/coach.js";
import { normalizeAiPlan } from "../src/lib/gemini.js";

const officePlan = buildFallbackPlan({
  name: "Lucia",
  goalType: "ganar_energia",
  mainGoal: "evitar llegar con ansiedad a la cena",
  restrictions: "sin lactosa y con desayunos rápidos",
  lifestyle: "oficina",
  mealsPerDay: "4",
  cookingTime: "bajo",
  budget: "medio",
  preferredFoods: "huevos, pollo, avena",
});

assert.equal(officePlan.name, "Lucia");
assert.equal(officePlan.tone, "Práctico y ordenado");
assert.equal(officePlan.meals.length, 4);
assert.equal(officePlan.summaryBullets.length, 3);
assert.equal(officePlan.tips.length, 3);

const adjusted = buildAdjustedFallbackPlan(
  {
    mainGoal: "organizar mejor mis comidas",
    restrictions: "más proteína y menos ultraprocesados",
    mealsPerDay: "4",
  },
  officePlan,
  {
    adherence: "flojo",
    hunger: "alta",
    energy: "baja",
    note: "me cuesta sostener la merienda",
  },
);

assert.match(adjusted.headline, /ajustado/i);
assert.equal(adjusted.meals.length, 4);
assert.equal(adjusted.followUpQuestions.length, 3);
assert.match(adjusted.summaryBullets[0], /Cumplimiento/i);

const normalized = normalizeAiPlan(
  {
    headline: "Plan de prueba",
    tone: "Claro",
    summaryBullets: ["uno", "dos", "tres"],
    meals: [
      { slot: "Desayuno", dish: "A", detail: "A" },
      { slot: "Media mañana", dish: "B", detail: "B" },
      { slot: "Almuerzo", dish: "C", detail: "C" },
      { slot: "Merienda", dish: "D", detail: "D" },
      { slot: "Cena", dish: "E", detail: "E" },
    ],
    tips: ["a", "b", "c"],
    followUpQuestions: ["x", "y", "z"],
  },
  {
    name: "Lucia",
    goalType: "ganar_energia",
    mainGoal: "evitar llegar con ansiedad a la cena",
    restrictions: "sin lactosa",
    lifestyle: "oficina",
    mealsPerDay: "4",
    cookingTime: "bajo",
    budget: "medio",
    preferredFoods: "huevos",
  },
);

assert.equal(normalized.meals.length, 4);

console.log("coach.test.js: ok");
