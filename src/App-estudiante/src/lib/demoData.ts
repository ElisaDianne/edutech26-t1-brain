import type {
  ChatMessage,
  ChatMode,
  ChatSummary,
  GraficoContent,
  HintPayload,
  HintType,
  SessionSummary,
  StudentInfo,
  SubjectInfo,
  StudentSubject,
} from "./types";

export const DEMO_STUDENT: StudentInfo = {
  codigo: "EST-001",
  nombre: "Diego Guerrero Delgado",
  curso: "8vo grado",
  paralelo: "A",
  colegio: "Colegio Gotitas del Saber",
};

export const DEMO_SUBJECT: SubjectInfo = {
  id: "matematica-8vo",
  nombre: "Matemática",
  curso: "8vo grado",
};

export const DEMO_SUBJECTS: StudentSubject[] = [
  { id: "ingles-8vo", nombre: "Inglés" },
  { id: "lengua-8vo", nombre: "Lengua" },
  { id: "matematica-8vo", nombre: "Matemática" },
  { id: "ciencias-naturales-8vo", nombre: "Ciencias Naturales" },
  { id: "estudios-sociales-8vo", nombre: "Estudios Sociales" },
  { id: "cultura-arte-8vo", nombre: "Cultura y Arte" },
];

const now = Date.now();
const isoAgo = (hours: number) => new Date(now - hours * 3_600_000).toISOString();

export const DEMO_GRAPHICS: Record<string, GraficoContent> = {
  recta_numerica: {
    grafico: "recta_numerica",
    titulo: "Signos de los números enteros",
    descripcion:
      "Recta numérica de -6 a 6. Los negativos están a la izquierda del cero; los positivos, a la derecha. Observa -2, 0 y 2.",
    datos: {
      min: -6,
      max: 6,
      paso: 1,
      puntos: [
        { valor: -2, etiqueta: "-2" },
        { valor: 0, etiqueta: "0" },
        { valor: 2, etiqueta: "2" },
      ],
      saltos: [],
    },
  },
  barras_fraccion: {
    grafico: "barras_fraccion",
    titulo: "Fracciones equivalentes: 1/2, 2/4 y 4/8",
    descripcion:
      "Tres barras del mismo tamaño apiladas: 1/2 tiene 1 de 2 partes sombreadas, 2/4 tiene 2 de 4 partes y 4/8 tiene 4 de 8 partes; todas cubren exactamente la mitad.",
    datos: {
      fracciones: [
        { numerador: 1, denominador: 2, etiqueta: "1/2" },
        { numerador: 2, denominador: 4, etiqueta: "2/4" },
        { numerador: 4, denominador: 8, etiqueta: "4/8" },
      ],
    },
  },
  balanza: {
    grafico: "balanza",
    titulo: "Ecuación en equilibrio: 2x + 3 = 11",
    descripcion:
      "Balanza equilibrada con 2x + 3 en el platillo izquierdo y 11 en el derecho. Al restar 3 en ambos lados queda 2x = 8, y al dividir para 2 queda x = 4.",
    datos: {
      izquierda: "2x + 3",
      derecha: "11",
      relacion: "=",
      pasos: [
        {
          izquierda: "2x + 3",
          derecha: "11",
          explicacion: "La balanza está en equilibrio: ambos platillos pesan lo mismo.",
        },
        {
          izquierda: "2x",
          derecha: "8",
          explicacion: "Quitamos $3$ en ambos platillos para mantener el equilibrio.",
        },
        {
          izquierda: "x",
          derecha: "4",
          explicacion: "Dividimos ambos lados para $2$ y descubrimos el valor de $x$.",
        },
      ],
    },
  },
  grafico_estadistico: {
    grafico: "grafico_estadistico",
    titulo: "Frecuencia de notas en la lección de 8vo A",
    descripcion:
      "Gráfico de barras de notas: 7 tiene frecuencia 4, 8 tiene frecuencia 9, 9 tiene frecuencia 11 y 10 tiene frecuencia 6.",
    datos: {
      tipo: "barras",
      categorias: ["7", "8", "9", "10"],
      valores: [4, 9, 11, 6],
      eje_x: "Calificación",
      eje_y: "Estudiantes",
    },
  },
  figura_geometrica: {
    grafico: "figura_geometrica",
    titulo: "Triángulo rectángulo para el Teorema de Pitágoras",
    descripcion:
      "Triángulo rectángulo ABC con ángulo recto en A. Cateto AB mide 3 cm, cateto AC mide 4 cm y la hipotenusa BC es c.",
    datos: {
      puntos: [
        { id: "A", x: 2, y: 2, etiqueta: "A" },
        { id: "B", x: 2, y: 7, etiqueta: "B" },
        { id: "C", x: 8, y: 2, etiqueta: "C" },
      ],
      segmentos: [
        { de: "A", a: "B", etiqueta: "a = 3 cm", estilo: "solido" },
        { de: "A", a: "C", etiqueta: "b = 4 cm", estilo: "solido" },
        { de: "B", a: "C", etiqueta: "c = ?", estilo: "destacado" },
      ],
      poligonos: [{ vertices: ["A", "B", "C"], relleno: "suave" }],
      angulos: [{ vertice: "A", de: "B", a: "C", recto: true, etiqueta: "90°" }],
    },
  },
  diagrama_venn: {
    grafico: "diagrama_venn",
    titulo: "Intersección de conjuntos A ∩ B",
    descripcion:
      "Conjunto universo U. El conjunto A contiene {1, 2, 3, 4} y B contiene {3, 4, 5, 6}. La intersección A ∩ B está sombreada y tiene los elementos 3 y 4. Fuera están 7 y 8.",
    datos: {
      universo: { nombre: "U", elementos_fuera: ["7", "8"] },
      conjuntos: [
        { id: "A", nombre: "A" },
        { id: "B", nombre: "B" },
      ],
      regiones: [
        { en: ["A"], elementos: ["1", "2"], sombreada: false },
        { en: ["A", "B"], elementos: ["3", "4"], sombreada: true },
        { en: ["B"], elementos: ["5", "6"], sombreada: false },
      ],
    },
  },
  plano_cartesiano: {
    grafico: "plano_cartesiano",
    titulo: "Relación lineal y = 2x - 1 en el plano cartesiano",
    descripcion:
      "Plano cartesiano de -4 a 4 en ambos ejes, con los puntos (-1, -3), (0, -1), (1, 1) y (2, 3) unidos por una recta.",
    datos: {
      x_min: -4,
      x_max: 4,
      y_min: -4,
      y_max: 4,
      puntos: [
        { x: -1, y: -3, etiqueta: "(-1, -3)" },
        { x: 0, y: -1, etiqueta: "(0, -1)" },
        { x: 1, y: 1, etiqueta: "(1, 1)" },
        { x: 2, y: 3, etiqueta: "(2, 3)" },
      ],
      lineas: [
        {
          puntos: [
            { x: -1, y: -3 },
            { x: 2, y: 3 },
          ],
        },
      ],
    },
  },
  organizador: {
    grafico: "organizador",
    titulo: "Jerarquía de operaciones combinadas",
    descripcion:
      "Secuencia de cuatro pasos: 1) Paréntesis y corchetes, 2) Potencias y raíces, 3) Multiplicación y división de izquierda a derecha, 4) Sumas y restas de izquierda a derecha.",
    datos: {
      forma: "secuencia",
      nodos: [
        { id: "1", texto: "1. Paréntesis $( )$, $[ ]$" },
        { id: "2", texto: "2. Potencias y raíces $a^n$, $\\sqrt{a}$" },
        { id: "3", texto: "3. Multiplicación y división" },
        { id: "4", texto: "4. Sumas y restas" },
      ],
      conexiones: [
        { de: "1", a: "2" },
        { de: "2", a: "3" },
        { de: "3", a: "4" },
      ],
    },
  },
};

