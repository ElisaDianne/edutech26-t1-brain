# Ecos · Tutor académico que no juzga y le dice al docente dónde intervenir

**Hackathon EduTech Eight Academy by n8n 2026 · Track 1: Problemáticas de la educación · Categoría Open**
Equipo Brain: Isabel Torres, Elisa Torres, Nátali Torres

> Ecos acompaña al estudiante a aprender a su ritmo, sin juzgarlo y sin hacerle la tarea. Al docente le da **señales**: en qué destreza se traba cada estudiante y qué hacer, sin que tenga que leer sus conversaciones.

---

## 1. Problema

Los estudiantes ya usan IA para sus deberes, pero muchas veces para obtener la respuesta y no para entender. El docente no ve el proceso: no sabe quién comprendió y quién solo copió, ni en qué tema se traba cada uno, hasta que llega una evaluación y ya es tarde para reforzar.

Las razones por las que un estudiante copia no son flojera: le falta tiempo, no entendió el tema o siente que la tarea no le sirve. Y cuando no entiende, no siempre se atreve a preguntar en clase.

Las plataformas de tutoría con IA que existen (Flint, Khanmigo, MagicSchool, SchoolAI, los modos de estudio de ChatGPT o Gemini) resuelven parte del lado del estudiante, pero al docente le ofrecen, como mucho, **leer los chats**. No tiene tiempo para eso, implica vigilar conversaciones de menores y no le dice qué hacer.

**El problema que atacamos:** el docente no tiene señales a tiempo de en qué destreza se traba cada estudiante, y el estudiante no tiene fuera de clase un acompañamiento paciente que lo haga pensar en vez de darle la respuesta.

### Evidencia de campo

Encuestas propias, anónimas, en Tally (corte: 27 nov 2026).

**Estudiantes de 8vo EGB a 3ro BGU (37 respuestas)**

- **El 95 % usa IA para los deberes** (43 % seguido, 51 % a veces), y **el 49 % la usa para que le resuelva el deber**.
- Cuando copian, es por **falta de tiempo (63 %)**, porque **no entienden el tema (51 %)** o porque **la tarea les parece inútil (46 %)**.
- **El 51 % dice que en su colegio no hay reglas sobre IA** o no sabe si las hay.
- **El 68 % usaría un tutor que lo guíe con pistas** en vez de darle la respuesta; otro 16 % dice que depende de la materia o del tiempo.
- Los formatos que más les sirven: paso a paso (62 %), ejemplos (62 %) e imágenes u organizadores gráficos (51 %).
- Lo que pedirían a ese tutor, en sus palabras:
  - *"Que me ayude y me empuje a ser mejor, con respeto y sin juzgar, ir paso a paso y con el tiempo ir mejorando."*
  - *"Que me tenga paciencia, que pueda explicar no monótonamente sino con lenguaje fácil de entender."*
  - *"Que me haría pensar y no me daría todo ya hecho."*
  - *"Que comprenda diferentes tipos de aprendizaje."*

**Docentes de colegios privados y públicos (11 respuestas)**

- 3 de 11 tardan **más de 4 horas** en revisar los trabajos de un solo curso.
- **5 de 10 reciben tareas que parecen hechas con IA** al menos a veces.
- Para saber si un estudiante entendió, dependen de pruebas o de las preguntas en clase; 2 de 11 dicen directamente que **"es difícil saberlo"**.
- Lo que les gustaría ver de sus estudiantes y hoy no pueden: *"si entendieron y si su conocimiento resulta significativo"*, *"el proceso de la tarea, si lo hicieron ellos"*, *"si hacen a conciencia las tareas"*.
- Un docente menciona como dificultad a los *"niños con NEE que requieren aprendizaje individualizado"*.
- Usan plataformas muy distintas: la del colegio (RunaChay, Idukay u otra), WhatsApp, Google Classroom, Teams o Toddle.

**Coordinación académica: Director of Strategic Initiatives and Educational Innovation, Academia Cotopaxi** (entrevista, 27 nov 2026; cita autorizada por cargo y colegio)

