import { Button } from "@/components/ui/button";
import { useId, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, ShieldCheck } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface PrivacyNoticePageProps {
  isSubmitting: boolean;
  error: string | null;
  onAccept: () => void;
  onRetry: () => void;
}

export const PRIVACY_POINTS = [
  "Ecos te guía para que aprendas: no te da las respuestas.",
  "Tu profe no lee tus chats: ve un resumen de los temas que dominas y los que te cuestan. Solo si hay una alerta, tu profe o el DECE pueden ver ese chat.",
  "Tus chats se guardan hasta fin de año y puedes borrarlos. La sesión se cierra sola después de 30 minutos sin actividad.",
];

export const FULL_NOTICE_TEXT =
  "Aviso para representantes. Ecos es una herramienta del colegio, que es el responsable de los datos. Se guardan el código del estudiante, sus mensajes con Ecos y un resumen de cada sesión (temas trabajados y temas por reforzar). Finalidad: acompañar el aprendizaje y mostrar al docente dónde intervenir. El docente ve resúmenes, no conversaciones; solo ve un chat completo si revisa una alerta, y las alertas de riesgo llegan al DECE. Los chats se eliminan al terminar el año lectivo y el estudiante puede borrarlos antes. Las respuestas las genera un servicio de inteligencia artificial ubicado fuera del Ecuador. Para ejercer sus derechos de acceso, rectificación o eliminación, contacte al colegio. Ninguna decisión sobre el estudiante se toma solo con esta herramienta: siempre la revisa una persona. La sesión se cierra sola después de 30 minutos sin actividad.";

export function PrivacyNoticePage({
  isSubmitting,
  error,
  onAccept,
  onRetry,
}: PrivacyNoticePageProps) {
  const [accepted, setAccepted] = useState(false);
  const [fullNoticeOpen, setFullNoticeOpen] = useState(false);
  const checkboxId = useId();

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8">
      <section className="w-full max-w-xl rounded-xl border border-ecos-bubble-border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
            <ShieldCheck className="size-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-primary">Antes de empezar</h1>
        </div>

        <ul className="mt-6 space-y-3.5">
          {PRIVACY_POINTS.map((point) => (
            <li key={point} className="flex items-start gap-3 text-base text-foreground">
              <CheckCircle2
                className="mt-1 size-5 shrink-0 text-success-foreground"
                aria-hidden="true"
              />
              <span>{point}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5">
          <Button
            variant="ecos"
            size="ecos"
            type="button"
            onClick={() => setFullNoticeOpen(true)}
            className="min-h-11 rounded-lg px-1 py-2 text-base font-medium text-primary underline underline-offset-4 hover:opacity-80"
          >
            Ver aviso completo para representantes
          </Button>
        </div>

        <div className="mt-4 rounded-xl border border-ecos-bubble-border bg-background p-4">
          <label
            htmlFor={checkboxId}
            className="flex min-h-11 cursor-pointer items-center gap-3 text-base font-medium text-foreground"
          >
            <input
              id={checkboxId}
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="size-6 shrink-0 rounded border-control-border accent-primary"
            />
            <span>Mi representante y yo leímos este aviso.</span>
          </label>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <div className="flex-1 space-y-2">
              <p>{error}</p>
              <Button
                variant="ecos"
                size="ecos"
                type="button"
                onClick={onRetry}
                className="min-h-11 rounded-xl border border-control-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground hover:bg-secondary"
              >
                Reintentar
              </Button>
            </div>
          </div>
        )}

        <div className="mt-6">
          <Button
            variant="ecos"
            size="ecos"
            type="button"
            disabled={!accepted || isSubmitting}
            onClick={onAccept}
            className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                <span>Guardando…</span>
              </>
            ) : (
              <span>Empezar</span>
            )}
          </Button>
        </div>
      </section>

      <Dialog open={fullNoticeOpen} onOpenChange={setFullNoticeOpen}>
        <DialogContent className="max-h-[85dvh] max-w-lg overflow-y-auto rounded-xl border-ecos-bubble-border bg-card p-6">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-primary">
              Aviso completo para representantes
            </DialogTitle>
          </DialogHeader>
          <DialogDescription className="mt-2 text-base leading-relaxed text-foreground">
            {FULL_NOTICE_TEXT}
          </DialogDescription>
          <div className="mt-5 flex justify-end">
            <Button
              variant="ecos"
              size="ecos"
              type="button"
              onClick={() => setFullNoticeOpen(false)}
              className="min-h-11 rounded-xl bg-primary px-5 py-2.5 text-base font-medium text-primary-foreground hover:opacity-90"
            >
              Cerrar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}