export function createInitialDemoChats(): {
  list: ChatSummary[];
  messagesByChat: Record<string, ChatMessage[]>;
} {
  const list: ChatSummary[] = [
    {
      chat_id: "demo-potencias",
      titulo: "Potencias de números enteros",
      modo: "repaso",
      materias: ["matematica-8vo"],
      actualizado_en: isoAgo(1),
    },
    {
      chat_id: "demo-ecuaciones",
      titulo: "Ecuaciones con números enteros",
      modo: "estudio",
      materias: ["matematica-8vo"],
      actualizado_en: isoAgo(26),
    },
    {
      chat_id: "demo-frecuencias",
      titulo: "Tabla de frecuencias del curso",
      modo: "actividad",
      materias: ["matematica-8vo", "estudios-sociales-8vo"],
      actualizado_en: isoAgo(48),
    },
    {
      chat_id: "demo-general",
      titulo: "Dudas de la semana",
      modo: "general",
      materias: ["matematica-8vo"],
      actualizado_en: isoAgo(72),
    },
  ];
  const prompts = [
    "¿Cómo sé el signo de $(-2)^3$?",
    "¿Cómo empiezo con $2x + 3 = 11$?",
    "¿Cómo organizo las frecuencias del curso?",
    "Quiero repasar potencias y raíces.",
  ];
  const messagesByChat: Record<string, ChatMessage[]> = {};
  list.forEach((chat, index) => {
    const text = prompts[index] ?? prompts[0] ?? "Quiero repasar potencias.";
    const reply = buildDemoReply(text, chat.modo);
    const graphic =
      DEMO_GRAPHICS[
        index === 1 ? "balanza" : index === 2 ? "grafico_estadistico" : "recta_numerica"
      ];
    messagesByChat[chat.chat_id] = [
      { id: `${chat.chat_id}-student`, rol: "estudiante", texto: text, fecha: chat.actualizado_en },
      {
        id: `${chat.chat_id}-ecos`,
        rol: "ecos",
        texto: reply.texto,
        pistas_disponibles: true,
        fecha: chat.actualizado_en,
        ...(graphic ? { pista: { tipo: "grafico" as const, contenido: graphic } } : {}),
      },
    ];
  });
  return { list, messagesByChat };
}

