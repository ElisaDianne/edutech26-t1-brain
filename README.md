# [Nombre del proyecto] · Asistente de aprendizaje con señales para el docente

**Hackathon EduTech Eight Academy by n8n 2026 · Track 1: Problemáticas de la educación · Categoría Open**
Equipo Brain: Isabel Torres, Elisa Torres, Nátali Torres

> Un asistente que acompaña al estudiante a aprender (no le hace la tarea) y le dice al docente **dónde intervenir**, sin que tenga que leer los chats de sus estudiantes.

---

## 1. Problema

Los estudiantes de colegio ya usan IA para sus tareas, pero la usan para obtener la respuesta, no para aprender. El docente no sabe quién entendió y quién solo copió, ni en qué tema se traba cada estudiante, hasta que llega una evaluación y ya es tarde para reforzar.

Hoy el docente tiene dos opciones, y ninguna funciona:

- **Prohibir la IA**, que el estudiante igual usa en casa.
- **Usar plataformas de tutoría con IA** (Flint, Khanmigo, MagicSchool, SchoolAI), cuya vista para el docente se queda en "leer los chats": no tiene tiempo para eso, implica vigilar conversaciones de menores y no le dice qué hacer. Además están pensadas para EE. UU.: no conocen el currículo ecuatoriano por destrezas ni la Ley Orgánica de Protección de Datos Personales (LOPDP).

**El problema que atacamos:** el docente no tiene señales a tiempo de en qué destreza se traba cada estudiante, y el estudiante no tiene un acompañamiento fuera de clase que lo haga pensar en vez de darle la respuesta.

### Evidencia de campo

Encuestas propias en Tally (cifras al 27 nov 2026):

| Fuente | Respuestas | Hallazgo principal |
|---|---|---|
| Estudiantes de colegio | 37 | [completar: % que usa IA para tareas y para qué] |
| Docentes | 11 | [completar: % que no sabe si el estudiante aprendió o copió / tiempo disponible para revisar] |
| Coordinación académica | 2 | Orientan el diseño (no se citan por privacidad) |

- **Entrevista a Benjamin Sheridan**, Director of Strategic Initiatives and Educational Innovation, Academia Cotopaxi: [completar con la cita autorizada].
- **Panel de rectores, Forbes Future Ed (26 nov 2026):** el uso de IA que reemplaza el aprendizaje fue una preocupación central de los rectores; de ahí surgió la pregunta que guía este proyecto.
- **Investigación:** usar un LLM para producir el trabajo reduce el compromiso cognitivo y el recuerdo de lo hecho (MIT Media Lab, *Your Brain on ChatGPT*, 2025, preprint). Recordar y explicar con las propias palabras retiene más que releer (práctica de recuperación).

## 2. Usuario

### Usuario principal: el docente

**María, docente de Matemática de 8vo EGB** en un colegio privado de Quito. Tiene dos paralelos, unos 60 estudiantes. Planifica por destrezas como pide el Ministerio de Educación y sube su planificación al Drive del colegio. No tiene tiempo para leer conversaciones de sus estudiantes con una IA. Necesita saber **qué destreza reforzar, con quién y cuándo**, antes de la evaluación.

### Usuario secundario: el estudiante

**Mateo, 12 años, 8vo EGB.** Hace tareas en casa, a veces faltó a la clase del tema y no tiene a quién preguntar. Hoy usa ChatGPT para salir del paso. Necesita alguien que lo guíe paso a paso, en su lenguaje, con el material de su clase, sin juzgarlo.

### Lo que no vamos a resolver

- Planificar clases ni generar informes de planificación para el docente.
- Calificar automáticamente ni detectar plagio.
- Integración técnica con RunaChay, Idukay u otras plataformas: el asistente se comparte como **un enlace por materia**, que funciona en cualquiera de ellas.
- Login propio, app móvil nativa ni voz.
- Prometer que suben las notas: el impacto se mide en aprendizaje (destrezas logradas), no en calificaciones.

## 3. Solución

**Para el estudiante:** un tutor socrático que trabaja con el material de su materia (RAG con el texto y la planificación curricular). Da pistas escalonadas y nunca la respuesta del ejercicio asignado; tras tres pistas sin avance muestra un ejemplo resuelto paralelo; pide el proceso, no solo el resultado, y revisa paso a paso dónde se equivocó; cuando cree que el estudiante entendió, hace una pregunta de refuerzo. Si la duda está fuera del material, responde "pregúntale a tu profe" y lo registra.

**Para el docente:** no lee chats, recibe **señales**.

