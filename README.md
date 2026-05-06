# Nutri Coach IA

App móvil en Expo para la actividad de metodologías ágiles. La temática es coaching de rutina alimenticia: el usuario completa su contexto, la app consulta Gemini y devuelve un plan base, consejos prácticos y seguimiento semanal.

## Qué incluye

- Pantalla móvil con onboarding visual.
- Formulario nutricional con objetivo, restricciones, estilo de vida, presupuesto y alimentos preferidos.
- Plan personalizado con Gemini.
- Respaldo local si la API falla para no cortar el flujo del MVP.
- Historial persistido en el dispositivo con `AsyncStorage`.

## Ejecutar

```bash
npm test
npm start
```

Después abrí el proyecto con Expo Go o simulador desde el QR/menú de Expo.

## Configuración

La key se lee desde `.env` usando `EXPO_PUBLIC_GEMINI_API_KEY`.
