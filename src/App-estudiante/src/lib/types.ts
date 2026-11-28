import { z } from "zod";

export type ChatMode = "general" | "estudio" | "actividad" | "repaso" | "ponerse_al_dia";

export const CHAT_MODE_META: Record<
  ChatMode,
  {
    label: string;
    cardTitle: string;
    cardDescription: string;
    welcomeMessage: string;
    placeholder: string;
  }
> = {
  general: {
    label: "General",
    cardTitle: "General",
    cardDescription: "",
    welcomeMessage: "",
    placeholder: "Pregunta a Ecos Tutor",
  },
  estudio: {
    label: "Estudiar",
    cardTitle: "Estudiar un tema",
    cardDescription: "Entiende un tema o prepárate para una prueba.",
    welcomeMessage:
      "¡Hola! ¿Qué tema quieres entender hoy? Si tienes una prueba, cuéntame cuándo es y qué temas entran.",
    placeholder: "¿Qué tema quieres entender?",
  },
  actividad: {
    label: "Hacer actividad o proyecto",
    cardTitle: "Hacer una actividad o proyecto",
    cardDescription: "Avanza en una tarea o proyecto con guía paso a paso.",
    welcomeMessage:
      "¡Hola! Cuéntame qué te pidió tu profe (puedes pegar la consigna) y en qué parte vas. Así te guío paso a paso.",
    placeholder: "Cuéntame qué te pidió tu profe o pega la consigna",
  },
  repaso: {
    label: "Repasar o reforzar",
    cardTitle: "Repasar o reforzar",
    cardDescription: "Practica lo que ya viste y te cuesta.",
    welcomeMessage:
      "¡Hola! ¿Qué tema quieres practicar? Te propongo ejercicios y vemos juntos dónde te trabas.",
    placeholder: "¿Qué tema quieres practicar?",
  },
  ponerse_al_dia: {
    label: "Ponerme al día",
    cardTitle: "Ponerme al día",
    cardDescription: "Me perdí una clase y quiero saber qué se vio.",
    welcomeMessage:
      "¡Hola! ¿Qué clase o tema te perdiste? Si sabes la fecha, dímela y te cuento qué se vio.",
    placeholder: "¿Qué clase o tema te perdiste?",
  },
};

export const chatModeSchema = z.enum([
  "general",
  "estudio",
  "actividad",
  "repaso",
  "ponerse_al_dia",
]);

export interface StudentInfo {
  codigo: string;
  nombre: string;
  curso: string;
  paralelo: string;
  colegio?: string;
}

export interface StudentSubject {
  id: string;
  nombre: string;
}

export interface SubjectInfo {
  id: string;
  nombre: string;
  curso: string;
}

export interface ChatSummary {
  chat_id: string;
  titulo: string;
  modo: ChatMode;
  actualizado_en: string;
  materias: string[];
}

export type HintType = "paso_a_paso" | "grafico" | "ejemplo";

export interface FlashcardItem {
  titulo: string;
  texto: string;
}

export interface PasoAPasoContent {
  tarjetas: FlashcardItem[];
}

export interface RectaNumericaDatos {
  min: number;
  max: number;
  paso: number;
  puntos: Array<{ valor: number; etiqueta?: string }>;
  saltos: Array<{ desde: number; hasta: number; etiqueta?: string }>;
}

export interface BarrasFraccionDatos {
  fracciones: Array<{ numerador: number; denominador: number; etiqueta?: string }>;
}

export interface BalanzaDatos {
  izquierda: string;
  derecha: string;
  relacion: "=" | "<" | ">" | "≤" | "≥";
  pasos?: Array<{ izquierda: string; derecha: string; explicacion: string }>;
}

export interface GraficoEstadisticoDatos {
  tipo: "barras" | "poligono" | "circular";
  categorias: string[];
  valores: number[];
  eje_x?: string;
  eje_y?: string;
}

export interface FiguraGeometricaDatos {
  puntos: Array<{ id: string; x: number; y: number; etiqueta?: string }>;
  segmentos: Array<{
    de: string;
    a: string;
    etiqueta?: string;
    estilo?: "solido" | "punteado" | "destacado";
  }>;
  poligonos?: Array<{
    vertices: string[];
    relleno?: "suave" | "ninguno";
    etiqueta?: string;
  }>;
  angulos?: Array<{
    vertice: string;
    de: string;
    a: string;
    etiqueta?: string;
    recto?: boolean;
  }>;
  circunferencias?: Array<{
    centro: string;
    radio: number;
    estilo?: "solido" | "punteado" | "destacado";
  }>;
  ejes_simetria?: Array<{
    de: { x: number; y: number };
    a: { x: number; y: number };
  }>;
}

export interface DiagramaVennDatos {
  universo: { nombre: string; elementos_fuera?: string[] };
  conjuntos: Array<{ id: string; nombre: string }>;
  regiones: Array<{ en: string[]; elementos: string[]; sombreada?: boolean }>;
}

