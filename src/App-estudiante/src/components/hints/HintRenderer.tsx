import { Button } from "@/components/ui/button";
import { useState, type KeyboardEvent } from "react";
import { BookOpen, ChevronLeft, ChevronRight, Eye, FileText, Layers } from "lucide-react";
import { MathText } from "@/components/MathText";
import { hasValidGraphicData } from "@/lib/graphicValidation";
import {
  BalanzaSvg,
  BarrasFraccionSvg,
  GraficoEstadisticoSvg,
  RectaNumericaSvg,
} from "./SvgCharts";
import {
  DiagramaVennSvg,
  FiguraGeometricaSvg,
  OrganizadorView,
  PlanoCartesianoSvg,
} from "./SvgGeometryAndOrg";
import type {
  BalanzaDatos,
  BarrasFraccionDatos,
  DiagramaVennDatos,
  FiguraGeometricaDatos,
  GraficoContent,
  GraficoEstadisticoDatos,
  HintPayload,
  OrganizadorDatos,
  PasoAPasoContent,
  PlanoCartesianoDatos,
  RectaNumericaDatos,
} from "@/lib/types";

function FlashcardsView({ contenido }: { contenido: PasoAPasoContent }) {
  const [index, setIndex] = useState(0);
  const tarjetas = contenido.tarjetas ?? [];
  if (tarjetas.length === 0) return null;

  const current = tarjetas[index] ?? tarjetas[0];
  if (!current) return null;

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setIndex((i) => Math.max(0, i - 1));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setIndex((i) => Math.min(tarjetas.length - 1, i + 1));
    }
  };

  return (
    <div
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Pista paso a paso. Usa las flechas izquierda y derecha para cambiar de tarjeta."
      className="mt-3 rounded-xl border border-ecos-bubble-border bg-background p-4"
    >
      <div className="flex items-center justify-between gap-2 text-sm font-semibold text-primary">
        <span className="inline-flex items-center gap-1.5">
          <Layers className="size-4" aria-hidden="true" />
          <span>Paso a paso</span>
        </span>
        <span aria-live="polite">
          Tarjeta {index + 1} de {tarjetas.length}
        </span>
      </div>

      <div className="mt-3 rounded-xl border border-ecos-bubble-border bg-card p-4">
        <h3 className="text-base font-bold text-primary">{current.titulo}</h3>
        <div className="mt-2 text-base text-foreground">
          <MathText content={current.texto} />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <Button variant="ecos" size="ecos"
          type="button"
          disabled={index === 0}
          onClick={() => setIndex((i) => Math.max(0, i - 1))}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-control-border bg-card px-3.5 py-2 text-sm font-medium text-foreground hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ChevronLeft className="size-4" aria-hidden="true" />
          <span>Anterior</span>
        </Button>
        <Button variant="ecos" size="ecos"
          type="button"
          disabled={index === tarjetas.length - 1}
          onClick={() => setIndex((i) => Math.min(tarjetas.length - 1, i + 1))}
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-control-border bg-card px-3.5 py-2 text-sm font-medium text-foreground hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-45"
        >
          <span>Siguiente</span>
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}

function renderGraphicSvg(contenido: GraficoContent) {
  const { grafico, datos } = contenido;
  if (!hasValidGraphicData(contenido)) return null;

  try {
    switch (grafico) {
      case "recta_numerica":
        return <RectaNumericaSvg datos={datos as RectaNumericaDatos} />;
      case "barras_fraccion":
        return <BarrasFraccionSvg datos={datos as BarrasFraccionDatos} />;
      case "balanza":
        return <BalanzaSvg datos={datos as BalanzaDatos} />;
      case "grafico_estadistico":
        return <GraficoEstadisticoSvg datos={datos as GraficoEstadisticoDatos} />;
      case "figura_geometrica":
        return <FiguraGeometricaSvg datos={datos as FiguraGeometricaDatos} />;
      case "diagrama_venn":
        return <DiagramaVennSvg datos={datos as DiagramaVennDatos} />;
      case "plano_cartesiano":
        return <PlanoCartesianoSvg datos={datos as PlanoCartesianoDatos} />;
      case "organizador":
        return <OrganizadorView datos={datos as OrganizadorDatos} />;
      default:
        return null;
    }
  } catch {
    return null;
  }
}

export function GraphicHintView({ contenido }: { contenido: GraficoContent }) {
  const [asText, setAsText] = useState(false);
  const graphicElement = renderGraphicSvg(contenido);
  const showOnlyText = asText || graphicElement === null;

  return (
    <figure className="mt-3 rounded-xl border border-ecos-bubble-border bg-background p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <figcaption className="text-base font-semibold text-primary">
          {contenido.titulo}
        </figcaption>
        {graphicElement !== null && (
          <Button variant="ecos" size="ecos"
            type="button"
            aria-pressed={asText}
            onClick={() => setAsText((v) => !v)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-control-border bg-card px-3 py-1.5 text-sm font-medium text-foreground hover:bg-secondary"
          >
            {asText ? (
              <>
                <Eye className="size-4" aria-hidden="true" />
                <span>Ver gráfico</span>
              </>
            ) : (
              <>
                <FileText className="size-4" aria-hidden="true" />
                <span>Ver como texto</span>
              </>
            )}
          </Button>
        )}
      </div>

      <div className="mt-3">
        {showOnlyText ? (
          <div className="rounded-xl border border-ecos-bubble-border bg-card p-3.5 text-base text-foreground">
            <MathText content={contenido.descripcion} />
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-ecos-bubble-border bg-card p-3">
            <span className="sr-only">{contenido.descripcion}</span>
            <div className="ecos-graphic-canvas">{graphicElement}</div>
          </div>
        )}
      </div>
    </figure>
  );
}

export function HintRenderer({ hint }: { hint: HintPayload }) {
  if (hint.tipo === "paso_a_paso") {
    return <FlashcardsView contenido={hint.contenido} />;
  }
  if (hint.tipo === "grafico") {
    return <GraphicHintView contenido={hint.contenido} />;
  }
  return (
    <div className="mt-3 rounded-xl border border-ecos-bubble-border bg-background p-4">
      <div className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
        <BookOpen className="size-3.5" aria-hidden="true" />
        <span>Ejemplo parecido (otros datos)</span>
      </div>
      <div className="mt-3 text-base text-foreground">
        <MathText content={hint.contenido.texto} />
      </div>
      {hint.contenido.grafico && <GraphicHintView contenido={hint.contenido.grafico} />}
    </div>
  );
}