export const STUDENT_CODE_REGEX = /^EST-\d{3}$/;

export function normalizeStudentCode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 7);
}

export function isValidStudentCode(code: string): boolean {
  return STUDENT_CODE_REGEX.test(code.trim().toUpperCase());
}

export function formatRelativeDateEs(isoDate: string, now: Date = new Date()): string {
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "";

  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startTarget = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  const diffDays = Math.round((startToday.getTime() - startTarget.getTime()) / 86_400_000);

  if (diffDays === 0) return "hoy";
  if (diffDays === 1) return "ayer";

  const months = [
    "ene",
    "feb",
    "mar",
    "abr",
    "may",
    "jun",
    "jul",
    "ago",
    "sep",
    "oct",
    "nov",
    "dic",
  ];
  const month = months[parsed.getMonth()] ?? "";
  return `${parsed.getDate()} ${month}`;
}

export interface MathSymbolItem {
  id: string;
  display: string;
  label: string;
  insert: string;
  /** Offset from start of `insert` where cursor should land */
  cursorOffset: number;
}

export interface MathSymbolTab {
  id: "operaciones" | "fracciones" | "geometria" | "conjuntos";
  label: string;
  items: MathSymbolItem[];
}

export const MATH_SYMBOL_TABS: MathSymbolTab[] = [
  {
    id: "operaciones",
    label: "Operaciones",
    items: [
      { id: "plus", display: "+", label: "Insertar signo más", insert: " + ", cursorOffset: 3 },
      { id: "minus", display: "−", label: "Insertar signo menos", insert: " − ", cursorOffset: 3 },
      { id: "times", display: "×", label: "Insertar signo por", insert: " × ", cursorOffset: 3 },
      { id: "div", display: "÷", label: "Insertar signo dividido", insert: " ÷ ", cursorOffset: 3 },
      { id: "pm", display: "±", label: "Insertar más o menos", insert: " ± ", cursorOffset: 3 },
      { id: "eq", display: "=", label: "Insertar signo igual", insert: " = ", cursorOffset: 3 },
      { id: "neq", display: "≠", label: "Insertar diferente de", insert: " ≠ ", cursorOffset: 3 },
      { id: "lt", display: "<", label: "Insertar menor que", insert: " < ", cursorOffset: 3 },
      { id: "gt", display: ">", label: "Insertar mayor que", insert: " > ", cursorOffset: 3 },
      { id: "leq", display: "≤", label: "Insertar menor o igual que", insert: " ≤ ", cursorOffset: 3 },
      { id: "geq", display: "≥", label: "Insertar mayor o igual que", insert: " ≥ ", cursorOffset: 3 },
      { id: "approx", display: "≈", label: "Insertar aproximadamente igual", insert: " ≈ ", cursorOffset: 3 },
    ],
  },
  {
    id: "fracciones",
    label: "Fracciones y raíces",
    items: [
      { id: "frac", display: "□/□", label: "Insertar fracción", insert: "()/()", cursorOffset: 1 },
      { id: "pow", display: "□ⁿ", label: "Insertar potencia", insert: "^()", cursorOffset: 0 },
      { id: "sqrt", display: "√□", label: "Insertar raíz cuadrada", insert: "√()", cursorOffset: 2 },
      { id: "nroot", display: "ⁿ√□", label: "Insertar raíz enésima", insert: "raiz[3]()", cursorOffset: 5 },
      { id: "abs", display: "|□|", label: "Insertar valor absoluto", insert: "||", cursorOffset: 1 },
      { id: "parens", display: "( )", label: "Insertar paréntesis", insert: "()", cursorOffset: 1 },
      { id: "brackets", display: "[ ]", label: "Insertar corchetes", insert: "[]", cursorOffset: 1 },
    ],
  },
  {
    id: "geometria",
    label: "Geometría",
    items: [
      { id: "pi", display: "π", label: "Insertar número pi", insert: "π", cursorOffset: 1 },
      { id: "deg", display: "°", label: "Insertar grados", insert: "°", cursorOffset: 1 },
      { id: "angle", display: "∠", label: "Insertar ángulo", insert: "∠", cursorOffset: 1 },
      { id: "tri", display: "△", label: "Insertar triángulo", insert: "△", cursorOffset: 1 },
      { id: "perp", display: "⊥", label: "Insertar perpendicular", insert: " ⊥ ", cursorOffset: 3 },
      { id: "par", display: "∥", label: "Insertar paralelo", insert: " ∥ ", cursorOffset: 3 },
      { id: "cong", display: "≅", label: "Insertar congruente", insert: " ≅ ", cursorOffset: 3 },
      { id: "sim", display: "∼", label: "Insertar semejante", insert: " ∼ ", cursorOffset: 3 },
    ],
  },
  {
    id: "conjuntos",
    label: "Conjuntos y lógica",
    items: [
      { id: "in", display: "∈", label: "Insertar pertenece a", insert: " ∈ ", cursorOffset: 3 },
      { id: "notin", display: "∉", label: "Insertar no pertenece a", insert: " ∉ ", cursorOffset: 3 },
      { id: "subset", display: "⊂", label: "Insertar subconjunto de", insert: " ⊂ ", cursorOffset: 3 },
      { id: "union", display: "∪", label: "Insertar unión", insert: " ∪ ", cursorOffset: 3 },
      { id: "inter", display: "∩", label: "Insertar intersección", insert: " ∩ ", cursorOffset: 3 },
      { id: "empty", display: "∅", label: "Insertar conjunto vacío", insert: "∅", cursorOffset: 1 },
      { id: "and", display: "∧", label: "Insertar conjunción y", insert: " ∧ ", cursorOffset: 3 },
      { id: "or", display: "∨", label: "Insertar disyunción o", insert: " ∨ ", cursorOffset: 3 },
      { id: "not", display: "¬", label: "Insertar negación", insert: "¬", cursorOffset: 1 },
      { id: "imp", display: "→", label: "Insertar implica", insert: " → ", cursorOffset: 3 },
      { id: "iff", display: "↔", label: "Insertar si y solo si", insert: " ↔ ", cursorOffset: 3 },
    ],
  },
];

