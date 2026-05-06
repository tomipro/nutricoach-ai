# User Stories - Nutri Coach IA

## 1. Onboarding y carga de contexto

- **Título:** Como usuario, quiero ingresar mi contexto alimenticio para recibir una propuesta alineada con mi rutina.
- **Descripción:** La app debe permitir cargar nombre, objetivo alimenticio, meta principal, restricciones o preferencias, ritmo de vida, cantidad de comidas, tiempo para cocinar, presupuesto y alimentos preferidos.
- **Acceptance Criteria:**
  - El usuario puede completar el formulario desde una pantalla móvil clara y ordenada.
  - Los campos mínimos obligatorios son nombre, meta principal y restricciones/preferencias.
  - El usuario puede elegir opciones rápidas para objetivo, ritmo de vida, comidas por día, tiempo para cocinar y presupuesto.
  - El formulario puede limpiarse para volver a empezar.
- **Effort:** 5 puntos

## 2. Generación de plan alimenticio con IA

- **Título:** Como usuario, quiero recibir un plan concreto de comidas para saber qué comer durante el día.
- **Descripción:** A partir de los datos cargados, la app debe consultar Gemini y devolver un plan corto y útil, con platos concretos por momento del día, resumen rápido y tips accionables.
- **Acceptance Criteria:**
  - La respuesta incluye un título claro del plan.
  - La respuesta muestra 3 bullets de resumen.
  - La respuesta muestra un plan de comidas completo según la cantidad elegida por el usuario.
  - Cada comida incluye momento del día, nombre del plato y breve detalle.
  - La respuesta incluye 3 tips prácticos.
- **Effort:** 8 puntos

## 3. Ajuste semanal por feedback

- **Título:** Como usuario, quiero informar cómo me fue con la rutina para que la app me ajuste el plan.
- **Descripción:** La app debe tener una sección de check-in donde el usuario indique cumplimiento, hambre, energía y una nota opcional, para generar una versión mejorada del plan.
- **Acceptance Criteria:**
  - El usuario puede marcar cómo viene en cumplimiento, hambre y energía.
  - El usuario puede dejar un comentario libre sobre la parte que más le costó.
  - La app puede generar un plan ajustado a partir de ese feedback.
  - El plan ajustado mantiene el formato corto, con bullets y comidas concretas.
  - La cantidad de comidas del plan ajustado respeta la configuración original del usuario.
- **Effort:** 8 puntos

## 4. Historial y continuidad

- **Título:** Como usuario, quiero guardar mis planes para revisar la evolución de mi rutina.
- **Descripción:** La app debe persistir localmente los planes generados y ajustados, para que el usuario pueda ver el historial de sesiones sin perder continuidad.
- **Acceptance Criteria:**
  - Cada plan generado se guarda automáticamente en el dispositivo.
  - El historial muestra planes recientes con título, tono y un resumen corto.
  - El historial sigue disponible al volver a abrir la app.
  - El historial conserva tanto planes iniciales como ajustados.
- **Effort:** 3 puntos

## 5. Demo móvil y cierre del MVP

- **Título:** Como equipo, queremos una app móvil presentable para demostrar el MVP en clase.
- **Descripción:** El producto debe verse prolijo en Expo, tener una interfaz consistente y contar con materiales breves de cierre para explicar qué salió bien, qué salió mal y cómo se dividió el trabajo.
- **Acceptance Criteria:**
  - La app arranca correctamente en Expo.
  - La interfaz móvil es clara, usable y coherente visualmente.
  - Existe un resumen de highs y lows del trabajo.
  - Existe documentación breve de sprint y user stories para presentar el alcance realizado.
- **Effort:** 5 puntos
