import { useId, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { KatexFormula, MathText } from "@/components/MathText";
import type {
  BalanzaDatos,
  BarrasFraccionDatos,
  GraficoEstadisticoDatos,
  RectaNumericaDatos,
} from "@/lib/types";

/* 1) RECTA NUMÉRICA */
export function RectaNumericaSvg({ datos }: { datos: RectaNumericaDatos }) {
  const { min, max, paso, puntos = [], saltos = [] } = datos;
  const span = max - min;
  if (!Number.isFinite(span) || span <= 0 || !Number.isFinite(paso) || paso <= 0) return null;

  const width = 620;
  const height = 165;
  const padX = 42;
  const axisY = 112;
  const toX = (v: number) => padX + ((v - min) / span) * (width - padX * 2);

  const ticks: number[] = [];
  const maxTicks = 40;
  for (let v = min; v <= max + paso * 0.001 && ticks.length < maxTicks; v += paso) {
    ticks.push(Math.round(v * 1000) / 1000);
  }

  const arrowId = useId();

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full max-w-full"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <marker
          id={arrowId}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--primary)" />
        </marker>
      </defs>

      {/* Eje principal */}
      <line
        x1={padX - 18}
        y1={axisY}
        x2={width - padX + 18}
        y2={axisY}
        stroke="var(--foreground)"
        strokeWidth="2.5"
      />
      <polygon
        points={`${padX - 24},${axisY} ${padX - 14},${axisY - 5} ${padX - 14},${axisY + 5}`}
        fill="var(--foreground)"
      />
      <polygon
        points={`${width - padX + 24},${axisY} ${width - padX + 14},${axisY - 5} ${width - padX + 14},${axisY + 5}`}
        fill="var(--foreground)"
      />

      {/* Marcas */}
      {ticks.map((t) => {
        const x = toX(t);
        const isZero = Math.abs(t) < 1e-6;
        return (
          <g key={t}>
            <line
              x1={x}
              y1={axisY - (isZero ? 11 : 7)}
              x2={x}
              y2={axisY + (isZero ? 11 : 7)}
              stroke={isZero ? "var(--primary)" : "var(--foreground)"}
              strokeWidth={isZero ? 3 : 1.75}
            />
            <text
              x={x}
              y={axisY + 30}
              textAnchor="middle"
              fontSize="14"
              fontWeight={isZero ? "700" : "500"}
              fill={isZero ? "var(--primary)" : "var(--foreground)"}
            >
              {t}
            </text>
          </g>
        );
      })}

      {/* Saltos como arcos con flecha */}
      {saltos.map((s, idx) => {
        const x1 = toX(s.desde);
        const x2 = toX(s.hasta);
        const midX = (x1 + x2) / 2;
        const arcH = Math.min(62, Math.max(30, Math.abs(x2 - x1) * 0.28));
        const ctrlY = axisY - arcH - idx * 14;
        return (
          <g key={`${s.desde}-${s.hasta}-${idx}`}>
            <path
              d={`M ${x1} ${axisY - 8} Q ${midX} ${ctrlY} ${x2} ${axisY - 10}`}
              fill="none"
              stroke="var(--primary)"
              strokeWidth="2.5"
              strokeDasharray="6 4"
              markerEnd={`url(#${arrowId})`}
            />
            {s.etiqueta && (
              <text
                x={midX}
                y={ctrlY + 12}
                textAnchor="middle"
                fontSize="15"
                fontWeight="700"
                fill="var(--primary)"
              >
                {s.etiqueta}
              </text>
            )}
          </g>
        );
      })}

      {/* Puntos marcados */}
      {puntos.map((p, idx) => {
        const x = toX(p.valor);
        return (
          <g key={`${p.valor}-${idx}`}>
            <circle
              cx={x}
              cy={axisY}
              r="7"
              fill="var(--success)"
              stroke="var(--foreground)"
              strokeWidth="2"
            />
            {p.etiqueta && (
              <text
                x={x}
                y={axisY + 48}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="var(--success-foreground)"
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

/* 2) BARRAS DE FRACCIÓN */
export function BarrasFraccionSvg({ datos }: { datos: BarrasFraccionDatos }) {
  const { fracciones = [] } = datos;
  const hatchId = useId();
  if (fracciones.length === 0) return null;

  const rowH = 54;
  const width = 560;
  const labelW = 92;
  const barW = width - labelW - 24;
  const height = fracciones.length * rowH + 16;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full max-w-full"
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
          <rect width="8" height="8" fill="var(--primary)" fillOpacity="0.22" />
          <line x1="0" y1="0" x2="0" y2="8" stroke="var(--primary)" strokeWidth="2" />
        </pattern>
      </defs>

      {fracciones.map((f, rowIdx) => {
        const denom = Math.max(1, Math.min(24, Math.round(f.denominador)));
        const numer = Math.max(0, Math.min(denom, Math.round(f.numerador)));
        const y = 10 + rowIdx * rowH;
        const segW = barW / denom;
        const label = f.etiqueta ?? `${f.numerador}/${f.denominador}`;

        return (
          <g key={`${label}-${rowIdx}`}>
            <text
              x={labelW - 12}
              y={y + 24}
              textAnchor="end"
              fontSize="16"
              fontWeight="700"
              fill="var(--primary)"
            >
              {label}
            </text>
            {Array.from({ length: denom }).map((_, segIdx) => {
              const filled = segIdx < numer;
              return (
                <rect
                  key={segIdx}
                  x={labelW + segIdx * segW}
                  y={y}
                  width={segW}
                  height={36}
                  rx={2}
                  fill={filled ? `url(#${hatchId})` : "var(--card)"}
                  stroke="var(--foreground)"
                  strokeWidth="1.75"
                />
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/* 3) BALANZA (ecuaciones e inecuaciones) */
export function BalanzaSvg({ datos }: { datos: BalanzaDatos }) {
  const pasos = datos.pasos && datos.pasos.length > 0 ? datos.pasos : null;
  const [stepIdx, setStepIdx] = useState(0);

  const current = pasos ? pasos[stepIdx] : null;
  const leftExpr = current ? current.izquierda : datos.izquierda;
  const rightExpr = current ? current.derecha : datos.derecha;
  const rel = datos.relacion ?? "=";

  // Inclinación según relación (< o ≤: derecha más pesada -> gira positivo; > o ≥: izquierda más pesada)
  const tiltDeg = rel === "<" || rel === "≤" ? 7 : rel === ">" || rel === "≥" ? -7 : 0;

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-2 pt-2">
        <div className="rounded-xl border-2 border-primary bg-card px-3 py-2 text-center text-base font-semibold text-foreground">
          <KatexFormula latex={leftExpr} />
        </div>
        <div className="flex size-10 items-center justify-center rounded-full bg-secondary text-lg font-bold text-primary">
          {rel}
        </div>
        <div className="rounded-xl border-2 border-primary bg-card px-3 py-2 text-center text-base font-semibold text-foreground">
          <KatexFormula latex={rightExpr} />
        </div>
      </div>

      <svg
        viewBox="0 0 420 110"
        className="mx-auto h-auto w-full max-w-md"
        role="img"
        aria-hidden="true"
      >
        {/* Base */}
        <polygon points="185,98 235,98 210,48" fill="var(--secondary)" stroke="var(--primary)" strokeWidth="2.5" />
        <line x1="150" y1="98" x2="270" y2="98" stroke="var(--foreground)" strokeWidth="3" />
        {/* Barra inclinable */}
        <g transform={`rotate(${tiltDeg} 210 48)`}>
          <line x1="65" y1="48" x2="355" y2="48" stroke="var(--primary)" strokeWidth="5" strokeLinecap="round" />
          <line x1="65" y1="48" x2="65" y2="28" stroke="var(--foreground)" strokeWidth="2" />
          <line x1="355" y1="48" x2="355" y2="28" stroke="var(--foreground)" strokeWidth="2" />
          <path d="M 30 28 Q 65 40 100 28 Z" fill="var(--accent)" stroke="var(--primary)" strokeWidth="2" />
          <path d="M 320 28 Q 355 40 390 28 Z" fill="var(--accent)" stroke="var(--primary)" strokeWidth="2" />
        </g>
        <circle cx="210" cy="48" r="6" fill="var(--primary)" />
      </svg>

      {current?.explicacion && (
        <div className="rounded-xl bg-secondary/70 px-3.5 py-2.5 text-sm text-foreground">
          <MathText content={current.explicacion} />
        </div>
      )}

      {pasos && pasos.length > 1 && (
        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-control-border bg-card px-3 text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-45"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
            <span>Anterior</span>
          </button>
          <span className="text-sm font-medium text-muted-foreground">
            Paso {stepIdx + 1} de {pasos.length}
          </span>
          <button
            type="button"
            disabled={stepIdx === pasos.length - 1}
            onClick={() => setStepIdx((i) => Math.min(pasos.length - 1, i + 1))}
            className="inline-flex min-h-11 items-center gap-1 rounded-xl border border-control-border bg-card px-3 text-sm font-medium text-foreground hover:bg-secondary disabled:opacity-45"
          >
            <span>Siguiente</span>
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}

/* 4) GRÁFICO ESTADÍSTICO (barras, polígono, circular) */
export function GraficoEstadisticoSvg({ datos }: { datos: GraficoEstadisticoDatos }) {
  const { tipo, categorias = [], valores = [], eje_x, eje_y } = datos;
  const count = Math.min(categorias.length, valores.length);
  if (count === 0) return null;

  if (tipo === "circular") {
    const total = valores.slice(0, count).reduce((acc, v) => acc + Math.max(0, v), 0);
    if (total <= 0) return null;
    const colors = [
      "var(--chart-1)",
      "var(--chart-2)",
      "var(--chart-3)",
      "var(--chart-4)",
      "var(--chart-5)",
    ];
    const cx = 130;
    const cy = 120;
    const r = 92;
    let accAngle = -Math.PI / 2;

    const slices = categorias.slice(0, count).map((cat, idx) => {
      const val = Math.max(0, valores[idx] ?? 0);
      const frac = val / total;
      const angle = frac * Math.PI * 2;
      const start = accAngle;
      const end = accAngle + angle;
      accAngle = end;

      const x1 = cx + r * Math.cos(start);
      const y1 = cy + r * Math.sin(start);
      const x2 = cx + r * Math.cos(end);
      const y2 = cy + r * Math.sin(end);
      const largeArc = angle > Math.PI ? 1 : 0;
      const mid = start + angle / 2;
      const lx = cx + r * 0.62 * Math.cos(mid);
      const ly = cy + r * 0.62 * Math.sin(mid);
      const pct = Math.round(frac * 100);
      return {
        cat,
        val,
        pct,
        idx: idx + 1,
        color: colors[idx % colors.length]!,
        d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`,
        lx,
        ly,
      };
    });

    return (
      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
        <svg
          viewBox="0 0 260 240"
          className="h-auto w-56 shrink-0"
          role="img"
          aria-hidden="true"
        >
          {slices.map((s) => (
            <g key={s.idx}>
              <path d={s.d} fill={s.color} stroke="var(--card)" strokeWidth="2.5" />
              {s.pct >= 8 && (
                <text
                  x={s.lx}
                  y={s.ly + 5}
                  textAnchor="middle"
                  fontSize="14"
                  fontWeight="700"
                  fill="var(--card)"
                >
                  {s.idx}
                </text>
              )}
            </g>
          ))}
        </svg>
        <ol className="w-full space-y-2 text-sm">
          {slices.map((s) => (
            <li key={s.idx} className="flex items-center gap-2.5">
              <span
                className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-xs font-bold text-primary-foreground"
                style={{ backgroundColor: s.color }}
              >
                {s.idx}
              </span>
              <span className="font-medium text-foreground">{s.cat}:</span>
              <span className="text-muted-foreground">
                {s.val} ({s.pct} %)
              </span>
            </li>
          ))}
        </ol>
      </div>
    );
  }

  // Barras o Polígono de frecuencias
  const width = 560;
  const height = 270;
  const padL = 56;
  const padR = 24;
  const padT = 28;
  const padB = 56;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxVal = Math.max(1, ...valores.slice(0, count));
  const ySteps = 4;
  const stepW = plotW / count;

  const points = categorias.slice(0, count).map((cat, idx) => {
    const val = Math.max(0, valores[idx] ?? 0);
    const cx = padL + stepW * idx + stepW / 2;
    const cy = padT + plotH - (val / maxVal) * plotH;
    return { cat, val, cx, cy };
  });

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="h-auto w-full max-w-full"
      role="img"
      aria-hidden="true"
    >
      {/* Líneas guía horizontales */}
      {Array.from({ length: ySteps + 1 }).map((_, idx) => {
        const v = Math.round((maxVal / ySteps) * idx);
        const y = padT + plotH - (idx / ySteps) * plotH;
        return (
          <g key={idx}>
            <line
              x1={padL}
              y1={y}
              x2={width - padR}
              y2={y}
              stroke="var(--border)"
              strokeDasharray="4 4"
            />
            <text
              x={padL - 10}
              y={y + 5}
              textAnchor="end"
              fontSize="14"
              fill="var(--foreground)"
            >
              {v}
            </text>
          </g>
        );
      })}

      {/* Ejes */}
      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="var(--foreground)" strokeWidth="2" />
      <line
        x1={padL}
        y1={padT + plotH}
        x2={width - padR}
        y2={padT + plotH}
        stroke="var(--foreground)"
        strokeWidth="2"
      />

      {tipo === "barras" ? (
        points.map((p) => {
          const barW = Math.min(54, stepW * 0.58);
          const barH = padT + plotH - p.cy;
          return (
            <g key={p.cat}>
              <rect
                x={p.cx - barW / 2}
                y={p.cy}
                width={barW}
                height={barH}
                rx="4"
                fill="var(--primary)"
                fillOpacity="0.88"
              />
              <text
                x={p.cx}
                y={p.cy - 8}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="var(--primary)"
              >
                {p.val}
              </text>
            </g>
          );
        })
      ) : (
        <g>
          <polyline
            fill="none"
            stroke="var(--primary)"
            strokeWidth="3"
            points={points.map((p) => `${p.cx},${p.cy}`).join(" ")}
          />
          {points.map((p) => (
            <g key={p.cat}>
              <circle cx={p.cx} cy={p.cy} r="6" fill="var(--success)" stroke="var(--primary)" strokeWidth="2" />
              <text
                x={p.cx}
                y={p.cy - 12}
                textAnchor="middle"
                fontSize="14"
                fontWeight="700"
                fill="var(--primary)"
              >
                {p.val}
              </text>
            </g>
          ))}
        </g>
      )}

      {/* Categorías eje X */}
      {points.map((p) => (
        <text
          key={`cat-${p.cat}`}
          x={p.cx}
          y={padT + plotH + 24}
          textAnchor="middle"
          fontSize="14"
          fontWeight="600"
          fill="var(--foreground)"
        >
          {p.cat}
        </text>
      ))}

      {eje_x && (
        <text
          x={padL + plotW / 2}
          y={height - 6}
          textAnchor="middle"
          fontSize="14"
          fontWeight="700"
          fill="var(--muted-foreground)"
        >
          {eje_x}
        </text>
      )}
      {eje_y && (
        <text
          x={16}
          y={padT + plotH / 2}
          textAnchor="middle"
          fontSize="14"
          fontWeight="700"
          fill="var(--muted-foreground)"
          transform={`rotate(-90 16 ${padT + plotH / 2})`}
        >
          {eje_y}
        </text>
      )}
    </svg>
  );
}