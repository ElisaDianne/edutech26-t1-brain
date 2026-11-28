# PRIOR_WORK · Trabajo previo al kick-off

**Equipo Brain** (Isabel Torres, Elisa Torres, Nátali Torres) · Categoría Open · Track 1 (Problemáticas de la educación)
**Proyecto:** Janny, asistente de aprendizaje con RAG para estudiantes y docentes

## 0. Alcance de este documento

Aquí se declara **todo lo que el equipo hizo antes del kick-off (viernes 27 de noviembre de 2026, 17:00)**: investigación, encuestas, entrevistas, decisiones de diseño, materiales de terceros e infraestructura que ya existía.

**Antes del kick-off no se escribió código del proyecto**: ni workflows de n8n, ni pantallas de Lovable, ni prompts del asistente, ni el guion de la demo. Todo eso se construyó durante el evento y se puede ver en el historial de commits del repositorio.

---

## 1. Cronología

| Fecha | Qué se hizo |
|---|---|
| 11 nov | Inscripción en la categoría Open. Guía de entrevista en Tally para docentes y personal administrativo, pensada al inicio para el Track 3 (procesos administrativos). |
| 12 nov | Se recibió y revisó el dataset ficticio del evento. |
| 23 nov | Encuesta anónima a padres sobre cómo pagan las pensiones y registran el comprobante. Revisión de páginas públicas de colegios sobre ese proceso. |
| 24 nov | Primera idea de solución (Track 3): conciliación de pagos de pensiones. |
| 25 nov | Formulario sobre el proceso de cobro para colegios. Elección de GPT (OpenAI) como modelo de IA. Asistencia al **Forbes Future Ed Summit**. |
| 26 nov | Nace la idea del **asistente tutor**, a partir de lo escuchado en el Summit. Se crean las encuestas para estudiantes, docentes y coordinación. **Entrevistas en Eight Academy.** Decisión: se hace el asistente con RAG y se descarta la conciliación de pagos. |
| 27 nov (antes de las 17:00) | Respuesta de Benjamin Sheridan (Academia Cotopaxi). Investigación de competencia y de estudios científicos. Registro de decisiones de diseño. Flujo de producto y mapas de experiencia. Decisión de cambiar la inscripción del Track 3 al Track 1. Nombre del asistente: Janny. |

---

## 2. Contexto: Forbes Future Ed Summit (Forbes Ecuador, 25 nov 2026)

El equipo asistió al Summit, donde autoridades del sector educativo, académico y empresarial hablaron de los retos de la educación frente a la inteligencia artificial. **De ahí surgió la idea del proyecto. La solución, su diseño y su construcción son originales del equipo**, a partir de los problemas expuestos y de la investigación posterior con estudiantes y docentes.

**Ponentes:**
- María Brown, Directora Ejecutiva de CRISFE
- Daniel Bucheli, CEO de Innova School
- Lural Ramírez, Directora de la Academia Cotopaxi
- Diego Quiroga, Rector de la Universidad San Francisco de Quito
- Diego Buenaño, Rector de la Universidad de las Américas
- Sandra Cañizares, Gerente de Sostenibilidad de Banco Pichincha
- Carlos Flores, Gerente de Tecnologías de la Información de Lundin Gold

**Hallazgos generales (resumen del equipo, sin atribuir a cada ponente):**
- La IA ya forma parte de la vida diaria de estudiantes y docentes; la pregunta no es si se usa, sino cómo.
- El gran reto es que la IA **no reemplace el pensamiento** de los estudiantes: que conserven el pensamiento crítico y la capacidad de asombro.
- Si la IA entrega la tarea, el aprendizaje se pierde. Hace falta **evaluar el proceso, no solo el resultado**.
- El sistema educativo no le sigue el paso a la tecnología ni al mercado laboral. Se habló de aprendizajes conectados a la vida real, de habilidades blandas desde temprano y de replantear la duración de las carreras.
- Se subrayó el **rol del docente** y la urgencia de formarlo para enseñar con IA.
- Se habló de acercar la empresa y la academia, y de la educación financiera en los colegios.

