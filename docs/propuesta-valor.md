# Propuesta de valor · Ecos (Hackathon EduTech 2026)

Aprobada por Isabel el 28 nov 2026, 08:32. Decisión relacionada: **D43** en [`claude/decisiones.md`](decisiones.md). Si algo de este archivo choca con `decisiones.md`, gana `decisiones.md`.

- **Concepto (D32):** Ecos escucha las dificultades del estudiante mientras aprende y se las transmite al docente como señales, sin que el docente lea los chats.
- **Competencia:** las comparaciones con otras herramientas están solo en `decisiones.md` (sección 4.1). **No se copian al README ni al repo** (Winny AI y Lernix se mencionan solo si el jurado pregunta).
- **README:** la sección 4 de este archivo es el texto para pegar en el README del repo.

---

## 1. Segmento: estudiantes (Matemática 8vo EGB en la demo)

| Su perfil | Lo que Ecos ofrece |
|---|---|
| **Trabajos:** entender un tema o una actividad, aunque haya faltado a clase; hacer deberes y proyectos; prepararse para evaluaciones; ponerse al día | Ecos con 4 modos (estudiar un tema, hacer una actividad o proyecto, repasar o reforzar, ponerme al día). Usa el texto de la materia y la planificación del colegio (PCA/PUD), así que conoce la materia y las actividades y deberes que esa planificación detalla (D21) |
| **Frustraciones:** no tener a quién preguntar fuera de clase; una IA genérica que da la respuesta y no enseña; miedo a equivocarse; falta de tiempo o sentir la tarea inútil (63 % y 46 % de los 37 estudiantes encuestados copian por esos motivos) | Guía con preguntas y pide el proceso, no solo el resultado; 3 tipos de pista que el estudiante elige (paso a paso, gráfico y ejemplo); tono sin juicio: el error es una pista (D28); puede pegar la consigna de su actividad (D39) |
| **Alegrías:** entender por sí mismo; sentirse acompañado; ver su avance | Pregunta de refuerzo cuando parece que ya entendió; pantalla de cierre ("Hoy trabajaste en…", "Te conviene reforzar…"); recuerda su progreso entre sesiones, siempre que la sesión se haya terminado y no haya borrado el chat (L08) |

## 2. Segmento: docentes

| Su perfil | Lo que Ecos ofrece |
|---|---|
| **Trabajos:** saber si el estudiante entendió y cómo fue su proceso; saber a quién apoyar y en qué; cuidar su bienestar | Un enlace por materia dentro de la plataforma que el colegio ya usa, con el que manda sus deberes (D19); informe vivo en Google Sheets por unidad y destreza; alertas por correo para confirmar o descartar |
| **Frustraciones:** tareas que parecen hechas con IA (5 de 10 docentes que respondieron); calificar sin saber si hubo aprendizaje; 27 h 47 min semanales en tareas fuera de la enseñanza (MinEduc, sept 2025); no quiere vigilar chats ni subir material dos veces | Señales sin leer chats (D18); Ecos lee la planificación que el colegio ya tiene y, si el docente la actualiza, Ecos toma la nueva versión (D21); cada deber hecho con Ecos deja evidencia del proceso |
| **Alegrías:** intervenir a tiempo con el estudiante correcto; tener tiempo para enseñar de forma más creativa | Acción sugerida cruzada con notas y asistencia; el estado de una destreza cambia cuando el estudiante supera la dificultad; patrones a observar con sugerencia de derivar al DECE, sin diagnóstico (D29); alertas de riesgo directo al DECE |

## 3. Frase final

> "Para el estudiante, un tutor que lo hace pensar con el material de su clase, sin juzgarlo. Para el docente, saber a quién atender, por qué y qué hacer, sin leer chats ni subir material dos veces."

Complementa la frase elegida por Nátali en `claude/pitch-mensajes.md`.

**Cómo decir "sin subir material" sin que el jurado lo tumbe:** "Ecos lee la planificación que el docente ya hace para el Ministerio, desde la carpeta donde el colegio la guarda (en la demo, Google Drive). Si el docente la actualiza, Ecos toma la nueva versión." No decir "el docente no sube nada" a secas: solo 3 de 11 docentes encuestados usan Drive (ver D21).

---

## 4. Texto para el README del repo

Pegar en el README del repositorio oficial (no lleva nombres de competidores ni la palabra "integración", D18). Recordatorio: **fetch origin antes del commit**.

```markdown
## Propuesta de valor

Ecos escucha las dificultades del estudiante mientras aprende y se las transmite al docente como señales.

**Para el estudiante:** un tutor que lo hace pensar con el material de su clase, sin juzgarlo.
- Conoce la materia y sus actividades, porque usa el texto y la planificación del colegio.
- Guía con preguntas, pide el proceso y ofrece tres tipos de pista: paso a paso, gráfico y ejemplo.
- Trata el error como una pista y recuerda el progreso del estudiante entre sesiones.

**Para el docente:** saber a quién atender, por qué y qué hacer, sin leer chats ni subir material dos veces.
- Manda los deberes de siempre con un enlace por materia, dentro de la plataforma que el colegio ya usa. La entrega sigue en esa plataforma.
- Recibe un informe vivo por unidad y destreza, y alertas que cruzan la comprensión con las notas y la asistencia.
- Solo abre un chat si confirma una alerta. Los patrones de aprendizaje que se repiten llegan con la sugerencia de derivar al DECE, sin diagnósticos.
- Ecos lee la planificación que el docente ya hace para el Ministerio; si la actualiza, Ecos usa la nueva versión. Así, el tiempo de revisar deberes se vuelve tiempo para adaptar la enseñanza.
```
