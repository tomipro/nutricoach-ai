# Sprint Express

## Objetivo del MVP

Construir una app móvil en Expo de coaching alimenticio con IA que permita:

- iniciar una sesión desde una pantalla de bienvenida,
- capturar el contexto nutricional del usuario mediante un formulario móvil,
- devolver un plan alimenticio claro y accionable,
- guardar sesiones para seguimiento en el dispositivo.

## Roles Scrum

- Product Owner: prioriza que el MVP llegue funcional a demo móvil.
- Scrum Master: mantiene foco en alcance, tiempos y revisión.
- Desarrollo: implementa interfaz Expo, integración con IA y pruebas.

En una entrega individual, una misma persona puede cubrir los tres roles.

## Historias de usuario

1. Como usuario, quiero ingresar mi objetivo alimenticio para recibir un plan concreto acorde a mi rutina.
2. Como usuario, quiero indicar restricciones y preferencias para que la propuesta sea realista.
3. Como usuario, quiero guardar mi historial de planes para ajustar la siguiente semana.

## Backlog priorizado

1. Crear onboarding móvil y bienvenida.
2. Diseñar formulario nativo con parámetros clave.
3. Generar plan alimenticio personalizado con Gemini.
4. Persistir historial local con AsyncStorage.
5. Ejecutar pruebas funcionales y arranque en Expo.

## Criterios de aceptación del MVP

- La app arranca en Expo.
- El formulario valida los campos esenciales.
- La respuesta devuelve plan, consejos y seguimiento.
- El historial conserva sesiones recientes.
- La interfaz es clara, usable y coherente en móvil.

## Sprint Review

- Incremento entregado: MVP funcional móvil de coaching alimenticio.
- Riesgo mitigado: existe modo respaldo si la API de IA falla.
- Mejora siguiente iteración: autenticación y perfiles de usuario.
