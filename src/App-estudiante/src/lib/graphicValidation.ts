import { z } from "zod";
import type { GraficoContent } from "./types";

const number = z.number().finite();
const label = z.string().optional();
const style = z.enum(["solido", "punteado", "destacado"]).optional();
const xy = z.object({ x: number, y: number });
const point = xy.extend({ etiqueta: label });
const schemas: Record<string, z.ZodType> = {
  recta_numerica: z.object({
    min: number, max: number, paso: number.positive(),
    puntos: z.array(z.object({ valor: number, etiqueta: label })).optional(),
    saltos: z.array(z.object({ desde: number, hasta: number, etiqueta: label })).optional(),
  }).refine((d) => d.max > d.min),
  barras_fraccion: z.object({
    fracciones: z.array(z.object({
      numerador: number.int().nonnegative(), denominador: number.int().positive().max(24), etiqueta: label,
    }).refine((f) => f.numerador <= f.denominador)).nonempty(),
  }),
  balanza: z.object({
    izquierda: z.string(), derecha: z.string(), relacion: z.enum(["=", "<", ">", "≤", "≥"]),
    pasos: z.array(z.object({ izquierda: z.string(), derecha: z.string(), explicacion: z.string() })).optional(),
  }),
  grafico_estadistico: z.object({
    tipo: z.enum(["barras", "poligono", "circular"]), categorias: z.array(z.string()).nonempty(),
    valores: z.array(number.nonnegative()).nonempty(), eje_x: label, eje_y: label,
  }).refine((d) => d.categorias.length === d.valores.length && (d.tipo !== "circular" || d.valores.some((v) => v > 0))),
  figura_geometrica: z.object({
    puntos: z.array(z.object({ id: z.string(), x: number.min(0).max(10), y: number.min(0).max(10), etiqueta: label })).nonempty(),
    segmentos: z.array(z.object({ de: z.string(), a: z.string(), etiqueta: label, estilo: style })).optional(),
    poligonos: z.array(z.object({ vertices: z.array(z.string()).min(3), relleno: z.enum(["suave", "ninguno"]).optional(), etiqueta: label })).optional(),
    angulos: z.array(z.object({ vertice: z.string(), de: z.string(), a: z.string(), etiqueta: label, recto: z.boolean().optional() })).optional(),
    circunferencias: z.array(z.object({ centro: z.string(), radio: number.positive(), estilo: style })).optional(),
    ejes_simetria: z.array(z.object({ de: xy, a: xy })).optional(),
  }).refine((d) => {
    const ids = new Set(d.puntos.map((p) => p.id));
    return ids.size === d.puntos.length &&
      (d.segmentos ?? []).every((s) => ids.has(s.de) && ids.has(s.a)) &&
      (d.poligonos ?? []).every((p) => p.vertices.every((id) => ids.has(id))) &&
      (d.angulos ?? []).every((a) => ids.has(a.vertice) && ids.has(a.de) && ids.has(a.a)) &&
      (d.circunferencias ?? []).every((c) => ids.has(c.centro));
  }),
  diagrama_venn: z.object({
    universo: z.object({ nombre: z.string(), elementos_fuera: z.array(z.string()).optional() }),
    conjuntos: z.array(z.object({ id: z.string(), nombre: z.string() })).min(2).max(3),
    regiones: z.array(z.object({ en: z.array(z.string()), elementos: z.array(z.string()), sombreada: z.boolean().optional() })).optional(),
  }).refine((d) => {
    const ids = new Set(d.conjuntos.map((c) => c.id));
    return ids.size === d.conjuntos.length && (d.regiones ?? []).every((r) => r.en.every((id) => ids.has(id)));
  }),
  plano_cartesiano: z.object({
    x_min: number, x_max: number, y_min: number, y_max: number,
    puntos: z.array(point).optional(), lineas: z.array(z.object({ puntos: z.array(xy).min(2) })).optional(),
  }).refine((d) => d.x_max > d.x_min && d.y_max > d.y_min),
  organizador: z.object({
    forma: z.enum(["secuencia", "comparacion", "mapa", "arbol"]),
    nodos: z.array(z.object({ id: z.string(), texto: z.string() })).nonempty(),
    conexiones: z.array(z.object({ de: z.string(), a: z.string(), etiqueta: label })).optional(),
  }).refine((d) => {
    const ids = new Set(d.nodos.map((n) => n.id));
    return ids.size === d.nodos.length && (d.conexiones ?? []).every((c) => ids.has(c.de) && ids.has(c.a));
  }),
};

/** Validate before React renders children: a try around JSX creation cannot catch their errors. */
export function hasValidGraphicData(content: GraficoContent): boolean {
  return schemas[content.grafico]?.safeParse(content.datos).success ?? false;
}