export interface PlanoCartesianoDatos {
  x_min: number;
  x_max: number;
  y_min: number;
  y_max: number;
  puntos: Array<{ x: number; y: number; etiqueta?: string }>;
  lineas?: Array<{ puntos: Array<{ x: number; y: number }> }>;
}

export interface OrganizadorDatos {
  forma: "secuencia" | "comparacion" | "mapa" | "arbol";
  nodos: Array<{ id: string; texto: string }>;
  conexiones: Array<{ de: string; a: string; etiqueta?: string }>;
}

export type GraphicType =
  | "recta_numerica"
  | "barras_fraccion"
  | "balanza"
  | "grafico_estadistico"
  | "figura_geometrica"
  | "diagrama_venn"
  | "plano_cartesiano"
  | "organizador";

export interface GraficoContent {
  grafico: string;
  titulo: string;
  descripcion: string;
  datos: unknown;
}

export interface EjemploContent {
  texto: string;
  grafico?: GraficoContent | undefined;
}

export type HintPayload =
  | { tipo: "paso_a_paso"; contenido: PasoAPasoContent }
  | { tipo: "grafico"; contenido: GraficoContent }
  | { tipo: "ejemplo"; contenido: EjemploContent };

export interface ChatMessage {
  id: string;
  rol: "estudiante" | "ecos";
  texto: string;
  pistas_disponibles?: boolean;
  pista?: HintPayload;
  pistas?: HintPayload[];
  fecha: string;
  archivos?: string[];
}

export interface SessionSummary {
  trabajaste: string[];
  reforzar: string[];
}

export type CloseReason = "boton" | "inactividad" | "salir" | "cierre_pestana";

export type TextSizeOption = "normal" | "grande" | "muy_grande";

export interface ReadingSettings {
  textSize: TextSizeOption;
  easyFont: boolean;
  wideLineSpacing: boolean;
  highContrast: boolean;
  reduceMotion: boolean;
  theme: "claro" | "oscuro" | "sistema";
}

// Zod schemas for validating n8n responses at runtime
export const validateStudentResponseSchema = z.object({
  valido: z.boolean(),
  estudiante: z
    .object({
      codigo: z.string(),
      nombre: z.string(),
      curso: z.string(),
      paralelo: z.string().default(""),
      colegio: z.string().optional(),
    })
    .optional(),
  materia: z
    .object({
      id: z.string(),
      nombre: z.string(),
      curso: z.string(),
    })
    .optional(),
  materias: z.array(z.object({ id: z.string().min(1), nombre: z.string().min(1) })).optional(),
  aviso_aceptado: z.boolean().optional(),
  error: z.string().optional(),
});

export const okResponseSchema = z.object({
  ok: z.boolean(),
});

export const listChatsResponseSchema = z.object({
  chats: z.array(
    z.object({
      chat_id: z.string(),
      titulo: z.string(),
      modo: chatModeSchema,
      actualizado_en: z.string(),
      materias: z.array(z.string()).default(["matematica-8vo"]),
    }),
  ),
});

export const hintPayloadSchema = z.union([
  z.object({
    tipo: z.literal("paso_a_paso"),
    contenido: z.object({
      tarjetas: z.array(z.object({ titulo: z.string(), texto: z.string() })),
    }),
  }),
  z.object({
    tipo: z.literal("grafico"),
    contenido: z.object({
      grafico: z.string(),
      titulo: z.string(),
      descripcion: z.string(),
      datos: z.unknown(),
    }),
  }),
  z.object({
    tipo: z.literal("ejemplo"),
    contenido: z.object({
      texto: z.string(),
      grafico: z
        .object({
          grafico: z.string(),
          titulo: z.string(),
          descripcion: z.string(),
          datos: z.unknown(),
        })
        .optional(),
    }),
  }),
]);

export const getChatResponseSchema = z.object({
  chat_id: z.string(),
  titulo: z.string(),
  modo: chatModeSchema,
  materias: z.array(z.string()).default(["matematica-8vo"]),
  mensajes: z.array(
    z.object({
      rol: z.enum(["estudiante", "ecos"]),
      texto: z.string(),
      archivos: z.array(z.string()).optional(),
      pistas_disponibles: z.boolean().optional(),
      pista: hintPayloadSchema.optional(),
      fecha: z.string(),
    }),
  ),
});

export const sendMessageResponseSchema = z.object({
  chat_id: z.string(),
  titulo: z.string().optional(),
  respuesta: z.object({
    texto: z.string(),
    pistas_disponibles: z.boolean(),
  }),
});

export const endSessionResponseSchema = z.object({
  resumen: z.object({
    trabajaste: z.array(z.string()),
    reforzar: z.array(z.string()),
  }),
});