**Datos mencionados en el contexto del Summit, verificados por el equipo con sus fuentes:**
- En Ecuador, **solo el 20 % de los estudiantes de 15 años alcanza el nivel mínimo de competencia en matemáticas** (nivel 2), frente al 65 % del promedio de la OCDE. Fuentes: [OCDE, PISA 2025, nota de país de Ecuador](https://www.oecd.org/en/publications/pisa-2025-results-volume-i-country-notes_2d4ff9ea-en/ecuador_87262a3e-en.html); informe del Ineval reportado por [Primicias](https://www.primicias.ec/sociedad/ineval-informe-pisa-rendimiento-educativo-colegios-escuelas-ecuador-gobierno-132159/) y [El Comercio](https://www.elcomercio.com/tendencias/ciencia/pisa-2025-deja-a-8-de-cada-10-estudiantes-de-ecuador-bajo-el-nivel-2-en-matematicas/).
- Los docentes dedican en promedio **27 horas con 47 minutos semanales a tareas adicionales a la enseñanza**, según el Ministerio de Educación al lanzar la estrategia "Tiempo para ser Docente" (septiembre de 2025). Fuentes: [Teleamazonas](https://www.teleamazonas.com/actualidad/noticias/sociedad/educacion-presenta-estrategia-baja-carga-administrativa-docentes-ecuador-102093/) y [El Diario](https://www.eldiario.ec/ecuador/estrategia-tiempo-para-ser-docente-beneficiara-a-mas-de-130-mil-maestros-en-el-pais-08092025/).

---

## 3. Investigación con usuarios

Todas las encuestas se hicieron en **Tally** y se respondieron entre el 26 y el 27 de noviembre, antes del kick-off (las cifras no han cambiado desde el mediodía del 27). Las respuestas son anónimas: no se publican respuestas individuales ni enlaces a los resultados.

### 3.1 Encuesta a estudiantes: "¿Cómo aprendes y haces tus deberes?" (37 respuestas)
Estudiantes de 8vo EGB a 3ro BGU. Resultados principales:
- **95 % usa IA** para los deberes (43 % seguido, 51 % a veces).
- La usan para que les explique un tema (77 %) y para que les resuelva el deber (49 %).
- Cuando copian, es por **falta de tiempo (63 %)**, porque **no entienden el tema (51 %)** o porque **la tarea les parece inútil (46 %)**.
- El **51 % dice que en su colegio no hay reglas sobre la IA o que no las conoce**.
- Formatos que más les sirven: paso a paso (62 %), ejemplos (62 %) y organizadores gráficos (51 %).
- El **68 % usaría un tutor que lo guíe con pistas** en vez de darle la respuesta.

### 3.2 Encuesta a docentes: "Su día a día" (11 respuestas)
Nueve docentes de colegios privados y dos de públicos, de Inicial a Bachillerato y de materias variadas. Resultados principales:
- 5 de 10 reciben, al menos a veces, tareas que parecen hechas con IA.
- 3 de 11 dicen que en su colegio no hay reglas claras sobre la IA.
- Lo que más tiempo les quita fuera de clase: reportes y papeleo (5) y planificación (5).
- Usan plataformas muy distintas: la del colegio (RunaChay, Idukay u otra), WhatsApp, Google Classroom, Teams, Toddle y Zoom.
- Lo que quisieran saber y hoy no pueden ver: **si el estudiante entendió y cómo fue el proceso de la tarea**.

### 3.3 Encuesta y entrevistas a coordinación (2 respuestas)
- **Entrevistas en Eight Academy (26 nov, presenciales):** por pedido de la persona entrevistada, sus respuestas no se citan. Solo orientaron el diseño.
- **Benjamin Sheridan, Director of Strategic Initiatives and Educational Innovation de la Academia Cotopaxi (27 nov, autorizó ser citado):**
  - Su colegio tiene una guía de IA centrada en la transparencia: el estudiante cuenta en qué parte del proceso usó IA.
  - Se evalúa el proceso, pidiendo que el estudiante justifique sus decisiones sobre el uso de IA.
  - Su principal preocupación es proteger lo humano del proceso: que los estudiantes sean críticos, se apropien de lo que crean y cuestionen las respuestas en vez de quedarse con la primera.
  - Las herramientas nuevas se adoptan con pilotos de 6 semanas, y se evalúan por presupuesto, privacidad e integración con las plataformas que ya usan.

### 3.4 Guía de entrevista (11 nov)
Formulario de uso interno para entrevistar a docentes y personal administrativo sobre tareas que les quitan tiempo. Se diseñó para la idea inicial del Track 3.

---

## 4. Exploración descartada: cobro de pensiones

Antes de elegir la solución actual, el equipo exploró una idea para el Track 3: **conciliación de pagos de pensiones** (validar comprobantes, seguir promesas de pago y enviar recordatorios a las familias). Para eso hizo:
- Una encuesta anónima a padres sobre cómo pagan la colegiatura y registran el comprobante (28 respuestas).
- Un formulario sobre el proceso de cobro para colegios (sin respuestas).
- Una revisión de páginas públicas de colegios que explican cómo pagar y subir comprobantes en RunaChay, Idukay y sistemas propios.
- Una revisión de competidores (por ejemplo, Mattilda, que ya ofrece cobranza escolar en Ecuador).

**Se descartó el 26 de noviembre** porque ya había un competidor directo en Ecuador, tenía menos evidencia de usuarios y conectaba menos con un jurado educativo. **Nada de esta exploración se usa en la solución.**

---

## 5. Investigación de mercado

### 5.1 Competencia
| Herramienta | Qué hace | En qué se diferencia Janny |
|---|---|---|
| **Flint** (el más cercano) | Plataforma de IA para colegios K-12. El docente crea actividades con su material; el tutor guía con preguntas y pistas; docentes y administradores pueden leer las conversaciones; alertas y analítica de uso. | El docente recibe señales en vez de leer chats; acción sugerida cruzada con notas y asistencia; currículo ecuatoriano por destreza; diseño según la LOPDP; no exige adoptar una plataforma nueva ni crear actividades. |
| **Guided Learning de Gemini** (Google Classroom) | Tutor paso a paso con los materiales que elige el docente. | Atado a Classroom; sin acción sugerida ni currículo ecuatoriano. |
| **Khanmigo** (Khan Academy) | Tutor socrático; resúmenes para docentes de distritos asociados en EE. UU. | Pensado para que el estudiante quiera volver (mapa de progreso, tono sin juicio). |
| **SchoolAI / MagicSchool** | Chatbots que crea el docente, con vista de los chats en tiempo real. | Su vista docente es "ver chats"; la de Janny da señales y acciones. |
| **ChatGPT Study Mode / modo aprendizaje de Claude** | Modos gratuitos que guían en vez de dar respuestas. | El estudiante puede salir de esos modos; en Janny las reglas las pone el colegio y no se pueden apagar. |
| **Lernix** (Ecuador) | IA socrática y evaluación conversacional tipo examen oral. | Referencia local; su [página de investigación](https://lernix.ai/es/investigacion) sirvió para encontrar los estudios de la sección 5.2. |

### 5.2 Estudios que respaldan el problema
- **Uso de LLM y "deuda cognitiva":** Kosmyna et al., MIT Media Lab, *Your Brain on ChatGPT* (arXiv 2506.08872, 2025). Con 54 participantes y EEG, el grupo que usó un LLM mostró menor conectividad cerebral, menor sentido de autoría y peor recuerdo de su propio texto. *Es un preprint sin revisión por pares, con una muestra pequeña y solo ensayos escritos.*
- **Práctica de recuperación:** recordar y autoevaluarse supera a releer en retención y transferencia, incluso una semana después (ScienceDirect 2025, N = 309). Evaluarse también mejora el aprendizaje de lo que viene después (Pastötter & Bäuml 2014), y combinar quizzes con recuerdo libre ayuda (Bae et al. 2019).
- **Preguntas socráticas:** mejoran el pensamiento crítico en distintos contextos (PMC 2023; *Chemistry Education Research and Practice* 2025; Yang, Newby & Bill 2005). Un chatbot socrático superó a chatbots estándar, aunque probado con estudiantes simulados (arXiv 2409.05511, 2024).
- **Evaluación oral estructurada:** es válida y fiable (metaanálisis PMC 2023 con 24 estudios). *Casi toda esta evidencia viene de medicina o universidad, no de colegios.*
- **No se usa** el dato de "58 % mejor desempeño" escribiendo a mano que publica Lernix, porque no aparece en el estudio original (Van der Meer & Van der Weel, *Frontiers* 2023), que no medía desempeño.

---

## 6. Decisiones de diseño tomadas antes del kick-off

El equipo llevó un registro de decisiones como fuente única de verdad. En resumen:

**Problema y usuarios**
- Estudiantes que usan la IA para que les haga la tarea y no aprenden, y docentes que no ven el proceso ni saben dónde se trabó cada estudiante.
- La solución es para estudiantes y docentes de cualquier colegio, no específica de una institución.

**Solución**
- **Lado estudiante:** un asistente que acompaña todo el aprendizaje (tareas, proyectos, estudio para evaluaciones, repaso y ponerse al día con clases perdidas). Funciona como tutor socrático:
  - Da pistas escalonadas y nunca resuelve el ejercicio asignado.
  - Tras tres pistas sin avance, muestra un ejemplo resuelto paralelo (mismo procedimiento, otros datos).
  - Pide el proceso para revisar el trabajo, no solo la respuesta final.
  - Hace una pregunta de refuerzo cuando cree que el tema quedó claro.
- **Lado docente (el diferencial):** convierte dónde se traban los estudiantes en información accionable:
  - Un informe vivo por unidad y destreza.
  - Alertas que cruzan comprensión con notas y asistencia.
  - Acceso al chat completo solo cuando el docente confirma una alerta.
- **Reglas:**
  - Si la pregunta está fuera del material, responde "pregúntale a tu profe" y lo registra.
  - Si es fuera de tema, redirige.
  - Si hay malestar emocional, responde con cuidado, sin hacer de consejero, y alerta.
  - No cambia sus reglas ante intentos de manipulación.
- **Adaptación de formato** (paso a paso, ejemplos, organizadores gráficos). Para estudiantes con necesidades educativas especiales solo se ajusta el formato y nunca se le menciona al estudiante.

**Integración: una capa ligera, no una plataforma nueva**
- Un mismo enlace por materia, que el docente comparte una vez en la plataforma que ya usa el colegio.
- El docente no carga material en el asistente: Janny lo toma de la documentación curricular que el docente ya sube al Drive del colegio (texto de la materia y planificación PCA/PUD).
- En la demo el estudiante entra con su código; en una implementación real entraría con la cuenta del colegio. No hay login propio.
- El docente no recibe un aviso por cada uso, solo cuando salta una alerta.

**Diferenciadores**
- Alineación al currículo ecuatoriano por destrezas.
- Mapa de progreso para el estudiante.
- "Modo exprés" y "¿para qué me sirve esto?", contra las causas del copiado.
- Una constancia de aprendizaje opcional, todavía en evaluación.
- Posicionamiento propuesto: "señales en vez de vigilancia".

**Datos, ley y ética**
- Solo datos sintéticos.
- Diseño basado en la Ley Orgánica de Protección de Datos Personales: el colegio es responsable y Brain encargado; hay datos de menores y datos sensibles de necesidades educativas especiales; el docente ve datos agregados; toda acción tiene revisión humana.
- Se elige GPT (OpenAI) y no DeepSeek por las condiciones de transferencia internacional de datos.
- El impacto se mide en aprendizaje, no en notas.

**Tecnología elegida** (con estas herramientas **no se construyó nada antes del kick-off**):
- Lovable (interfaz del estudiante)
- n8n (automatización y agente)
- GPT de OpenAI
- Supabase con pgvector (base vectorial)
- Google Sheets (informes)
- Correo HTML (alertas)

**Fuera de alcance:** planificación de clases, calificación automática, detección de plagio, integración directa con RunaChay u otras plataformas, app móvil nativa y voz.

**Descartado:** conciliación de pagos (sección 4) y correo semanal de resumen al docente.

---

## 7. Flujo de producto y mapas de experiencia (diseño previo al kick-off)

### 7.1 Flujo de producto

```mermaid
flowchart LR
    subgraph Docente
        D1["Sube su documentación curricular al Drive del colegio, como ya lo hace"]
        D2["Comparte una vez el enlace de la materia en su plataforma"]
        D3["Revisa el informe en Sheets cuando quiere"]
        D4["Recibe una alerta por correo"]
        D5["Confirma o descarta"]
        D6["Recibe el chat completo y el resumen para reenviar al DECE"]
    end
    subgraph Estudiante
        E1["Abre el enlace e ingresa su código"]
        E2["Cuenta qué actividad está haciendo"]
        E3["Trabaja con Janny: pistas, proceso y pregunta de refuerzo"]
        E4["Pulsa Terminar sesión o pasan 15 min sin actividad"]
    end
    subgraph Automatización
        A1["Webhook de n8n"]
        A2["Agente GPT con RAG: material, planificación y reglas"]
        A3["Resumen estructurado de la sesión"]
        A4["Informe vivo por unidad y destreza en Sheets"]
        A5["Cruce con notas y asistencia"]
    end
    D1 --> A2
    D2 --> E1
    E1 --> E2 --> E3
    E3 <--> A1
    A1 <--> A2
    E3 --> E4 --> A3 --> A4 --> A5
    A4 --> D3
    A5 -- "si hay una señal" --> D4 --> D5
    D5 -- "confirma" --> D6
```

### 7.2 Mapa de experiencia del estudiante

| Etapa | Dónde | Qué hace | Qué pasa por detrás | Decisión de diseño |
|---|---|---|---|---|
| 1. Encuentra el asistente | Plataforma de su colegio | Abre el enlace de la materia | — | Un solo enlace por materia, sin instalar nada |
| 2. Entra | Interfaz de Janny | Ingresa su código y lee el aviso de privacidad | Se identifica al estudiante y su curso | Aviso corto que dice qué ve el docente |
| 3. Cuenta qué está haciendo | Chat | Pega la consigna o explica lo que dijo su profe | El agente ubica el tema en la unidad y la destreza | Un texto de ayuda en el chat le indica qué escribir |
| 4. Trabaja | Chat | Pregunta, recibe pistas y muestra su proceso | Agente con RAG y reglas del colegio | Nunca da la respuesta; tras tres pistas, ejemplo paralelo; tono sin juicio |
| 5. Confirma que entendió | Chat | Responde una pregunta de refuerzo | Se registra la señal de comprensión | Comprensión basada en señales observables |
| 6. Termina | Chat | Pulsa "Terminar sesión" o deja de escribir 15 min | Resumen estructurado y actualización del informe | Lo usa cuando quiere y para lo que quiere |
| 7. Entrega su actividad | Plataforma de su colegio | Entrega como siempre | — | La entrega es independiente del asistente |

### 7.3 Mapa de experiencia del docente

| Etapa | Dónde | Qué hace | Qué pasa por detrás | Decisión de diseño |
|---|---|---|---|---|
| 1. Prepara | Drive del colegio | Sube su documentación curricular como ya lo hace | El material se indexa para el RAG | Ningún paso extra |
| 2. Configura | Plataforma del colegio | Comparte una vez el enlace de la materia y ajusta las reglas de su materia | Reglas base fijas más reglas por materia | Una sola vez por materia |
| 3. Día a día | — | No recibe nada por cada uso | Cada sesión actualiza el informe | No se le suma trabajo operativo |
| 4. Revisa | Google Sheets | Abre el informe cuando planifica o evalúa | Pestañas de resumen, una por unidad y alertas | Estado por destreza, fortalezas, áreas de mejora, notas y asistencia |
| 5. Recibe una alerta | Correo | Lee qué disparó la alerta | Cruce de baja comprensión con faltas o notas bajas | Señales en vez de vigilancia |
| 6. Decide | Correo | Confirma o descarta | Se registra en la pestaña de alertas | Revisión humana en toda acción |
| 7. Actúa | Correo | Recibe el chat completo y el resumen para reenviar al DECE o a quien corresponda | — | El chat completo solo llega cuando se confirma una alerta |

*Quedan por definir durante el evento los tipos de alerta, sus umbrales y los criterios de los estados de comprensión.*

---

## 8. Herramientas usadas antes del kick-off

| Herramienta | Para qué se usó antes del evento |
|---|---|
| **Claude (Anthropic)**, en un Project compartido de claude.ai | Apoyo durante todo el proceso: análisis de las guías, la rúbrica y los tracks; diseño y edición de las encuestas y la guía de entrevista en Tally; investigación web de competencia, estudios científicos y páginas de colegios; registro de decisiones; borradores del flujo de producto y los mapas de experiencia. El detalle, y lo que se use durante el evento, está en `AI_USAGE.md`. |
| **Tally** | Encuestas a estudiantes, docentes, coordinación y padres, y la guía de entrevista. |
| **Google Drive** | Almacenamiento de documentos del evento y del dataset. |

---

## 9. Materiales de terceros

- **Dataset ficticio del evento** (6 CSV: estudiantes, asistencia, notas, pensiones, horarios, docentes). Datos sintéticos de dominio público (CC0), entregados por la organización.
- **Texto de Matemática de 8vo EGB del Ministerio de Educación**, para el RAG de la demo. Se descargó de recursosecuador.com, un sitio de terceros que no muestra licencia. *Pendiente de reemplazar por la descarga del sitio oficial del MinEduc y de verificar su licencia de uso.* Se cita la fuente.
- **Estudios y artículos** citados en las secciones 2 y 5, con sus enlaces o referencias.

---

## 10. Infraestructura previa

- **n8n autoalojado en Coolify**, en el servidor de Allan Odreman (Edge Marketing), aliado de Brain. La instancia ya existía antes del evento; **no se reutiliza ningún workflow previo**. Los workflows del proyecto se crean durante el evento y se exportan en `/n8n`.

---

## 11. Lo que no se trae al evento

- Ningún código del proyecto.
- Ningún diseño, pantalla ni prompt de Lovable.
- Ni las reglas del tutor como prompt ni el guion de la demo.
- Nada del Hackathon Expo Clean Ecuador 2026 ni del producto CotiAgente del equipo.
