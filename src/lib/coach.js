const goalProfiles = {
  bajar_grasa: {
    headline: "Plan simple para comer mejor y bajar grasa",
    emphasis: "sostener saciedad y orden",
    mealStyle: "platos con proteína magra, vegetales y porciones medidas de carbohidratos",
    tips: [
      "Priorizá proteína y verduras en almuerzo y cena.",
      "Definí con anticipación la comida donde más improvisás.",
      "Repetí una estructura simple antes que buscar variedad todo el tiempo.",
    ],
  },
  mantener: {
    headline: "Rutina estable para mantener hábitos",
    emphasis: "regularidad sin agotarte",
    mealStyle: "comidas base repetibles y fáciles de sostener",
    tips: [
      "Repetí desayunos y almuerzos base durante la semana.",
      "Tené un reemplazo rápido para días desordenados.",
      "Medí constancia semanal, no perfección diaria.",
    ],
  },
  ganar_energia: {
    headline: "Plan alimenticio para mejorar energía",
    emphasis: "evitar picos y bajones",
    mealStyle: "comidas con proteína, carbohidratos útiles y horarios más parejos",
    tips: [
      "Combiná proteína con carbohidratos de buena calidad.",
      "No saltees comidas si eso te dispara ansiedad más tarde.",
      "Usá colaciones simples cuando el día se te haga largo.",
    ],
  },
  ganar_masa: {
    headline: "Base alimenticia para ganar masa",
    emphasis: "más estructura y suficiente volumen",
    mealStyle: "platos con buena proteína y acompañamientos energéticos",
    tips: [
      "Meté una fuente de proteína en cada comida.",
      "Sumá acompañamientos energéticos fáciles de repetir.",
      "Dejá lista una comida post entrenamiento.",
    ],
  },
};

const lifestyleProfiles = {
  oficina: {
    tone: "Práctico y ordenado",
    idea: "comidas fáciles de llevar y resolver",
  },
  estudio: {
    tone: "Simple y constante",
    idea: "opciones que no te corten el ritmo",
  },
  mixto: {
    tone: "Flexible y claro",
    idea: "estructura base con margen para ajustar",
  },
  entrenamiento: {
    tone: "Rendimiento y recuperación",
    idea: "comidas alineadas con tus horarios de entreno",
  },
};

const slotMap = {
  3: ["Desayuno", "Almuerzo", "Cena"],
  4: ["Desayuno", "Almuerzo", "Merienda", "Cena"],
  5: ["Desayuno", "Media mañana", "Almuerzo", "Merienda", "Cena"],
};

function clean(value, fallback = "") {
  return String(value || "").trim() || fallback;
}

function summarizeFoods(input) {
  return clean(input.preferredFoods, "huevos, pollo, arroz, avena y frutas");
}

function buildSlots(mealsPerDay) {
  return slotMap[Number(mealsPerDay)] || slotMap[4];
}

function buildMealSuggestions(input) {
  const foods = summarizeFoods(input);
  const slots = buildSlots(input.mealsPerDay);
  const quickMeals = {
    Desayuno: {
      dish: "Avena con fruta y proteína",
      detail: `Avena con banana o fruta + yogur o huevos, usando alimentos como ${foods}.`,
    },
    "Media mañana": {
      dish: "Colación simple",
      detail: "Fruta + puñado chico de frutos secos o 2 huevos duros.",
    },
    Almuerzo: {
      dish: "Plato base completo",
      detail: `Pollo o carne magra con arroz/papas y vegetales, pensado para tiempo ${input.cookingTime}.`,
    },
    Merienda: {
      dish: "Merienda anti ansiedad",
      detail: "Tostadas con queso untable o huevos, o yogur con avena/fruta.",
    },
    Cena: {
      dish: "Cena liviana pero saciante",
      detail: "Proteína + vegetales + una porción moderada de carbohidratos para cerrar el día sin llegar destruido.",
    },
  };

  return slots.map((slot) => ({
    slot,
    ...(quickMeals[slot] || {
      dish: "Comida simple",
      detail: `Elegí una opción compatible con ${input.restrictions}.`,
    }),
  }));
}

