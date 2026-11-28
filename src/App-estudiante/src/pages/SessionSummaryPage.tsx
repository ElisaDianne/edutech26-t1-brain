import { Button } from "@/components/ui/button";
import { AlertCircle, BookOpenCheck, CheckCircle2, Clock, LogOut, Plus } from "lucide-react";
import type { SessionSummary } from "@/lib/types";

interface SessionSummaryPageProps {
  summary: SessionSummary | null;
  isLoading: boolean;
  closedByInactivity: boolean;
  error: string | null;
  onRetry: () => void;
  onNewChat: () => void;
  onExit: () => void;
}

export function SessionSummaryPage({
  summary,
  isLoading,
  closedByInactivity,
  error,
  onRetry,
  onNewChat,
  onExit,
}: SessionSummaryPageProps) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8">
      <section className="w-full max-w-xl rounded-xl border border-ecos-bubble-border bg-card p-6 shadow-xs sm:p-8">
        {closedByInactivity && (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 rounded-xl border border-ecos-bubble-border bg-secondary px-4 py-3 text-sm font-medium text-secondary-foreground"
          >
            <Clock className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <span>Tu sesión se cerró por inactividad y tu avance se guardó.</span>
          </div>
        )}

        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-success-surface text-success-foreground">
            <CheckCircle2 className="size-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-primary sm:text-3xl">
            ¡Buen trabajo hoy!
          </h1>
        </div>

        {/* Espacio reservado fijo para evitar saltos de diseño (CLS) */}
        <div className="mt-6 min-h-48">
          {isLoading ? (
            <div aria-busy="true" aria-live="polite" className="space-y-4">
              <p className="text-base text-muted-foreground">Preparando tu resumen…</p>
              <div className="h-6 w-48 animate-pulse rounded-lg bg-secondary" />
              <div className="h-12 w-full animate-pulse rounded-xl bg-secondary/70" />
              <div className="h-6 w-44 animate-pulse rounded-lg bg-secondary" />
              <div className="h-12 w-full animate-pulse rounded-xl bg-secondary/70" />
            </div>
          ) : error ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-destructive"
            >
              <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
              <div className="space-y-3">
                <p className="text-base">{error}</p>
                <Button variant="ecos" size="ecos"
                  type="button"
                  onClick={onRetry}
                  className="min-h-11 rounded-xl border border-control-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-secondary"
                >
                  Reintentar
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                  <CheckCircle2 className="size-5 text-success-foreground" aria-hidden="true" />
                  <span>Hoy trabajaste en:</span>
                </h2>
                {summary && summary.trabajaste.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {summary.trabajaste.map((item) => (
                      <li
                        key={item}
                        className="rounded-xl border border-ecos-bubble-border bg-success-surface/60 px-4 py-2.5 text-base text-foreground"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-2 text-base text-muted-foreground">
                    Tu sesión quedó registrada correctamente.
                  </p>
                )}
              </div>

              {summary && summary.reforzar.length > 0 && (
                <div>
                  <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                    <BookOpenCheck className="size-5 text-primary" aria-hidden="true" />
                    <span>Te conviene reforzar:</span>
                  </h2>
                  <ul className="mt-3 space-y-2">
                    {summary.reforzar.map((item) => (
                      <li
                        key={item}
                        className="rounded-xl border border-ecos-bubble-border bg-background px-4 py-2.5 text-base text-foreground"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button variant="ecos" size="ecos"
            type="button"
            onClick={onNewChat}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-base font-semibold text-primary-foreground hover:opacity-95"
          >
            <Plus className="size-5" aria-hidden="true" />
            <span>Nuevo chat</span>
          </Button>
          <Button variant="ecos" size="ecos"
            type="button"
            onClick={onExit}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border border-control-border bg-card px-5 py-3 text-base font-semibold text-foreground hover:bg-secondary"
          >
            <LogOut className="size-5" aria-hidden="true" />
            <span>Cerrar sesión</span>
          </Button>
        </div>
      </section>
    </main>
  );
}