import { useId } from "react";
import { MathText } from "@/components/MathText";
import type {
  DiagramaVennDatos,
  FiguraGeometricaDatos,
  OrganizadorDatos,
  PlanoCartesianoDatos,
} from "@/lib/types";

/* 5) FIGURA GEOMÉTRICA (cuadrícula 0-10) */
export function FiguraGeometricaSvg({ datos }: { datos: FiguraGeometricaDatos }) {
  const {
    puntos = [],
    segmentos = [],
    poligonos = [],
    angulos = [],
    circunferencias = [],
    ejes_simetria = [],
  } = datos;
  if (puntos.length === 0 && segmentos.length === 0 && circunferencias.length === 0) return null;

  const size = 380;
  const pad = 34;
  const span = size - pad * 2;
  const toX = (x: number) => pad + (x / 10) * span;
  const toY = (y: number) => size - pad - (y / 10) * span;

  const pointMap = new Map(puntos.map((p) => [p.id, p]));

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto h-auto w-full max-w-sm"
      role="img"
      aria-hidden="true"
    >
      {/* Cuadrícula suave */}
      {Array.from({ length: 11 }).map((_, idx) => {
        const pos = pad + (idx / 10) * span;
        return (
          <g key={idx}>
            <line x1={pos} y1={pad} x2={pos} y2={size - pad} stroke="var(--border)" strokeOpacity="0.45" />
            <line x1={pad} y1={pos} x2={size - pad} y2={pos} stroke="var(--border)" strokeOpacity="0.45" />
          </g>
        );
      })}

      {/* Polígonos con relleno suave */}
      {poligonos.map((poly, idx) => {
        const coords = poly.vertices
          .map((id) => pointMap.get(id))
          .filter((p): p is NonNullable<typeof p> => Boolean(p));
        if (coords.length < 3) return null;
        const ptsStr = coords.map((p) => `${toX(p.x)},${toY(p.y)}`).join(" ");
        const cx = coords.reduce((a, p) => a + toX(p.x), 0) / coords.length;
        const cy = coords.reduce((a, p) => a + toY(p.y), 0) / coords.length;
        return (
          <g key={idx}>
            <polygon
              points={ptsStr}
              fill={poly.relleno === "suave" ? "var(--accent)" : "none"}
              fillOpacity={poly.relleno === "suave" ? 0.35 : 0}
              stroke="var(--primary)"
              strokeWidth="1.5"
            />
            {poly.etiqueta && (
              <text x={cx} y={cy} textAnchor="middle" fontSize="14" fontWeight="600" fill="var(--foreground)">
                {poly.etiqueta}
              </text>
            )}
          </g>
        );
      })}

      {/* Circunferencias */}
      {circunferencias.map((c, idx) => {
        const center = pointMap.get(c.centro);
        if (!center) return null;
        const rPx = (c.radio / 10) * span;
        return (
          <circle
            key={idx}
            cx={toX(center.x)}
            cy={toY(center.y)}
            r={rPx}
            fill="none"
            stroke={c.estilo === "destacado" ? "var(--success-foreground)" : "var(--primary)"}
            strokeWidth={c.estilo === "destacado" ? 3 : 2}
            strokeDasharray={c.estilo === "punteado" ? "6 4" : undefined}
          />
        );
      })}

      {/* Ejes de simetría */}
      {ejes_simetria.map((eje, idx) => (
        <line
          key={idx}
          x1={toX(eje.de.x)}
          y1={toY(eje.de.y)}
          x2={toX(eje.a.x)}
          y2={toY(eje.a.y)}
          stroke="var(--success-foreground)"
          strokeWidth="2"
          strokeDasharray="8 5"
        />
      ))}

      {/* Ángulos */}
      {angulos.map((ang, idx) => {
        const v = pointMap.get(ang.vertice);
        const p1 = pointMap.get(ang.de);
        const p2 = pointMap.get(ang.a);
        if (!v || !p1 || !p2) return null;
        const vx = toX(v.x);
        const vy = toY(v.y);
        const u1x = toX(p1.x) - vx;
        const u1y = toY(p1.y) - vy;
        const u2x = toX(p2.x) - vx;
        const u2y = toY(p2.y) - vy;
        const len1 = Math.hypot(u1x, u1y) || 1;
        const len2 = Math.hypot(u2x, u2y) || 1;
        const n1x = u1x / len1;
        const n1y = u1y / len1;
        const n2x = u2x / len2;
        const n2y = u2y / len2;

        const r = 20;
        const lx = vx + (n1x + n2x) * 20;
        const ly = vy + (n1y + n2y) * 20;

        if (ang.recto) {
          const a1x = vx + n1x * 16;
          const a1y = vy + n1y * 16;
          const a2x = vx + n2x * 16;
          const a2y = vy + n2y * 16;
          const cx = a1x + n2x * 16;
          const cy = a1y + n2y * 16;
          return (
            <g key={idx}>
              <polyline
                points={`${a1x},${a1y} ${cx},${cy} ${a2x},${a2y}`}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="2"
              />
              {ang.etiqueta && (
                <text x={lx + 6} y={ly} fontSize="14" fontWeight="600" fill="var(--primary)">
                  {ang.etiqueta}
                </text>
              )}
            </g>
          );
        }

        const sx = vx + n1x * r;
        const sy = vy + n1y * r;
        const ex = vx + n2x * r;
        const ey = vy + n2y * r;
        return (
          <g key={idx}>
            <path
              d={`M ${sx} ${sy} A ${r} ${r} 0 0 1 ${ex} ${ey}`}
              fill="none"
              stroke="var(--success-foreground)"
              strokeWidth="2"
            />
            {ang.etiqueta && (
              <text x={lx} y={ly} fontSize="14" fontWeight="600" fill="var(--success-foreground)">
                {ang.etiqueta}
              </text>
            )}
          </g>
        );
      })}

      {/* Segmentos */}
      {segmentos.map((seg, idx) => {
        const p1 = pointMap.get(seg.de);
        const p2 = pointMap.get(seg.a);
        if (!p1 || !p2) return null;
        const x1 = toX(p1.x);
        const y1 = toY(p1.y);
        const x2 = toX(p2.x);
        const y2 = toY(p2.y);
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const ox = (-dy / len) * 16;
        const oy = (dx / len) * 16;
        const isHighlight = seg.estilo === "destacado";
        return (
          <g key={idx}>
            <line
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke={isHighlight ? "var(--success-foreground)" : "var(--primary)"}
              strokeWidth={isHighlight ? 3.5 : 2.5}
              strokeDasharray={seg.estilo === "punteado" ? "6 4" : undefined}
            />
            {seg.etiqueta && (
              <text
                x={mx + ox}
                y={my + oy + 4}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill={isHighlight ? "var(--success-foreground)" : "var(--foreground)"}
              >
                {seg.etiqueta}
              </text>
            )}
          </g>
        );
      })}

      {/* Vértices */}
      {puntos.map((p) => {
        const px = toX(p.x);
        const py = toY(p.y);
        return (
          <g key={p.id}>
            <circle cx={px} cy={py} r="5" fill="var(--primary)" />
            {p.etiqueta && (
              <text
                x={px - 10}
                y={py - 10}
                fontSize="15"
                fontWeight="700"
                fill="var(--primary)"
              >
                {p.etiqueta}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

/* 6) DIAGRAMA DE VENN (2 o 3 conjuntos) */
export function DiagramaVennSvg({ datos }: { datos: DiagramaVennDatos }) {
  const { universo, conjuntos = [], regiones = [] } = datos;
  const hatchId = useId();
  if (conjuntos.length < 2 || conjuntos.length > 3) return null;

  const isThree = conjuntos.length === 3;
  const width = 480;
  const height = isThree ? 340 : 260;

  const circles = isThree
    ? [
        { id: conjuntos[0]!.id, nombre: conjuntos[0]!.nombre, cx: 190, cy: 135, r: 86, lx: 118, ly: 72 },
        { id: conjuntos[1]!.id, nombre: conjuntos[1]!.nombre, cx: 290, cy: 135, r: 86, lx: 362, ly: 72 },
        { id: conjuntos[2]!.id, nombre: conjuntos[2]!.nombre, cx: 240, cy: 220, r: 86, lx: 240, ly: 325 },
      ]
    : [
        { id: conjuntos[0]!.id, nombre: conjuntos[0]!.nombre, cx: 185, cy: 138, r: 86, lx: 110, ly: 66 },
        { id: conjuntos[1]!.id, nombre: conjuntos[1]!.nombre, cx: 295, cy: 138, r: 86, lx: 370, ly: 66 },
      ];

  const regionCoords = (en: string[]): { x: number; y: number } => {
    const ids = circles.map((c) => c.id);
    const has = (i: number) => en.includes(ids[i] ?? "");
    if (!isThree) {
      if (has(0) && has(1)) return { x: 240, y: 142 };
      if (has(0)) return { x: 148, y: 142 };
      return { x: 332, y: 142 };
    }
    if (has(0) && has(1) && has(2)) return { x: 240, y: 168 };
    if (has(0) && has(1)) return { x: 240, y: 112 };
    if (has(0) && has(2)) return { x: 194, y: 196 };
    if (has(1) && has(2)) return { x: 286, y: 196 };
    if (has(0)) return { x: 148, y: 120 };
    if (has(1)) return { x: 332, y: 120 };
    return { x: 240, y: 256 };
  };

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="mx-auto h-auto w-full max-w-md"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={hatchId}
          width="8"
          height="8"
          patternUnits="userSpaceOnUse"
          patternTransform="rotate(45)"
        >
          <rect width="8" height="8" fill="var(--accent)" fillOpacity="0.45" />
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--primary)" strokeWidth="1.5" strokeOpacity="0.45" />
        </pattern>
      </defs>

      {/* Rectángulo del universo */}
      <rect
        x="12"
        y="12"
        width={width - 24}
        height={height - 24}
        rx="12"
        fill="var(--card)"
        stroke="var(--foreground)"
        strokeWidth="2"
      />
      <text x="28" y="38" fontSize="16" fontWeight="700" fill="var(--primary)">
        {universo?.nombre ?? "U"}
      </text>

      {/* Sombreado de regiones marcadas */}
      {regiones
        .filter((r) => r.sombreada)
        .map((r, idx) => {
          const pos = regionCoords(r.en);
          return (
            <circle
              key={`shade-${idx}`}
              cx={pos.x}
              cy={pos.y}
              r={r.en.length >= 2 ? 38 : 54}
              fill={`url(#${hatchId})`}
            />
          );
        })}

      {/* Círculos de conjuntos */}
      {circles.map((c, idx) => (
        <g key={c.id}>
          <circle
            cx={c.cx}
            cy={c.cy}
            r={c.r}
            fill="none"
            stroke={idx === 0 ? "var(--primary)" : idx === 1 ? "var(--success-foreground)" : "var(--foreground)"}
            strokeWidth="2.5"
            strokeDasharray={idx === 1 ? "7 4" : idx === 2 ? "3 3" : undefined}
          />
          <text x={c.lx} y={c.ly} textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--primary)">
            {c.nombre}
          </text>
        </g>
      ))}

      {/* Elementos dentro de cada región */}
      {regiones.map((r, idx) => {
        const pos = regionCoords(r.en);
        return (
          <text
            key={`reg-${idx}`}
            x={pos.x}
            y={pos.y}
            textAnchor="middle"
            fontSize="15"
            fontWeight={r.sombreada ? "700" : "600"}
            fill="var(--foreground)"
          >
            {r.elementos.join(", ")}
          </text>
        );
      })}

      {/* Elementos fuera de los conjuntos */}
      {universo?.elementos_fuera && universo.elementos_fuera.length > 0 && (
        <text
          x={width - 28}
          y={height - 26}
          textAnchor="end"
          fontSize="14"
          fontWeight="600"
          fill="var(--muted-foreground)"
        >
          Fuera: {universo.elementos_fuera.join(", ")}
        </text>
      )}
    </svg>
  );
}

/* 7) PLANO CARTESIANO */
export function PlanoCartesianoSvg({ datos }: { datos: PlanoCartesianoDatos }) {
  const { x_min, x_max, y_min, y_max, puntos = [], lineas = [] } = datos;
  const xSpan = x_max - x_min;
  const ySpan = y_max - y_min;
  if (xSpan <= 0 || ySpan <= 0) return null;

  const size = 380;
  const pad = 38;
  const span = size - pad * 2;
  const toX = (x: number) => pad + ((x - x_min) / xSpan) * span;
  const toY = (y: number) => size - pad - ((y - y_min) / ySpan) * span;

  const xTicks: number[] = [];
  for (let x = Math.ceil(x_min); x <= Math.floor(x_max); x += 1) xTicks.push(x);
  const yTicks: number[] = [];
  for (let y = Math.ceil(y_min); y <= Math.floor(y_max); y += 1) yTicks.push(y);

  const originX = toX(0);
  const originY = toY(0);

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto h-auto w-full max-w-sm"
      role="img"
      aria-hidden="true"
    >
      {/* Cuadrícula */}
      {xTicks.map((x) => (
        <line key={`gx-${x}`} x1={toX(x)} y1={pad} x2={toX(x)} y2={size - pad} stroke="var(--border)" strokeOpacity="0.6" />
      ))}
      {yTicks.map((y) => (
        <line key={`gy-${y}`} x1={pad} y1={toY(y)} x2={size - pad} y2={toY(y)} stroke="var(--border)" strokeOpacity="0.6" />
      ))}

      {/* Ejes X e Y */}
      <line x1={pad - 8} y1={originY} x2={size - pad + 10} y2={originY} stroke="var(--foreground)" strokeWidth="2.5" />
      <line x1={originX} y1={pad - 10} x2={originX} y2={size - pad + 8} stroke="var(--foreground)" strokeWidth="2.5" />
      <text x={size - pad + 14} y={originY + 5} fontSize="14" fontWeight="700" fill="var(--primary)">
        x
      </text>
      <text x={originX + 8} y={pad - 10} fontSize="14" fontWeight="700" fill="var(--primary)">
        y
      </text>

      {/* Numeración de ejes */}
      {xTicks
        .filter((x) => x !== 0)
        .map((x) => (
          <text key={`tx-${x}`} x={toX(x)} y={originY + 18} textAnchor="middle" fontSize="13" fill="var(--foreground)">
            {x}
          </text>
        ))}
      {yTicks
        .filter((y) => y !== 0)
        .map((y) => (
          <text key={`ty-${y}`} x={originX - 10} y={toY(y) + 5} textAnchor="end" fontSize="13" fill="var(--foreground)">
            {y}
          </text>
        ))}
      <text x={originX - 10} y={originY + 16} textAnchor="end" fontSize="13" fontWeight="700" fill="var(--primary)">
        0
      </text>

      {/* Líneas */}
      {lineas.map((l, idx) => (
        <polyline
          key={idx}
          fill="none"
          stroke="var(--primary)"
          strokeWidth="2.5"
          points={l.puntos.map((p) => `${toX(p.x)},${toY(p.y)}`).join(" ")}
        />
      ))}

      {/* Puntos con par ordenado */}
      {puntos.map((p, idx) => {
        const px = toX(p.x);
        const py = toY(p.y);
        const label = p.etiqueta ?? `(${p.x}, ${p.y})`;
        return (
          <g key={idx}>
            <circle cx={px} cy={py} r="6" fill="var(--success)" stroke="var(--foreground)" strokeWidth="2" />
            <text x={px + 9} y={py - 8} fontSize="13" fontWeight="700" fill="var(--primary)">
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* 8) ORGANIZADOR (secuencia, comparacion, mapa, arbol) */
export function OrganizadorView({ datos }: { datos: OrganizadorDatos }) {
  const { forma, nodos = [], conexiones = [] } = datos;
  if (nodos.length === 0) return null;

  if (forma === "secuencia") {
    return (
      <ol className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center">
        {nodos.map((n, idx) => (
          <li key={n.id} className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center">
            <div className="rounded-xl border border-ecos-bubble-border bg-card px-3.5 py-2.5 text-sm font-medium text-foreground shadow-2xs">
              <MathText content={n.texto} inline />
            </div>
            {idx < nodos.length - 1 && (
              <span className="self-center text-base font-bold text-primary" aria-hidden="true">
                <span className="sm:hidden">↓</span>
                <span className="hidden sm:inline">→</span>
              </span>
            )}
          </li>
        ))}
      </ol>
    );
  }

  if (forma === "comparacion") {
    const half = Math.ceil(nodos.length / 2);
    const leftCol = nodos.slice(0, half);
    const rightCol = nodos.slice(half);
    return (
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm">
          <tbody>
            {leftCol.map((item, idx) => (
              <tr key={item.id} className="border-b border-border">
                <td className="w-1/2 border-r border-border bg-card p-3 align-top">
                  <MathText content={item.texto} inline />
                </td>
                <td className="w-1/2 bg-card p-3 align-top">
                  {rightCol[idx] ? <MathText content={rightCol[idx]!.texto} inline /> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (forma === "mapa") {
    const root = nodos[0]!;
    const branches = nodos.slice(1);
    return (
      <div className="space-y-3">
        <div className="mx-auto max-w-xs rounded-xl bg-primary px-4 py-2.5 text-center text-base font-semibold text-primary-foreground">
          <MathText content={root.texto} inline />
        </div>
        <ul className="grid gap-2.5 sm:grid-cols-2">
          {branches.map((b) => {
            const conn = conexiones.find((c) => c.a === b.id);
            return (
              <li
                key={b.id}
                className="rounded-xl border border-ecos-bubble-border bg-card p-3 text-sm text-foreground"
              >
                {conn?.etiqueta && (
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">
                    {conn.etiqueta}
                  </p>
                )}
                <MathText content={b.texto} inline />
              </li>
            );
          })}
        </ul>
      </div>
    );
  }

  // arbol (diagrama de árbol de probabilidad de izquierda a derecha)
  const nodeMap = new Map(nodos.map((n) => [n.id, n]));
  const childrenByParent = new Map<string, Array<{ to: string; etiqueta?: string }>>();
  const childIds = new Set<string>();
  for (const c of conexiones) {
    const list = childrenByParent.get(c.de) ?? [];
    list.push(c.etiqueta ? { to: c.a, etiqueta: c.etiqueta } : { to: c.a });
    childrenByParent.set(c.de, list);
    childIds.add(c.a);
  }
  const root = nodos.find((n) => !childIds.has(n.id)) ?? nodos[0]!;

  const renderBranch = (id: string, depth: number) => {
    const node = nodeMap.get(id);
    if (!node || depth > 4) return null;
    const kids = childrenByParent.get(id) ?? [];
    return (
      <div key={id} className="flex items-center gap-3">
        <div className="shrink-0 rounded-xl border border-ecos-bubble-border bg-card px-3 py-2 text-sm font-medium text-foreground">
          <MathText content={node.texto} inline />
        </div>
        {kids.length > 0 && (
          <div className="flex flex-col gap-2 border-l-2 border-primary/40 pl-3">
            {kids.map((k) => (
              <div key={k.to} className="flex items-center gap-2">
                {k.etiqueta && (
                  <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-primary">
                    {k.etiqueta}
                  </span>
                )}
                <span className="text-primary" aria-hidden="true">→</span>
                {renderBranch(k.to, depth + 1)}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  return <div className="overflow-x-auto py-1">{renderBranch(root.id, 0)}</div>;
}