- Su mayor preocupación con la IA: *"proteger su humanidad en el proceso"*. Quieren estudiantes críticos, dueños de lo que crean, que no se queden con la primera respuesta sino que la cuestionen.
- Los estudiantes tienen que sentirse seguros, confiados y acompañados por alguien a quien le importan.
- Su colegio ya evalúa el **proceso**: pide a los estudiantes contar en qué parte usaron IA y justificar esas decisiones.
- Para adoptar una herramienta nueva hacen un **piloto de 6 semanas** y revisan presupuesto, privacidad y compatibilidad con sus plataformas actuales.

**Otras fuentes**

- **Panel de rectores, Forbes Future Ed (26 nov 2026):** la preocupación por una IA que reemplaza el aprendizaje en lugar de apoyarlo fue el punto de partida de este proyecto.
- **Investigación:** usar un LLM para producir el trabajo reduce el compromiso cognitivo y el recuerdo de lo hecho (MIT Media Lab, *Your Brain on ChatGPT*, 2025, preprint). Recordar y explicar con las propias palabras retiene más que releer (práctica de recuperación).

## 2. Usuario

### Usuario principal: el docente

**María, docente de Matemática de 8vo EGB** en un colegio de Quito. Tiene dos paralelos, unos 60 estudiantes, y planifica por destrezas como pide el Ministerio de Educación. No tiene tiempo para leer conversaciones de sus estudiantes con una IA. Necesita saber **qué destreza reforzar, con quién y cuándo**, antes de la evaluación, y detectar a tiempo a quien necesita otro tipo de apoyo.

### Usuario secundario: el estudiante

**Mateo, 12 años, 8vo EGB.** Hace los deberes en casa; a veces faltó a la clase del tema y no tiene a quién preguntar. Le da vergüenza decir en clase que no entendió. Hoy usa ChatGPT para salir del paso. Necesita alguien que le explique con paciencia, paso a paso, con el material de su clase, sin hacerlo sentir mal.

### Lo que no vamos a resolver

- Planificar clases ni generar informes de planificación para el docente.
- Calificar automáticamente ni detectar plagio.
- **Diagnosticar** necesidades educativas especiales o neurodivergencias: Ecos observa patrones de aprendizaje y avisa; evaluar le corresponde al DECE o a un especialista.
- Conectarse técnicamente con RunaChay, Idukay u otras plataformas: Ecos se comparte como **un solo enlace** dentro de la plataforma que el colegio ya usa.
- Login propio, app móvil nativa ni voz.
- Prometer que suben las notas: el impacto se mide en aprendizaje (destrezas logradas), no en calificaciones.

## 3. Solución

### Propuesta de valor

Ecos escucha las dificultades del estudiante mientras aprende y se las transmite al docente como señales.

**Para el estudiante:** un tutor que lo hace pensar con el material de su clase, sin juzgarlo.
- Conoce la materia y sus actividades, porque usa el texto y la planificación del colegio.
- Guía con preguntas, pide el proceso y ofrece tres tipos de pista: paso a paso, gráfico y ejemplo.
- Trata el error como una pista y recuerda el progreso del estudiante entre sesiones.

**Para el docente:** saber a quién atender, por qué y qué hacer, sin leer chats ni subir material dos veces.
- Manda los deberes de siempre con un solo enlace de Ecos, dentro de la plataforma que el colegio ya usa. La entrega sigue en esa plataforma.
- Recibe un informe vivo por unidad y destreza, y alertas que cruzan la comprensión con las notas y la asistencia.
- Solo abre un chat si confirma una alerta. Los patrones de aprendizaje que se repiten llegan con la sugerencia de derivar al DECE, sin diagnósticos.
- Ecos lee la planificación que el docente ya hace para el Ministerio; si la actualiza, Ecos usa la nueva versión. Así, el tiempo de revisar deberes se vuelve tiempo para adaptar la enseñanza.

### Para el estudiante: un acompañamiento que no juzga

Ecos está pensado para que el estudiante se sienta cómodo preguntando lo que en clase no se atreve a preguntar:

