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
} from "./types";

export const DEMO_STUDENT: StudentInfo = {
  codigo: "EST-001",
  nombre: "Estudiante de prueba",
  curso: "8vo EGB",
  paralelo: "A",
};

export const DEMO_SUBJECT: SubjectInfo = {
  id: "matematica-8vo",
  nombre: "Matemática",
  curso: "8vo EGB",
};

const now = Date.now();
const isoAgo = (hours: number) => new Date(now - hours * 3_600_000).toISOString();

export const DEMO_GRAPHICS: Record<string, GraficoContent> = {
  recta_numerica: {
    grafico: "recta_numerica",
    titulo: "Suma de enteros en la recta numérica: -5 + 8",
    descripcion:
      "Recta numérica de -6 a 6 con paso 1. Empieza en el punto -5 y hace un salto de +8 unidades hacia la derecha hasta llegar a 3.",
    datos: {
      min: -6,
      max: 6,
      paso: 1,
      puntos: [
        { valor: -5, etiqueta: "-5" },
        { valor: 3, etiqueta: "3" },
      ],
      saltos: [{ desde: -5, hasta: 3, etiqueta: "+8" }],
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

const GRAPHIC_KEYS = Object.keys(DEMO_GRAPHICS);

export function createInitialDemoChats(): {
  list: ChatSummary[];
  messagesByChat: Record<string, ChatMessage[]>;
} {
  const list: ChatSummary[] = [
    {
      chat_id: "demo-chat-enteros",
      titulo: "Repaso · Suma de números enteros",
      modo: "repaso",
      actualizado_en: isoAgo(1),
    },
    {
      chat_id: "demo-chat-fracciones",
      titulo: "Estudio · Fracciones equivalentes",
      modo: "estudio",
      actualizado_en: isoAgo(26),
    },
    {
      chat_id: "demo-chat-pitagoras",
      titulo: "Actividad · Teorema de Pitágoras",
      modo: "actividad",
      actualizado_en: isoAgo(120),
    },
  ];

  const messagesByChat: Record<string, ChatMessage[]> = {
    "demo-chat-enteros": [
      {
        id: "m-e-1",
        rol: "ecos",
        texto:
          "¡Hola! ¿Qué tema quieres practicar? Te propongo ejercicios y vemos juntos dónde te trabas.",
        fecha: isoAgo(2),
      },
      {
        id: "m-e-2",
        rol: "estudiante",
        texto: "Me confundo cuando sumo un negativo con un positivo, como $-5 + 8$.",
        fecha: isoAgo(1.5),
      },
      {
        id: "m-e-3",
        rol: "ecos",
        texto:
          "Muy buena pregunta. Imagina que estás parado en el $-5$ de la recta numérica.\n\n**¿Hacia qué lado de la recta te mueves cuando sumas un número positivo?**",
        pistas_disponibles: true,
        fecha: isoAgo(1),
      },
    ],
    "demo-chat-fracciones": [
      {
        id: "m-f-1",
        rol: "ecos",
        texto:
          "¡Hola! ¿Qué tema quieres entender hoy? Si tienes una prueba, cuéntame cuándo es y qué temas entran.",
        fecha: isoAgo(27),
      },
      {
        id: "m-f-2",
        rol: "estudiante",
        texto: "Quiero saber por qué $\\frac{1}{2}$ es igual a $\\frac{2}{4}$ y $\\frac{4}{8}$.",
        fecha: isoAgo(26.5),
      },
      {
        id: "m-f-3",
        rol: "ecos",
        texto:
          "Fíjate en el numerador y el denominador de $\\frac{1}{2}$ y $\\frac{2}{4}$.\n\n¿Por qué número tendrías que multiplicar tanto el $1$ como el $2$ para obtener $\\frac{2}{4}$?",
        pistas_disponibles: true,
        pista: {
          tipo: "grafico",
          contenido: DEMO_GRAPHICS["barras_fraccion"]!,
        },
        fecha: isoAgo(26),
      },
    ],
    "demo-chat-pitagoras": [
      {
        id: "m-p-1",
        rol: "ecos",
        texto:
          "¡Hola! Cuéntame qué te pidió tu profe (puedes pegar la consigna) y en qué parte vas. Así te guío paso a paso.",
        fecha: isoAgo(121),
      },
      {
        id: "m-p-2",
        rol: "estudiante",
        texto:
          "Debo hallar la hipotenusa de un triángulo rectángulo con catetos de $3\\text{ cm}$ y $4\\text{ cm}$.",
        fecha: isoAgo(120.5),
      },
      {
        id: "m-p-3",
        rol: "ecos",
        texto:
          "Empecemos recordando la relación del Teorema de Pitágoras: $a^2 + b^2 = c^2$.\n\nSi los catetos son $a = 3$ y $b = 4$, ¿cuánto valen $3^2$ y $4^2$ por separado?",
        pistas_disponibles: true,
        pista: {
          tipo: "grafico",
          contenido: DEMO_GRAPHICS["figura_geometrica"]!,
        },
        fecha: isoAgo(120),
      },
    ],
  };

  return { list, messagesByChat };
}

export function buildDemoReply(message: string, modo: ChatMode): {
  texto: string;
  pistas_disponibles: boolean;
  tituloSugerido: string;
} {
  const lower = message.toLowerCase();
  if (lower.includes("-5") || lower.includes("entero") || lower.includes("negativ")) {
    return {
      texto:
        "Buen punto. En la recta numérica, los números negativos están a la izquierda del $0$ y los positivos a la derecha.\n\n**¿Hacia qué lado de la recta te mueves cuando sumas un número positivo?** Si avanzas $8$ pasos desde $-5$, ¿en qué número caes?",
      pistas_disponibles: true,
      tituloSugerido: "Suma de números enteros",
    };
  }
  if (lower.includes("fracc") || lower.includes("/")) {
    return {
      texto:
        "Para comparar o sumar fracciones, primero revisa si tienen el mismo denominador.\n\nEn tu ejercicio, ¿cuál sería un denominador común que sirva para ambas fracciones?",
      pistas_disponibles: true,
      tituloSugerido: "Fracciones y racionales",
    };
  }
  if (lower.includes("ecuaci") || lower.includes("x") || lower.includes("=")) {
    return {
      texto:
        "Piensa en la ecuación como una balanza en equilibrio: lo que haces en un lado, también lo haces en el otro.\n\n¿Qué término te conviene quitar primero para dejar sola la $x$?",
      pistas_disponibles: true,
      tituloSugerido: "Ecuaciones de primer grado",
    };
  }
  if (lower.includes("pitágoras") || lower.includes("pitagoras") || lower.includes("triángulo") || lower.includes("triangulo")) {
    return {
      texto:
        "Recuerda que la hipotenusa siempre es el lado opuesto al ángulo de $90^\\circ$.\n\nCon la fórmula $a^2 + b^2 = c^2$, ¿qué operación haces después de sumar los cuadrados de los catetos?",
      pistas_disponibles: true,
      tituloSugerido: "Teorema de Pitágoras",
    };
  }
  if (lower.includes("conjunto") || lower.includes("venn") || lower.includes("∩") || lower.includes("∪")) {
    return {
      texto:
        "Revisemos los elementos de cada conjunto.\n\nSi buscas la intersección ($A \\cap B$), ¿estás buscando los elementos que se repiten en ambos o todos juntos?",
      pistas_disponibles: true,
      tituloSugerido: "Operaciones entre conjuntos",
    };
  }
  if (lower.includes("plano") || lower.includes("funci") || lower.includes("par ordenado")) {
    return {
      texto:
        "En un par ordenado $(x, y)$, el primer número se ubica en el eje horizontal y el segundo en el vertical.\n\nSi $x = 2$ en $y = 2x - 1$, ¿qué valor obtienes para $y$?",
      pistas_disponibles: true,
      tituloSugerido: "Plano cartesiano y funciones",
    };
  }

  const prefixMap: Record<ChatMode, string> = {
    estudio: "Estudio",
    actividad: "Actividad",
    repaso: "Repaso",
    ponerse_al_dia: "Al día",
  };
  return {
    texto:
      "Gracias por contarme. Vamos paso a paso sin apresurarnos.\n\n¿Qué parte de este ejercicio ya lograste hacer o qué dato reconoces primero en el enunciado?",
    pistas_disponibles: true,
    tituloSugerido: `${prefixMap[modo]} · Matemática 8vo`,
  };
}

let demoGraphicCursor = 0;

export function buildDemoHint(tipo: HintType, chatId: string): HintPayload {
  if (tipo === "paso_a_paso") {
    return {
      tipo: "paso_a_paso",
      contenido: {
        tarjetas: [
          {
            titulo: "1. Ubica el punto de partida",
            texto: "Encuentra el primer número en la recta numérica. Por ejemplo, $-5$ está cinco lugares a la izquierda del $0$.",
          },
          {
            titulo: "2. Revisa el signo del segundo número",
            texto: "Si sumas un número **positivo** ($+8$), te mueves hacia la **derecha**. Si sumas un negativo, te mueves hacia la **izquierda**.",
          },
          {
            titulo: "3. Cuenta cuántos pasos faltan hasta el 0",
            texto: "Desde $-5$ hasta $0$ usas $5$ pasos. ¿Cuántos de los $8$ pasos te sobran todavía hacia la derecha?",
          },
        ],
      },
    };
  }

  if (tipo === "ejemplo") {
    return {
      tipo: "ejemplo",
      contenido: {
        texto:
          "Probemos con otros números: **$-3 + 7$**\n\n1. Empiezas en $-3$ en la recta numérica.\n2. Como sumas $+7$ (positivo), avanzas $7$ lugares a la derecha.\n3. Con $3$ lugares llegas a $0$, y los $4$ que quedan te llevan a **$+4$**.\n\nAhora aplica esa misma idea a tu ejercicio.",
        grafico: DEMO_GRAPHICS["recta_numerica"]!,
      },
    };
  }

  // tipo === "grafico"
  if (chatId === "demo-chat-enteros") {
    return { tipo: "grafico", contenido: DEMO_GRAPHICS["recta_numerica"]! };
  }
  if (chatId === "demo-chat-fracciones") {
    return { tipo: "grafico", contenido: DEMO_GRAPHICS["barras_fraccion"]! };
  }
  if (chatId === "demo-chat-pitagoras") {
    return { tipo: "grafico", contenido: DEMO_GRAPHICS["figura_geometrica"]! };
  }

  const key = GRAPHIC_KEYS[demoGraphicCursor % GRAPHIC_KEYS.length] ?? "recta_numerica";
  demoGraphicCursor += 1;
  return {
    tipo: "grafico",
    contenido: DEMO_GRAPHICS[key]!,
  };
}

export const DEMO_SESSION_SUMMARY: SessionSummary = {
  trabajaste: ["Suma de números enteros con la recta numérica"],
  reforzar: ["Signos al sumar números negativos"],
};