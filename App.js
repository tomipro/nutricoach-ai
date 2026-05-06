import { StatusBar } from "expo-status-bar";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

import {
  buildAdjustedFallbackPlan,
  buildFallbackPlan,
  normalizeSessionInput,
} from "./src/lib/coach.js";
import {
  buildFeedbackPrompt,
  buildNutritionPrompt,
  normalizeAiPlan,
} from "./src/lib/gemini.js";

const STORAGE_KEY = "nutri-coach-history";
const GEMINI_MODEL = "gemini-2.5-flash-lite";

const GOAL_OPTIONS = [
  { label: "Bajar grasa", value: "bajar_grasa" },
  { label: "Mantener hábitos", value: "mantener" },
  { label: "Ganar energía", value: "ganar_energia" },
  { label: "Ganar masa", value: "ganar_masa" },
];

const LIFESTYLE_OPTIONS = [
  { label: "Oficina", value: "oficina" },
  { label: "Estudio", value: "estudio" },
  { label: "Mixto", value: "mixto" },
  { label: "Entreno", value: "entrenamiento" },
];

const MEAL_OPTIONS = [
  { label: "3", value: "3" },
  { label: "4", value: "4" },
  { label: "5", value: "5" },
];

const COOKING_OPTIONS = [
  { label: "Bajo", value: "bajo" },
  { label: "Medio", value: "medio" },
  { label: "Alto", value: "alto" },
];

const BUDGET_OPTIONS = [
  { label: "Económico", value: "economico" },
  { label: "Medio", value: "medio" },
  { label: "Amplio", value: "amplio" },
];

const initialForm = {
  name: "",
  goalType: "ganar_energia",
  mainGoal: "",
  restrictions: "",
  lifestyle: "oficina",
  mealsPerDay: "4",
  cookingTime: "bajo",
  budget: "medio",
  preferredFoods: "",
};

const initialFeedback = {
  adherence: "bien",
  hunger: "normal",
  energy: "bien",
  note: "",
};

const ADHERENCE_OPTIONS = [
  { label: "Muy bien", value: "muy_bien" },
  { label: "Bien", value: "bien" },
  { label: "Flojo", value: "flojo" },
];

const HUNGER_OPTIONS = [
  { label: "Baja", value: "baja" },
  { label: "Normal", value: "normal" },
  { label: "Alta", value: "alta" },
];

const ENERGY_OPTIONS = [
  { label: "Baja", value: "baja" },
  { label: "Normal", value: "normal" },
  { label: "Bien", value: "bien" },
];

function FieldCard({ label, children, helper }) {
  return (
    <View style={styles.fieldCard}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
      {helper ? <Text style={styles.fieldHelper}>{helper}</Text> : null}
    </View>
  );
}

function OptionChips({ options, value, onChange }) {
  return (
    <View style={styles.chipsWrap}>
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={[styles.chip, selected && styles.chipSelected]}
          >
            <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function SectionTitle({ eyebrow, title, description }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.eyebrow}>{eyebrow}</Text>
      <Text style={styles.sectionTitle}>{title}</Text>
      <Text style={styles.sectionDescription}>{description}</Text>
    </View>
  );
}