function buildSummaryBullets(input, goalProfile, lifestyleProfile) {
  return [
    `Objetivo: ${input.mainGoal}.`,
    `Enfoque: ${goalProfile.emphasis} con ${lifestyleProfile.idea}.`,
    `Restricciones/preferencias: ${input.restrictions}.`,
  ];
}

function buildFollowUpQuestions() {
  return [
    "¿Qué comida pude sostener mejor esta semana?",
    "¿En qué momento volví a improvisar?",
    "¿Dónde tuve más hambre o menos energía?",
  ];
}

function adjustTipsWithFeedback(baseTips, feedback) {
  const tips = [...baseTips];

  if (feedback.hunger === "alta") {
    tips[0] = "Subí volumen con proteína, fruta o verduras para no llegar con hambre extrema.";
  }

  if (feedback.energy === "baja") {
    tips[1] = "No te quedes corto en desayuno o almuerzo si después te caés de energía.";
  }

  if (feedback.adherence === "flojo") {
    tips[2] = "Recortá complejidad: menos recetas, más platos repetibles.";
  }

  return tips;
}

export function normalizeSessionInput(rawInput) {
  return {
    name: clean(rawInput.name, "Tu sesión"),
    goalType: clean(rawInput.goalType, "mantener"),
    mainGoal: clean(rawInput.mainGoal, "ordenar una rutina alimenticia sostenible"),
    restrictions: clean(rawInput.restrictions, "sin restricciones especiales"),
    lifestyle: clean(rawInput.lifestyle, "mixto"),
    mealsPerDay: clean(rawInput.mealsPerDay, "4"),
    cookingTime: clean(rawInput.cookingTime, "medio"),
    budget: clean(rawInput.budget, "medio"),
    preferredFoods: clean(rawInput.preferredFoods),
  };
}

export function buildFallbackPlan(rawInput) {
  const input = normalizeSessionInput(rawInput);
  const goalProfile = goalProfiles[input.goalType] || goalProfiles.mantener;
  const lifestyleProfile = lifestyleProfiles[input.lifestyle] || lifestyleProfiles.mixto;

  return {
    name: input.name,
    coachingType: input.goalType,
    headline: goalProfile.headline,
    tone: lifestyleProfile.tone,
    summaryBullets: buildSummaryBullets(input, goalProfile, lifestyleProfile),
    meals: buildMealSuggestions(input),
    tips: goalProfile.tips,
    followUpQuestions: buildFollowUpQuestions(),
    createdAt: new Date().toISOString(),
  };
}

export function buildAdjustedFallbackPlan(rawInput, currentPlan, feedback) {
  const basePlan = buildFallbackPlan(rawInput);
  const plan = currentPlan || basePlan;

  const summaryBullets = [
    `Cumplimiento: ${feedback.adherence}.`,
    `Hambre: ${feedback.hunger}. Energía: ${feedback.energy}.`,
    feedback.note
      ? `Ajuste a mirar: ${feedback.note}.`
      : "Ajuste a mirar: simplificar donde más te costó sostenerlo.",
  ];

  const meals = plan.meals.map((meal, index) => {
    if (feedback.hunger === "alta" && (meal.slot === "Merienda" || meal.slot === "Media mañana")) {
      return {
        ...meal,
        detail: `${meal.detail} Sumale una colación más consistente para no llegar vacío a la siguiente comida.`,
      };
    }

    if (feedback.adherence === "flojo" && index < 2) {
      return {
        ...meal,
        detail: `${meal.detail} Elegí una versión todavía más simple y repetible.`,
      };
    }

    return meal;
  });

  return {
    ...plan,
    headline: "Plan ajustado según tu semana",
    summaryBullets,
    meals,
    tips: adjustTipsWithFeedback(basePlan.tips, feedback),
    followUpQuestions: [
      "¿Este ajuste te resultó más fácil de sostener?",
      "¿Seguís llegando con hambre fuerte a algún horario?",
      "¿Qué comida conviene dejar más resuelta de antemano?",
    ],
    createdAt: new Date().toISOString(),
  };
}