export function buildDemoReply(
  message: string,
  modo: ChatMode,
): { texto: string; pistas_disponibles: boolean; tituloSugerido: string } {
  const lower = message.toLowerCase();
  if (/frecuenc|tabla|estadíst|estadist/.test(lower))
    return {
      texto:
        "Primero cuenta cuántas veces aparece cada dato. Esa cantidad es su **frecuencia**.\n\n¿Qué categorías necesitas en tu tabla? ¿Cómo comprobarías que la suma de las frecuencias corresponde a todos los estudiantes?",
      pistas_disponibles: true,
      tituloSugerido: "Tabla de frecuencias del curso",
    };
  if (/ecuaci|inecuaci|[=<>]|\bx\b/.test(lower))
    return {
      texto:
        "Piensa en la ecuación como una **balanza**: debes hacer lo mismo en ambos lados.\n\nEn $2x + 3 = 11$, ¿qué operación te ayudaría a quitar el $+3$ sin perder el equilibrio? Si fuera una inecuación, ¿qué cambiaría al multiplicar por un negativo?",
      pistas_disponibles: true,
      tituloSugerido: "Ecuaciones con números enteros",
    };
  if (/raíz|raiz|radic|sqrt|√/.test(lower))
    return {
      texto:
        "Una raíz deshace una potencia. Para pensar en $\\sqrt{36}$, busca un número que multiplicado por sí mismo dé $36$.\n\n¿Qué números probarías primero? ¿Qué diferencia hay entre una raíz cuadrada y una cúbica?",
      pistas_disponibles: true,
      tituloSugerido: "Radicación con enteros",
    };
  return {
    texto:
      "Vamos a escribir $(-2)^3$ como $(-2) \\times (-2) \\times (-2)$.\n\n**¿Qué pasa con el signo cuando multiplicas un número negativo un número impar de veces?** Empieza con los dos primeros factores: ¿qué signo obtienes? ¿Y al multiplicar por el tercero?",
    pistas_disponibles: true,
    tituloSugerido: modo === "general" ? "Dudas de la semana" : "Potencias de números enteros",
  };
}

export function buildDemoHint(tipo: HintType, chatId: string): HintPayload {
  if (tipo === "paso_a_paso")
    return {
      tipo,
      contenido: {
        tarjetas: [
          {
            titulo: "1. Identifica base y exponente",
            texto: "En $(-2)^3$, la base es $-2$. ¿Cuántas veces debes multiplicarla por sí misma?",
          },
          {
            titulo: "2. Agrupa dos factores",
            texto:
              "Multiplica primero $(-2) \\times (-2)$. ¿Qué signo tiene el producto de dos negativos?",
          },
          {
            titulo: "3. Revisa el factor restante",
            texto:
              "Ahora queda un factor negativo más. ¿Cómo cambia el signo del producto? Comprueba si el exponente es par o impar.",
          },
        ],
      },
    };
  if (tipo === "ejemplo")
    return {
      tipo,
      contenido: {
        texto:
          "Con otros datos: $(-3)^2 = (-3) \\times (-3)$. Hay **dos** factores negativos, por eso el producto es positivo. ¿Qué pasaría si añadieras un tercer factor negativo?",
      },
    };
  const key = chatId.includes("ecuacion")
    ? "balanza"
    : chatId.includes("frecuencia")
      ? "grafico_estadistico"
      : "recta_numerica";
  const graphic = DEMO_GRAPHICS[key];
  if (!graphic) return { tipo: "ejemplo", contenido: { texto: "Revisa el signo de cada factor." } };
  return { tipo: "grafico", contenido: graphic };
}

export const DEMO_SESSION_SUMMARY: SessionSummary = {
  trabajaste: ["Potencias de números enteros con base negativa"],
  reforzar: ["El signo cuando el exponente es impar"],
};