function ResultCard({ plan, provider }) {
  if (!plan) {
    return null;
  }

  const providerLabel =
    provider === "gemini"
      ? "Gemini activo"
      : provider === "fallback"
        ? "Modo respaldo"
        : "Plan disponible";

  return (
    <View style={styles.resultCard}>
      <View style={styles.resultHeader}>
        <View style={styles.resultHeadlineWrap}>
          <Text style={styles.resultEyebrow}>Plan sugerido</Text>
          <Text style={styles.resultTitle}>{plan.headline}</Text>
        </View>
        <View style={styles.providerBadge}>
          <Text style={styles.providerBadgeText}>{providerLabel}</Text>
        </View>
      </View>

      <View style={styles.resultBlock}>
        <Text style={styles.blockTitle}>Resumen rápido</Text>
        {plan.summaryBullets.map((item, index) => (
          <View key={`${plan.createdAt}-summary-${index}`} style={styles.tipRow}>
            <Text style={styles.tipDot}>•</Text>
            <Text style={styles.listText}>{item}</Text>
          </View>
        ))}
      </View>

      <View style={styles.resultBlock}>
        <Text style={styles.blockTitle}>Platos del día</Text>
        {plan.meals.map((meal, index) => (
          <View key={`${plan.createdAt}-meal-${index}`} style={styles.mealCard}>
            <View style={styles.mealHeader}>
              <Text style={styles.mealSlot}>{meal.slot}</Text>
              <Text style={styles.mealDish}>{meal.dish}</Text>
            </View>
            <Text style={styles.listText}>{meal.detail}</Text>
          </View>
        ))}
      </View>

      <View style={styles.resultBlock}>
        <Text style={styles.blockTitle}>Tips</Text>
        {plan.tips.map((tip, index) => (
          <View key={`${plan.createdAt}-tip-${index}`} style={styles.tipRow}>
            <Text style={styles.tipDot}>•</Text>
            <Text style={styles.listText}>{tip}</Text>
          </View>
        ))}
      </View>

      <View style={styles.resultBlock}>
        <Text style={styles.blockTitle}>Próximo check-in</Text>
        {plan.followUpQuestions.map((item, index) => (
          <View key={`${plan.createdAt}-follow-${index}`} style={styles.tipRow}>
            <Text style={styles.tipDot}>•</Text>
            <Text style={styles.listText}>{item}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

function HistoryCard({ item }) {
  return (
    <View style={styles.historyCard}>
      <View style={styles.historyHeader}>
        <Text style={styles.historyTitle}>{item.headline}</Text>
        <Text style={styles.historyTone}>{item.tone}</Text>
      </View>
      <Text style={styles.historyMeta}>{item.name || "Sesión"} · {new Date(item.createdAt).toLocaleString("es-AR")}</Text>
      <Text style={styles.historySummary}>{item.summaryBullets?.[0] || "Plan guardado"}</Text>
    </View>
  );
}

export default function App() {
  const [form, setForm] = useState(initialForm);
  const [history, setHistory] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(initialFeedback);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) {
          return;
        }

        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setHistory(parsed);
        }
      })
      .catch(() => undefined);
  }, []);

  const canSubmit = useMemo(() => {
    return form.name.trim() && form.mainGoal.trim() && form.restrictions.trim();
  }, [form]);

  function patchForm(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function persistHistory(nextHistory) {
    setHistory(nextHistory);
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(nextHistory));
  }

  function patchFeedback(key, value) {
    setFeedback((current) => ({ ...current, [key]: value }));
  }

  async function requestGeminiText(promptText) {
    const apiKey = process.env.EXPO_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("Falta EXPO_PUBLIC_GEMINI_API_KEY en .env.");
    }

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: promptText }],
            },
          ],
          generationConfig: {
            temperature: 0.8,
            topP: 0.9,
            responseMimeType: "application/json",
          },
        }),
      },
    );

    if (!response.ok) {
      throw new Error(`Gemini devolvió ${response.status}.`);
    }

    const result = await response.json();
    const rawText = result?.candidates?.[0]?.content?.parts
      ?.map((part) => part.text || "")
      .join("")
      .trim();

    if (!rawText) {
      throw new Error("Gemini no devolvió contenido utilizable.");
    }

    return rawText;
  }

  async function handleSubmit() {
    if (!canSubmit || loading) {
      return;
    }

    const normalizedInput = normalizeSessionInput(form);
    setLoading(true);

    try {
      const rawText = await requestGeminiText(buildNutritionPrompt(normalizedInput));
      const aiPlan = normalizeAiPlan(JSON.parse(rawText), normalizedInput);
      const nextHistory = [aiPlan, ...history].slice(0, 6);
      setCurrentPlan(aiPlan);
      setProvider("gemini");
      await persistHistory(nextHistory);
    } catch (error) {
      const fallbackPlan = buildFallbackPlan(normalizedInput);
      const nextHistory = [fallbackPlan, ...history].slice(0, 6);
      setCurrentPlan(fallbackPlan);
      setProvider("fallback");
      await persistHistory(nextHistory);
      Alert.alert(
        "Se activó el modo respaldo",
        `${error.message} La app generó un plan local para que el flujo no se corte.`,
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleAdjustPlan() {
    if (!currentPlan || loading) {
      return;
    }

    const normalizedInput = normalizeSessionInput(form);
    setLoading(true);

    try {
      const rawText = await requestGeminiText(
        buildFeedbackPrompt(normalizedInput, currentPlan, feedback),
      );
      const nextPlan = normalizeAiPlan(JSON.parse(rawText), normalizedInput);
      const nextHistory = [nextPlan, ...history].slice(0, 6);
      setCurrentPlan(nextPlan);
      setProvider("gemini");
      await persistHistory(nextHistory);
    } catch (error) {
      const fallbackPlan = buildAdjustedFallbackPlan(normalizedInput, currentPlan, feedback);
      const nextHistory = [fallbackPlan, ...history].slice(0, 6);
      setCurrentPlan(fallbackPlan);
      setProvider("fallback");
      await persistHistory(nextHistory);
      Alert.alert(
        "Se activó el modo respaldo",
        `${error.message} La app ajustó el plan con reglas locales para no cortar el flujo.`,
      );
    } finally {
      setLoading(false);
    }
  }

  function clearForm() {
    setForm(initialForm);
  }

  return (
    <LinearGradient colors={["#fff6ea", "#f4f0ff", "#eef7f2"]} style={styles.screen}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.screen}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.heroCard}>
            <Text style={styles.heroEyebrow}>Expo · Mobile MVP · IA real</Text>
            <Text style={styles.heroTitle}>Nutri Coach IA</Text>
            <Text style={styles.heroDescription}>
              Ingresás tu objetivo, restricciones y rutina. La app devuelve un
              plan alimenticio simple, consejos accionables y seguimiento
              semanal para sostenerlo.
            </Text>
            <View style={styles.heroPills}>
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>Rutina alimenticia</Text>
              </View>
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>Historial local</Text>
              </View>
              <View style={styles.heroPill}>
                <Text style={styles.heroPillText}>Gemini integrado</Text>
              </View>
            </View>
          </View>

          <View style={styles.card}>
            <SectionTitle
              eyebrow="Paso 1"
              title="Definí tu contexto"
              description="Armá un plan concreto de comidas, no solo recomendaciones generales."
            />

            <FieldCard label="Nombre">
              <TextInput
                placeholder="Ej. Sofía"
                placeholderTextColor="#8e8497"
                style={styles.input}
                value={form.name}
                onChangeText={(value) => patchForm("name", value)}
              />
            </FieldCard>

            <FieldCard label="Objetivo alimenticio">
              <OptionChips
                options={GOAL_OPTIONS}
                value={form.goalType}
                onChange={(value) => patchForm("goalType", value)}
              />
            </FieldCard>

            <FieldCard
              label="Meta principal"
              helper="Qué querés resolver con esta rutina."
            >
              <TextInput
                placeholder="Ej. dejar de llegar con hambre extrema a la noche"
                placeholderTextColor="#8e8497"
                style={[styles.input, styles.multilineInput]}
                multiline
                textAlignVertical="top"
                value={form.mainGoal}
                onChangeText={(value) => patchForm("mainGoal", value)}
              />
            </FieldCard>

            <FieldCard
              label="Restricciones o preferencias"
              helper="Podés incluir intolerancias, alimentos que evitás o enfoque nutricional."
            >
              <TextInput
                placeholder="Ej. sin lactosa, más proteína, pocas frituras"
                placeholderTextColor="#8e8497"
                style={[styles.input, styles.multilineInput]}
                multiline
                textAlignVertical="top"
                value={form.restrictions}
                onChangeText={(value) => patchForm("restrictions", value)}
              />
            </FieldCard>

            <FieldCard label="Ritmo de vida">
              <OptionChips
                options={LIFESTYLE_OPTIONS}
                value={form.lifestyle}
                onChange={(value) => patchForm("lifestyle", value)}
              />
            </FieldCard>

            <View style={styles.dualRow}>
              <FieldCard label="Comidas por día">
                <OptionChips
                  options={MEAL_OPTIONS}
                  value={form.mealsPerDay}
                  onChange={(value) => patchForm("mealsPerDay", value)}
                />
              </FieldCard>
              <FieldCard label="Tiempo para cocinar">
                <OptionChips
                  options={COOKING_OPTIONS}
                  value={form.cookingTime}
                  onChange={(value) => patchForm("cookingTime", value)}
                />
              </FieldCard>
            </View>

            <FieldCard label="Presupuesto">
              <OptionChips
                options={BUDGET_OPTIONS}
                value={form.budget}
                onChange={(value) => patchForm("budget", value)}
              />
            </FieldCard>

            <FieldCard
              label="Alimentos que querés incluir"
              helper="Opcional. Ayuda a que la propuesta sea más concreta."
            >
              <TextInput
                placeholder="Ej. pollo, huevos, avena, banana, arroz"
                placeholderTextColor="#8e8497"
                style={styles.input}
                value={form.preferredFoods}
                onChangeText={(value) => patchForm("preferredFoods", value)}
              />
            </FieldCard>

            <View style={styles.actionsRow}>
              <Pressable
                onPress={handleSubmit}
                disabled={!canSubmit || loading}
                style={[
                  styles.primaryButton,
                  (!canSubmit || loading) && styles.primaryButtonDisabled,
                ]}
              >
                {loading ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.primaryButtonText}>Generar plan</Text>
                )}
              </Pressable>
              <Pressable onPress={clearForm} style={styles.secondaryButton}>
                <Text style={styles.secondaryButtonText}>Limpiar</Text>
              </Pressable>
            </View>

            <Text style={styles.helperNote}>
              Esta versión evita promesas médicas y se enfoca en organización
              alimenticia práctica.
            </Text>
          </View>

          <View style={styles.card}>
            <SectionTitle
              eyebrow="Paso 2"
              title="Plan y consejos"
              description="La IA devuelve platos concretos, bullets cortos y un check-in para la próxima semana."
            />
            {currentPlan ? (
              <ResultCard plan={currentPlan} provider={provider} />
            ) : (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>Todavía no generaste un plan</Text>
                <Text style={styles.emptyText}>
                  Completá el formulario y la app te va a devolver una rutina
                  alimenticia personalizada para móvil.
                </Text>
              </View>
            )}
          </View>

          <View style={styles.card}>
            <SectionTitle
              eyebrow="Paso 3"
              title="Feedback para ajustar"
              description="Marcá cómo te fue y la app te propone una versión mejorada del plan."
            />

            <FieldCard label="¿Cómo venís cumpliendo?">
              <OptionChips
                options={ADHERENCE_OPTIONS}
                value={feedback.adherence}
                onChange={(value) => patchFeedback("adherence", value)}
              />
            </FieldCard>

            <FieldCard label="¿Cómo estuvo el hambre?">
              <OptionChips
                options={HUNGER_OPTIONS}
                value={feedback.hunger}
                onChange={(value) => patchFeedback("hunger", value)}
              />
            </FieldCard>

            <FieldCard label="¿Cómo estuvo la energía?">
              <OptionChips
                options={ENERGY_OPTIONS}
                value={feedback.energy}
                onChange={(value) => patchFeedback("energy", value)}
              />
            </FieldCard>

            <FieldCard
              label="Qué te costó"
              helper="Opcional. Ej: la merienda, cocinar a la noche, llevar vianda."
            >
              <TextInput
                placeholder="Contá el problema más claro que tuviste"
                placeholderTextColor="#8e8497"
                style={[styles.input, styles.multilineInputSmall]}
                multiline
                textAlignVertical="top"
                value={feedback.note}
                onChangeText={(value) => patchFeedback("note", value)}
              />
            </FieldCard>

            <Pressable
              onPress={handleAdjustPlan}
              disabled={!currentPlan || loading}
              style={[
                styles.primaryButton,
                (!currentPlan || loading) && styles.primaryButtonDisabled,
              ]}
            >
              {loading ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text style={styles.primaryButtonText}>Ajustar plan</Text>
              )}
            </Pressable>
          </View>

          <View style={styles.card}>
            <SectionTitle
              eyebrow="Paso 4"
              title="Historial"
              description="Se guarda localmente para mostrar seguimiento e iteración, como pide el espíritu del MVP."
            />
            {history.length ? (
              history.map((item) => <HistoryCard key={item.createdAt} item={item} />)
            ) : (
              <Text style={styles.emptyText}>
                Aún no hay historial guardado en este dispositivo.
              </Text>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    padding: 18,
    paddingTop: 24,
    paddingBottom: 40,
    gap: 18,
  },
  heroCard: {
    borderRadius: 28,
    padding: 22,
    backgroundColor: "rgba(255,255,255,0.78)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.9)",
    shadowColor: "#5e4c85",
    shadowOpacity: 0.16,
    shadowRadius: 26,
    shadowOffset: { width: 0, height: 18 },
    elevation: 10,
  },
  heroEyebrow: {
    color: "#1c7c54",
    fontSize: 12,
    letterSpacing: 1.3,
    textTransform: "uppercase",
    fontWeight: "800",
    marginBottom: 10,
  },
  heroTitle: {
    color: "#211b2b",
    fontSize: 36,
    lineHeight: 38,
    fontWeight: "900",
    marginBottom: 10,
  },
  heroDescription: {
    color: "#584f65",
    fontSize: 15,
    lineHeight: 24,
  },
  heroPills: {
    marginTop: 18,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  heroPill: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: "#f4ecff",
  },
  heroPillText: {
    color: "#5b2fa0",
    fontWeight: "700",
    fontSize: 12,
  },
  card: {
    borderRadius: 24,
    padding: 18,
    backgroundColor: "rgba(255,255,255,0.82)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.9)",
    shadowColor: "#2d223d",
    shadowOpacity: 0.1,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 16 },
    elevation: 8,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  eyebrow: {
    color: "#1c7c54",
    fontSize: 12,
    letterSpacing: 1.2,
    textTransform: "uppercase",
    fontWeight: "800",
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 24,
    lineHeight: 28,
    fontWeight: "800",
    color: "#211b2b",
    marginBottom: 8,
  },
  sectionDescription: {
    fontSize: 14,
    lineHeight: 22,
    color: "#655a73",
  },
  fieldCard: {
    marginBottom: 14,
  },
  fieldLabel: {
    color: "#2a2135",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 10,
  },
  fieldHelper: {
    color: "#867a95",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  input: {
    backgroundColor: "#fffaf7",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#eadff5",
    paddingHorizontal: 16,
    paddingVertical: 14,
    color: "#251d31",
    fontSize: 15,
  },
  multilineInput: {
    minHeight: 92,
  },
  multilineInputSmall: {
    minHeight: 78,
  },
  chipsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    backgroundColor: "#f8f3ff",
    borderWidth: 1,
    borderColor: "#eadff5",
  },
  chipSelected: {
    backgroundColor: "#5b2fa0",
    borderColor: "#5b2fa0",
  },
  chipText: {
    color: "#5c506a",
    fontSize: 13,
    fontWeight: "700",
  },
  chipTextSelected: {
    color: "#ffffff",
  },
  dualRow: {
    gap: 2,
  },
  actionsRow: {
    marginTop: 8,
    flexDirection: "row",
    gap: 12,
  },
  primaryButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 18,
    backgroundColor: "#ff6d3f",
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonDisabled: {
    backgroundColor: "#f2b39c",
  },
  primaryButtonText: {
    color: "#ffffff",
    fontWeight: "800",
    fontSize: 15,
  },
  secondaryButton: {
    minWidth: 96,
    borderRadius: 18,
    backgroundColor: "#efe8f7",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
  },
  secondaryButtonText: {
    color: "#4f4260",
    fontWeight: "700",
    fontSize: 14,
  },
  helperNote: {
    marginTop: 12,
    color: "#7e728c",
    fontSize: 12,
    lineHeight: 18,
  },
  emptyState: {
    borderRadius: 20,
    padding: 18,
    backgroundColor: "#f8f4ff",
    borderWidth: 1,
    borderColor: "#eee3fb",
  },
  emptyTitle: {
    color: "#2a2135",
    fontSize: 16,
    fontWeight: "800",
    marginBottom: 8,
  },
  emptyText: {
    color: "#6d627a",
    fontSize: 14,
    lineHeight: 22,
  },
  resultCard: {
    borderRadius: 22,
    padding: 18,
    backgroundColor: "#fffdf8",
    borderWidth: 1,
    borderColor: "#f0e7dc",
    gap: 16,
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    alignItems: "flex-start",
  },
  resultHeadlineWrap: {
    flex: 1,
  },
  resultEyebrow: {
    color: "#1c7c54",
    fontSize: 11,
    fontWeight: "800",
    textTransform: "uppercase",
    marginBottom: 6,
  },
  resultTitle: {
    color: "#211b2b",
    fontSize: 22,
    lineHeight: 26,
    fontWeight: "800",
  },
  providerBadge: {
    borderRadius: 999,
    backgroundColor: "#efe6fb",
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  providerBadgeText: {
    color: "#643ab3",
    fontWeight: "700",
    fontSize: 12,
  },
  resultBlock: {
    gap: 12,
  },
  mealCard: {
    borderRadius: 18,
    padding: 14,
    backgroundColor: "#fff3ea",
    borderWidth: 1,
    borderColor: "#f5d8c7",
    gap: 6,
  },
  mealHeader: {
    gap: 4,
  },
  mealSlot: {
    color: "#c9582d",
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  mealDish: {
    color: "#251d31",
    fontSize: 16,
    fontWeight: "800",
  },
  blockTitle: {
    color: "#241d2f",
    fontSize: 16,
    fontWeight: "800",
  },
  listRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  listIndex: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#ffeadf",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },
  listIndexText: {
    color: "#d95a29",
    fontWeight: "800",
  },
  listText: {
    flex: 1,
    color: "#5e536a",
    fontSize: 14,
    lineHeight: 22,
  },
  tipRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },
  tipDot: {
    color: "#5b2fa0",
    fontSize: 20,
    lineHeight: 20,
    marginTop: 1,
  },
  historyCard: {
    borderRadius: 20,
    padding: 16,
    backgroundColor: "#f8f6fb",
    borderWidth: 1,
    borderColor: "#ede7f3",
    marginBottom: 12,
  },
  historyHeader: {
    gap: 8,
    marginBottom: 8,
  },
  historyTitle: {
    color: "#241d2f",
    fontSize: 16,
    fontWeight: "800",
  },
  historyTone: {
    alignSelf: "flex-start",
    color: "#1c7c54",
    fontSize: 12,
    fontWeight: "700",
    backgroundColor: "#eaf7f0",
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  historyMeta: {
    color: "#8a7f97",
    fontSize: 12,
    marginBottom: 8,
  },
  historySummary: {
    color: "#61566f",
    fontSize: 14,
    lineHeight: 21,
  },
});