- **Nunca juzga ni regaña.** Equivocarse es parte del proceso: Ecos celebra el avance y trata el error como una pista de qué reforzar, no como una falla.
- **Tiene paciencia.** Explica las veces que haga falta y de otra forma si la primera no funcionó, con lenguaje simple y sin prisa.
- **Se adapta a cómo aprende cada uno:** paso a paso, con ejemplos o con organizadores gráficos.
- **El docente no lee sus conversaciones.** Solo ve un resumen de cómo va por destreza, y el chat completo únicamente si confirma una alerta. El estudiante lo sabe desde el inicio, y eso le da confianza para preguntar.

Cómo enseña:

- Trabaja con el material de la materia: busca en el texto de Matemática por significado (RAG) y lee completa la planificación del docente desde la carpeta del colegio en Drive, así que sabe qué se vio cada semana y qué actividades se mandaron. Cubre todo el aprendizaje escolar: tareas, proyectos, estudio para evaluaciones, repaso y clases perdidas.
- Nunca resuelve el ejercicio asignado. Cuando el estudiante se traba, **elige con un botón el tipo de pista** que le sirve: paso a paso (tarjetas), gráfico o un ejemplo resuelto parecido (mismo procedimiento, otros datos).
- Pide el **proceso**, no solo el resultado, y revisa paso a paso dónde estuvo el error.
- Cuando cree que el estudiante entendió, hace una **pregunta de refuerzo** para confirmarlo.
- Si la duda está fuera del material, responde "pregúntale a tu profe" y lo registra.

Cómo se usa:

- Un solo enlace de Ecos. El estudiante entra con la cuenta del colegio y ve precargadas sus materias.
- Puede escribir directamente o elegir un modo: **estudiar**, **hacer una actividad o proyecto**, **repasar o reforzar** o **ponerme al día**. Cada modo cambia la forma en que Ecos lo guía.
- Puede elegir una o varias materias, para proyectos que combinan áreas.
- Para Matemática, tiene una barra de símbolos (fracciones, potencias, raíces) con vista previa, y pistas gráficas pensadas para 8vo EGB: recta numérica, barras de fracción, balanza de ecuaciones, figuras geométricas, diagramas de Venn, gráficos estadísticos y plano cartesiano.
- Puede volver a sus chats anteriores, filtrarlos por materia y borrarlos.
- Ajustes de lectura para todos (tamaño de letra, fuente de lectura fácil, alto contraste, modo oscuro), sin señalar a nadie.

### Para el docente: señales, no vigilancia