const MATH_DETECTION_REGEX =
  /(\([^()]+\)\/\([^()]+\)|\b\d+\/\d+\b|\^[\d(]|√|raiz\[|\|[^|]+\||[×÷±≠≤≥≈π°∠△⊥∥≅∼∈∉⊂∪∩∅∧∨¬→↔]|\\frac|\\sqrt)/;

export function hasMathExpression(text: string): boolean {
  return MATH_DETECTION_REGEX.test(text);
}

const UNICODE_TO_LATEX: Array<[RegExp, string]> = [
  [/−/g, "-"],
  [/×/g, "\\times "],
  [/÷/g, "\\div "],
  [/±/g, "\\pm "],
  [/≠/g, "\\neq "],
  [/≤/g, "\\leq "],
  [/≥/g, "\\geq "],
  [/≈/g, "\\approx "],
  [/π/g, "\\pi "],
  [/°/g, "^{\\circ}"],
  [/∠/g, "\\angle "],
  [/△/g, "\\triangle "],
  [/⊥/g, "\\perp "],
  [/∥/g, "\\parallel "],
  [/≅/g, "\\cong "],
  [/∼/g, "\\sim "],
  [/∈/g, "\\in "],
  [/∉/g, "\\notin "],
  [/⊂/g, "\\subset "],
  [/∪/g, "\\cup "],
  [/∩/g, "\\cap "],
  [/∅/g, "\\emptyset "],
  [/∧/g, "\\land "],
  [/∨/g, "\\lor "],
  [/¬/g, "\\neg "],
  [/→/g, "\\rightarrow "],
  [/↔/g, "\\leftrightarrow "],
];

/**
 * Converts friendly student math notation into LaTeX string for KaTeX preview or n8n payload.
 * Example: "(3)/(4) + 2^(3)" -> "\frac{3}{4} + 2^{3}"
 */
export function friendlyMathToLatex(input: string): string {
  let out = input.trim();
  // Parenthesized fractions: (a)/(b) -> \frac{a}{b}
  out = out.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, "\\frac{$1}{$2}");
  // Simple numeric fractions: 3/4 -> \frac{3}{4}
  out = out.replace(/(^|[\s=+\-(])(-?\d+)\/(\d+)(?=[\s=+\-),.;:!?]|$)/g, "$1\\frac{$2}{$3}");
  // nth root: raiz[n](x) -> \sqrt[n]{x}
  out = out.replace(/raiz\[([^\]]+)\]\(([^()]*)\)/gi, "\\sqrt[$1]{$2}");
  // Square root: √(x) -> \sqrt{x} and √9 -> \sqrt{9}
  out = out.replace(/√\(([^()]*)\)/g, "\\sqrt{$1}");
  out = out.replace(/√(\d+|[a-zA-Z])/g, "\\sqrt{$1}");
  // Powers with parentheses: x^(2) -> x^{2}
  out = out.replace(/\^\(([^()]+)\)/g, "^{$1}");
  // Powers with multi-char exponent: 2^10 -> 2^{10}
  out = out.replace(/\^(-?\d{2,}|-[\da-zA-Z]+)/g, "^{$1}");
  // Absolute value: |x - 3| -> \left|x - 3\right|
  out = out.replace(/\|([^|]+)\|/g, "\\left|$1\\right|");

  for (const [pattern, replacement] of UNICODE_TO_LATEX) {
    out = out.replace(pattern, replacement);
  }
  return out;
}

/**
 * Wraps math-only or mixed student messages with $...$ LaTeX delimiters for display and n8n.
 * If the student already used $...$, preserves it cleanly.
 */
export function formatStudentMessageForSend(rawText: string): string {
  const trimmed = rawText.trim();
  if (!trimmed || !hasMathExpression(trimmed) || trimmed.includes("$")) {
    return trimmed;
  }

  // If the entire message looks primarily mathematical (short, no long Spanish prose), wrap whole expression
  const proseWords = trimmed.match(/[a-záéíóúñ]{4,}/gi) ?? [];
  const filteredProse = proseWords.filter((w) => w.toLowerCase() !== "raiz");
  if (filteredProse.length === 0) {
    return `$${friendlyMathToLatex(trimmed)}$`;
  }

  // Mixed Spanish text + math: convert inline math fragments
  let result = trimmed;
  result = result.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, (_m, a: string, b: string) => {
    return `$\\frac{${a}}{${b}}$`;
  });
  result = result.replace(
    /(^|\s)(-?\d+\/\d+|\d+\^\([^()]+\)|[a-zA-Z]\^\([^()]+\)|\d+\^-?\d+|raiz\[[^\]]+\]\([^()]*\)|√\([^()]*\)|√\d+|\|[^|]+\|)(?=\s|[.,;?!]|$)/g,
    (_m, pre: string, expr: string) => `${pre}$${friendlyMathToLatex(expr)}$`,
  );
  return result;
}