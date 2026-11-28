# Uso de inteligencia artificial

Este archivo declara qué herramientas de IA usó el equipo de Brain durante el Hackathon EduTech 2026 y para qué. En todos los casos, las decisiones de producto, la revisión y las pruebas las hizo el equipo.

## 1. IA dentro de la solución (lo que usa Ecos)

| Uso | Herramienta | Dónde |
|---|---|---|
| Tutor que guía al estudiante sin darle la respuesta | OpenAI GPT-5.5 | Workflow 2 de n8n (`n8n/02-webhook-agente-tutor.json`) |
| Pistas paso a paso, gráficas y ejemplos con otros datos | OpenAI GPT-5.5 | Workflow 2 |
| Resumen de cierre para el estudiante | OpenAI GPT-5.5 | Workflow 2 |
| Fila del informe del docente (destreza, estado, fortaleza, área de mejora, recomendación) y decisión de alerta | OpenAI GPT-5.5 | Workflow 2 |
| Búsqueda del material del texto (RAG) | OpenAI `text-embedding-3-small` + Supabase (pgvector) | Workflows 1 y 2 |

Criterios con los que usamos la IA en la solución:

- **No reemplaza al docente:** Ecos sugiere y el docente decide. Toda alerta se confirma o se descarta, y el chat completo solo se envía si el docente confirma.
- **Reglas editables y visibles:** las reglas del tutor y la planificación se leen desde documentos de Google Drive del colegio en cada mensaje. No están escondidas en el código.
- **Sin inventar:** el resumen y el informe solo pueden describir lo que el estudiante escribió. Lo probamos con casos de prueba y corregimos el resumen después de detectar que atribuía pasos que el estudiante no hizo.
- **Sin diagnósticos:** la IA no nombra condiciones ni necesidades educativas. Solo adapta el formato y describe conductas de aprendizaje.
- **Protección de datos:** solo datos sintéticos; la clave de OpenAI vive en n8n, nunca en la interfaz.

## 2. IA usada para construir el proyecto

| Qué | Herramienta | Detalle |
|---|---|---|
| Investigación de la competencia y propuesta de valor | Claude y Perplexity | Insumo para el equipo; no forma parte de la solución |
| Resumen de las encuestas de Tally y redacción del README | Claude | Revisado y editado por el equipo |
| Prompt de Lovable, anexo para n8n y mensajes de cambios | Claude | 27 y 28 de noviembre |
| Interfaz del estudiante | Lovable (IA) | Generada a partir del prompt; ajustes finales a mano en `src/lib/ecosApi.ts` |
| Recoloreado del logo de Ecos | Claude | 27 de noviembre |
| Planificación microcurricular de muestra (Unidad 2) | Gemini y Claude | Plantilla y llenado con datos sintéticos |
| Diseño del informe en Google Sheets, con 72 sesiones y 6 alertas simuladas | Claude | Datos simulados para la demo |
| Workflows de n8n (carga del material, webhook, agente tutor, informe y alertas) | Claude | Claude los creó por la API de n8n; Elisa los configuró, probó y exportó a `n8n/` |
| Reglas del tutor (documento en Drive) | Claude | Basadas en las decisiones del equipo y en las orientaciones del Ministerio de Educación sobre uso ético de la IA |
| Plantillas HTML de los correos de alerta y de reporte | Claude | Diseñadas y ajustadas por Isabel |
| Pruebas del agente (8 casos de estudiantes simulados) | Claude | Respuestas y señales revisadas por el equipo |
| Pitch | Claude | Apoyo en estructura y textos |