1. Al terminar cada sesión se guarda un resumen estructurado (no el chat): destreza trabajada, fortalezas, áreas de mejora.
2. Un **informe vivo en Google Sheets por unidad y destreza** se actualiza solo: quién la logró y quién aún no.
3. Una **alerta por correo** cruza la señal del asistente con **notas y asistencia** (por ejemplo: no comprende el tema de una unidad en la que faltó dos clases) y sugiere una acción.
4. Solo si el docente **confirma** la alerta, recibe el chat completo y un resumen para reenviar al DECE o a quien corresponda.

**Hecho para Ecuador:** destrezas del currículo nacional, datos del colegio en la cuenta del colegio y diseño conforme a la LOPDP.

## 4. Arquitectura propuesta

![Arquitectura](docs/arquitectura.png)

```mermaid
flowchart LR
    E[Estudiante] -->|enlace de la materia + código EST-###| L[Interfaz del estudiante<br/>Lovable]
    L -->|webhook HTTPS| N[n8n autoalojado<br/>Coolify]

    subgraph IA y datos
      O[OpenAI GPT<br/>tutor socrático + resumen de sesión]
      V[(Supabase pgvector<br/>material curricular indexado)]
      S[(Google Sheets<br/>dataset del colegio + informes)]
    end

    D[Drive del colegio<br/>texto de la materia + planificación PCA/PUD] -->|indexación| N
    N --> V
    N <--> O
    N <--> S
    N -->|alerta HTML con confirmar / descartar| C[Correo del docente]
    C -->|confirma| N
    N -->|chat completo + resumen| C
    S -->|informe vivo por unidad y destreza| P[Docente]
```

### Flujo principal (el que se muestra en la demo)

1. El estudiante abre el enlace de la materia, entra con su código y trabaja con el tutor.
2. Cada mensaje va de Lovable a un webhook de n8n; n8n busca el fragmento relevante del material en Supabase y llama a GPT con las reglas del tutor.
3. Al pulsar "Terminar sesión" (o tras 15 minutos de inactividad), n8n genera el resumen estructurado y actualiza la fila del estudiante en el Sheets de la unidad.
4. n8n cruza el estado de la destreza con notas y asistencia del dataset; si hay coincidencia de riesgo, envía la alerta por correo.
5. El docente confirma la alerta y recibe el reporte con el resumen y el chat.

### Componentes

| Capa | Herramienta | Uso |
|---|---|---|
| Interfaz del estudiante | Lovable (código en `src/`) | Chat; nunca contiene claves |
| Automatización | n8n autoalojado en Coolify (workflows en `n8n/`) | Orquesta tutor, resúmenes, informes y alertas |
| IA | OpenAI GPT | Tutor y resumen de sesión |
| Base vectorial | Supabase (pgvector), solo accesible desde n8n | Material curricular para el RAG |
| Datos e informes | Google Sheets | Dataset sintético del evento e informe por destreza |
| Notificaciones | Correo HTML desde n8n | Alertas al docente |

### Límites y qué pasa si falla

- **Fuera del material:** el asistente no inventa; deriva al docente y lo registra como vacío de contenido.
- **Intentos de manipulación** ("dame la respuesta", "ignora tus reglas"): las reglas no cambian.
- **Malestar emocional:** respuesta cuidadosa, sin hacer de consejero, y alerta al docente o DECE.
- **Toda acción sobre un estudiante la decide una persona:** la IA sugiere, el docente confirma.
- Si GPT o n8n no responden, el estudiante ve un mensaje claro y la sesión no se registra a medias.

## 5. Datos y protección de datos

- **Todos los datos de este repositorio son sintéticos** (dataset ficticio del evento, 240 estudiantes). Ver [`data/README.md`](data/README.md).
- En una implementación real: el **colegio es el responsable** del tratamiento y Brain el **encargado**, con contrato; los datos viven en la cuenta de Google del colegio.
- Datos de menores: aviso y consentimiento del representante; las necesidades educativas especiales se tratan como **datos sensibles** (solo ajustan el formato de las explicaciones y nunca se mencionan al estudiante).
- Proveedores en el exterior (OpenAI, Supabase) declarados como transferencia internacional.
- El docente ve datos agregados, no chats, salvo alerta confirmada.

## 6. Cómo ejecutarlo

> Se completa para el checkpoint 2.

1. Copiar `.env.example` a `.env` y llenar las variables.
2. Importar los workflows de `n8n/` en cualquier instancia de n8n y configurar las credenciales.
3. Cargar los CSV de `data/` en Google Sheets.
4. [Pasos de Lovable y de indexación del material]

## 7. Equipo

| Integrante | Rol |
|---|---|
| Isabel Torres | [Producto / diseño / Pitch] |
| Elisa Torres | [Automatización / Construcción] |
| Nátali Torres | [Datos / documentación] |

Ver también: [`PRIOR_WORK.md`](PRIOR_WORK.md) · [`AI_USAGE.md`](AI_USAGE.md) · [`LICENSE`](LICENSE)
