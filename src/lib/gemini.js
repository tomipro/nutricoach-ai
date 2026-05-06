import { buildFallbackPlan } from "./coach.js";

function clean(value, fallback = "") {
  return String(value || "").trim() || fallback;
}

function normalizeList(items, fallback) {
  if (!Array.isArray(items)) {
    return fallback;
  }

  const normalized = items.map((item) => clean(item)).filter(Boolean);
  return normalized.length ? normalized.slice(0, 6) : fallback;
}

function normalizeMeals(items, fallback) {
  if (!Array.isArray(items)) {
    return fallback;
  }

  const normalized = items
    .map((item) => ({
      slot: clean(item?.slot),
      dish: clean(item?.dish),
      detail: clean(item?.detail),
    }))
    .filter((item) => item.slot && item.dish && item.detail)
    .slice(0, fallback.length);

  if (!normalized.length) {
    return fallback;
  }

  if (normalized.length < fallback.length) {
    return [...normalized, ...fallback.slice(normalized.length)];
  }

  return normalized;
}

export function buildNutritionPrompt(input) {
  return [
    "Sos un coach de rutina alimenticia.",
    "Respondé en español rioplatense.",
    "No aclares que sos una IA. No uses markdown. No des consejos médicos ni afirmaciones clínicas.",
    "Tu salida debe ser corta, concreta y lista para mostrarse en bullets.",
    "Devolvé SOLO un JSON válido con estas claves exactas:",
    "headline, tone, summaryBullets, meals, tips, followUpQuestions.",
    "Reglas:",
    "- headline: una frase breve.",
    "- tone: 2 a 4 palabras.",
    "- summaryBullets: array de exactamente 3 bullets cortos.",
    "- meals: array de exactamente la cantidad de comidas indicada por el usuario.",
    "- cada item de meals debe tener: slot, dish, detail.",
    "- slot: nombre corto del momento del día.",
    "- dish: nombre corto del plato.",
    "- detail: una sola oración concreta.",
    "- tips: array de exactamente 3 bullets cortos y accionables.",
    "- followUpQuestions: array de exactamente 3 preguntas cortas para el check-in semanal.",
    "- Priorizá platos concretos, no explicaciones largas.",
    "",
    "Caso del usuario:",
    `Nombre: ${input.name}`,
    `Objetivo alimenticio: ${input.goalType}`,
    `Meta principal: ${input.mainGoal}`,
    `Restricciones o preferencias: ${input.restrictions}`,
    `Ritmo de vida: ${input.lifestyle}`,
    `Comidas por día: ${input.mealsPerDay}`,
    `Tiempo para cocinar: ${input.cookingTime}`,
    `Presupuesto: ${input.budget}`,
    `Alimentos preferidos: ${input.preferredFoods || "No especificados"}`,
  ].join("\n");
}

export function buildFeedbackPrompt(input, currentPlan, feedback) {
  return [
    "Sos un coach de rutina alimenticia ajustando un plan existente.",
    "Respondé en español rioplatense.",
    "No aclares que sos una IA. No uses markdown. No des consejos médicos ni afirmaciones clínicas.",
    "Devolvé SOLO un JSON válido con estas claves exactas:",
    "headline, tone, summaryBullets, meals, tips, followUpQuestions.",
    "Reglas:",
    "- mantené el formato corto, concreto y listo para mostrarse en bullets.",
    "- meals debe seguir teniendo la misma cantidad de comidas por día del plan original.",
    "- ajustá el plan según el feedback, no repitas exactamente lo mismo.",
    "",
    "Contexto del usuario:",
    `Nombre: ${input.name}`,
    `Objetivo: ${input.goalType}`,
    `Meta principal: ${input.mainGoal}`,
    `Restricciones: ${input.restrictions}`,
    "",
    "Plan actual:",
    JSON.stringify(currentPlan),
    "",
    "Feedback semanal:",
    `Cumplimiento: ${feedback.adherence}`,
    `Hambre: ${feedback.hunger}`,
    `Energía: ${feedback.energy}`,
    `Comentario libre: ${feedback.note || "Sin comentario extra"}`,
  ].join("\n");
}

export function normalizeAiPlan(rawPlan, input) {
  const fallback = buildFallbackPlan(input);

  return {
    name: input.name,
    coachingType: input.goalType,
    headline: clean(rawPlan?.headline, fallback.headline),
    tone: clean(rawPlan?.tone, fallback.tone),
    summaryBullets: normalizeList(rawPlan?.summaryBullets, fallback.summaryBullets).slice(0, 3),
    meals: normalizeMeals(rawPlan?.meals, fallback.meals),
    tips: normalizeList(rawPlan?.tips, fallback.tips).slice(0, 3),
    followUpQuestions: normalizeList(
      rawPlan?.followUpQuestions,
      fallback.followUpQuestions,
    ).slice(0, 3),
    createdAt: new Date().toISOString(),
  };
}