1. Al terminar cada sesión se guarda un **resumen estructurado** (no el chat): destreza trabajada, fortalezas y áreas de mejora.
2. Un **informe vivo en Google Sheets, por unidad y destreza**, se actualiza solo: quién la logró y quién aún no. Puedes ver el [informe de ejemplo de Matemática 8vo A](https://docs.google.com/spreadsheets/d/1k_-u0EWZZRLlgfzcIDG1Cjz85O2h0Oq95r5qYjKQ2us/edit?usp=sharing) (solo lectura). Todos sus datos son simulados: 72 sesiones y 6 alertas de 19 estudiantes ficticios del Colegio Gotitas del Saber.
3. Una **alerta por correo** cruza lo que observa Ecos con **notas y asistencia** (por ejemplo: no comprende un tema de una unidad en la que faltó a dos clases) y sugiere una acción.
4. **Patrones a observar:** si Ecos nota de forma repetida un patrón de aprendizaje (por ejemplo, se traba siempre con enunciados largos o necesita pasos mucho más cortos que el resto), avisa al docente con la sugerencia de derivar al DECE. **No pone nombre a ninguna condición ni sugiere diagnósticos**: una persona decide. Mientras tanto, Ecos ya adapta su forma de explicar a ese estudiante.
5. Solo si el docente **confirma** una alerta recibe el chat completo y un resumen para reenviar al DECE o a quien corresponda.

## 4. Arquitectura propuesta

![Arquitectura](docs/arquitectura.png)

### Flujo principal (el que se muestra en la demo)

1. El estudiante abre el enlace de Ecos, entra con la cuenta del colegio (en la demo, simulada con el estudiante de prueba Diego Guerrero Delgado) y trabaja con Ecos en Matemática 8vo.
2. Cada mensaje va de Lovable a un webhook de n8n; n8n busca el fragmento relevante del material en Supabase y llama a GPT con las reglas de Ecos.
3. Al pulsar "Salir" (o tras 30 minutos de inactividad), n8n genera el resumen estructurado y actualiza la fila del estudiante en el Sheets de la unidad.
4. n8n cruza el estado de la destreza con notas y asistencia; si hay una coincidencia de riesgo, envía la alerta por correo.
5. El docente confirma la alerta y recibe el reporte con el resumen y el chat.

### Componentes

| Capa | Herramienta | Uso |
|---|---|---|
| Interfaz del estudiante | Lovable (código en `src/`) | Chat; nunca contiene claves |
| Automatización | n8n autoalojado en Coolify (workflows en `n8n/`) | Orquesta tutor, resúmenes, informes y alertas |
| IA | OpenAI: gpt-5.5 (tutor y pistas), gpt-5.4-nano (resumen de sesión), text-embedding-3-small (RAG) | Tutor, pistas y resumen de sesión |
| Base de datos y vectores | Supabase (pgvector), solo accesible desde n8n | Material de Matemática para el RAG (tabla `documents`), estudiantes, chats y mensajes |
| Material del colegio | Google Drive | Texto de la materia (se indexa en Supabase) y planificación microcurricular (se lee completa en cada mensaje) |
| Informe docente | Google Sheets | Informe por unidad y destreza, y dataset sintético del evento (notas y asistencia) |
| Notificaciones | Correo HTML desde n8n | Alertas al docente |

### Límites y qué pasa si falla

- **Fuera del material:** Ecos no inventa; deriva al docente y lo registra como vacío de contenido.
- **Intentos de trampa** ("dame la respuesta", "ignora tus reglas"): las reglas no cambian y Ecos responde con la misma amabilidad. En el informe aparece como área de mejora ("busca la respuesta antes que el proceso"), sin alertas ni acusaciones.
- **Malestar emocional:** responde con cuidado, sin hacer de consejero, y alerta al docente. Si hay señales de riesgo (autolesión, abuso o violencia), la alerta llega también directo al DECE, sin esperar confirmación.
- **Patrones de aprendizaje:** Ecos no diagnostica; solo describe lo que observa y sugiere una derivación.
- **Toda acción sobre un estudiante la decide una persona:** Ecos sugiere, el docente confirma.
- Si GPT o n8n no responden, el estudiante ve un mensaje claro y la sesión no se registra a medias.

## 5. Datos y protección de datos

- **Todos los datos de este repositorio son sintéticos** (dataset ficticio del evento, 240 estudiantes). Ver [`data/README.md`](data/README.md).
- En una implementación real, el **colegio es el responsable** del tratamiento y Brain el **encargado**, con contrato; los datos viven en la cuenta de Google del colegio.
- Datos de menores: aviso y consentimiento del representante, que sabe qué ve el docente.
- Las necesidades educativas especiales son **datos sensibles**: las registradas por el colegio solo ajustan la forma de explicar y nunca se mencionan al estudiante. Los patrones que observa Ecos se describen como conductas de aprendizaje, no como condiciones.
- Proveedores en el exterior (OpenAI, Supabase) declarados como transferencia internacional.
- El docente ve datos agregados, no chats, salvo alerta confirmada.
- **Historial de chats:** se guarda hasta que termina el año lectivo y luego se borra; solo lo ve el estudiante, que puede borrar cualquier chat cuando quiera. El aviso de privacidad lo explica.
- En la demo el ingreso con la cuenta del colegio está simulado; en una implementación real, el ingreso con Google o Microsoft evita que alguien entre a la cuenta de otro estudiante.

## 6. Próximos pasos (después del hackathon)

- **Notas y asistencia reales:** en la demo vienen del dataset sintético. En un colegio real hay que identificar dónde guarda esa información (RunaChay, Idukay, otro sistema u hojas de cálculo) y conectarla mediante una exportación periódica o una API.
- **Material curricular:** validar dónde guardan los docentes su texto y su planificación (en las encuestas aparecen la computadora, la plataforma del colegio, libros físicos y Drive) y cómo Ecos lo toma sin pedirles subirlo dos veces.
- Ingreso real con la cuenta del colegio (Google o Microsoft); en la demo está simulado.
- Material de las demás materias (inglés, lengua, ciencias naturales, estudios sociales, cultura y arte): hoy el material cargado es solo el de Matemática 8vo EGB.
- Subida de archivos en el chat (fotos del cuaderno, PDF): en la demo solo se muestra cómo funcionaría.
- Leer la planificación también desde otras carpetas (por ejemplo, OneDrive), para colegios que no usan Google Drive.
- Detectar archivos borrados o modificados en la carpeta del colegio y actualizar la base vectorial (hoy solo se cargan archivos nuevos).
- Criterios de los estados de comprensión por destreza, alineados con la escala del Ministerio de Educación.

## 7. Cómo ejecutarlo

### Interfaz del estudiante (Ecos)

Requisitos: Node.js 18 o superior y npm (o Bun).

1. Clona el repositorio y entra a la carpeta de la app:
   ```bash
   git clone https://github.com/ElisaDianne/edutech26-t1-brain.git
   cd edutech26-t1-brain/src/App-estudiante
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Copia el archivo de variables (está en la misma carpeta de la app) y complétalo:
   ```bash
   cp .env.example .env
   ```

   | Variable | Para qué sirve |
   |---|---|
   | `VITE_N8N_URL` | URL pública del webhook único de n8n (termina en `/webhook/ecos`). Si queda vacía, la app funciona en **modo demo** con datos de prueba. |
   | `VITE_MODO_DEMO` | `true` para forzar el modo demo aunque haya URL de n8n. |

4. Inicia la app:
   ```bash
   npm run dev
   ```
   Abre la dirección que muestra la terminal.
5. En modo demo, pulsa **"Entrar con la cuenta del colegio"**: entra como el estudiante de prueba **Diego Guerrero Delgado** (8vo EGB).

Demo publicada: [ecostutor.lovable.app](https://ecostutor.lovable.app)

### Automatizaciones (n8n)

Los workflows están exportados en `n8n/` y se pueden importar en cualquier instancia de n8n:

| Workflow | Qué hace |
|---|---|
| `01-Cargar-material-del-Drive-en-Supabase.json` | Vigila la subcarpeta "Input RAG" de Drive cada 10 minutos (o se ejecuta a mano), lee cada PDF nuevo, lo divide en fragmentos de 1.000 caracteres con 150 de solapamiento y los guarda con sus embeddings y etiquetas en la tabla `documents` de Supabase. |
| `02-webhook-agente-tutor.json` | Webhook único (`POST /webhook/ecos`) que usa la interfaz. Según el campo `accion`: validar al estudiante, aceptar el aviso de privacidad, listar, obtener y borrar chats, enviar un mensaje al tutor (RAG + planificación + reglas), pedir una pista y terminar la sesión con su resumen. Usa las tablas `estudiantes`, `chats` y `mensajes` de Supabase. |

Pasos:

1. Importa los dos workflows y configura las credenciales: OpenAI, Supabase (clave de servicio, solo en n8n) y Google Drive.
2. En Supabase, crea la tabla `documents` con pgvector y las tablas `estudiantes`, `chats` y `mensajes`.
3. En Drive, apunta el workflow 1 a tu carpeta "Input RAG" y ejecútalo para indexar el texto de Matemática 8vo (unidad 2, en `docs/`).
4. En el workflow 2, apunta los nodos de Drive a la planificación microcurricular (un Google Doc; en `docs/` está la copia en .docx) y al documento de reglas del tutor. Activa el workflow y copia la URL del webhook en `VITE_N8N_URL`.
5. Carga los CSV de `data/` en Google Sheets para el cruce con notas y asistencia.

## 8. Equipo

| Integrante | Rol |
|---|---|
| Isabel Torres | Producto, diseño y pitch |
| Elisa Torres | Automatización y construcción |
| Nátali Torres | Datos y documentación |

Ver también: [`PRIOR_WORK.md`](PRIOR_WORK.md) · [`AI_USAGE.md`](AI_USAGE.md) · [`LICENSE`](LICENSE)
