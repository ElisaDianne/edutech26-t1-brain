import { useId, useState, type FormEvent } from "react";
import { AlertCircle, ArrowRight, Loader2, WifiOff } from "lucide-react";
import logoAsset from "@/assets/ecos-logo-640.webp.asset.json";
import { isValidStudentCode, normalizeStudentCode } from "@/lib/mathUtils";
import type { SubjectInfo } from "@/lib/types";

interface LoginPageProps {
  materiaInfo: SubjectInfo | null;
  materiaInvalida: boolean;
  isDemo: boolean;
  isOnline: boolean;
  isSubmitting: boolean;
  serverError: string | null;
  onSubmitCode: (code: string) => void;
  onRetry: () => void;
  onGoDefaultMateria: () => void;
}

export function LoginPage({
  materiaInfo,
  materiaInvalida,
  isDemo,
  isOnline,
  isSubmitting,
  serverError,
  onSubmitCode,
  onRetry,
  onGoDefaultMateria,
}: LoginPageProps) {
  const [code, setCode] = useState("");
  const [formatError, setFormatError] = useState<string | null>(null);
  const inputId = useId();
  const helpId = useId();
  const errorId = useId();

  const activeError = formatError ?? serverError;
  const subtitle = materiaInfo
    ? `Tu acompañante para aprender ${materiaInfo.nombre} · ${materiaInfo.curso}`
    : "Tu acompañante para aprender";

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleaned = code.trim().toUpperCase();
    if (!isValidStudentCode(cleaned)) {
      setFormatError("El código tiene este formato: EST-123.");
      return;
    }
    setFormatError(null);
    onSubmitCode(cleaned);
  };

  const handleDemoLogin = () => {
    setCode("EST-001");
    setFormatError(null);
    onSubmitCode("EST-001");
  };

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-background px-4 py-8">
      {!isOnline && (
        <div
          role="status"
          aria-live="assertive"
          className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 bg-destructive px-4 py-2.5 text-sm font-medium text-destructive-foreground"
        >
          <WifiOff className="size-4 shrink-0" aria-hidden="true" />
          <span>Sin conexión a internet. Revisa tu red e intenta de nuevo.</span>
        </div>
      )}

      <section className="w-full max-w-md rounded-xl border border-ecos-bubble-border bg-card p-6 shadow-xs sm:p-8">
        <div className="flex flex-col items-center text-center">
          <img
            src={logoAsset.url}
            alt="Ecos"
            width={240}
            height={72}
            fetchPriority="high"
            decoding="async"
            className="h-auto w-56 max-w-full"
          />
          <h1 className="mt-5 text-2xl font-bold tracking-tight text-primary sm:text-3xl">
            Ecos · Tutor académico
          </h1>
          <p className="mt-2 text-base text-muted-foreground">{subtitle}</p>
        </div>

        {materiaInvalida ? (
          <div
            role="alert"
            className="mt-6 flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-left"
          >
            <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
            <div className="flex-1 space-y-3">
              <p className="text-base text-foreground">
                No encontramos esta materia. Pídele a tu profe el enlace correcto.
              </p>
              <button
                type="button"
                onClick={onGoDefaultMateria}
                className="min-h-11 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-95"
              >
                Ir a Matemática 8vo
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
            <div className="space-y-2">
              <label htmlFor={inputId} className="block text-base font-medium text-foreground">
                Tu código de estudiante
              </label>
              <input
                id={inputId}
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={7}
                placeholder="EST-000"
                value={code}
                onChange={(e) => {
                  const next = normalizeStudentCode(e.target.value);
                  setCode(next);
                  if (formatError) setFormatError(null);
                }}
                aria-describedby={activeError ? `${helpId} ${errorId}` : helpId}
                aria-invalid={activeError ? "true" : "false"}
                disabled={isSubmitting}
                className="min-h-12 w-full rounded-xl border border-control-border bg-card px-4 py-3 text-lg font-medium tracking-wider text-foreground placeholder:text-muted-foreground"
              />
              <p id={helpId} className="text-sm text-muted-foreground">
                Te lo da tu colegio.
              </p>
            </div>

            <div className="min-h-6" aria-live="polite">
              {activeError && (
                <div
                  id={errorId}
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-destructive/40 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
                >
                  <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  <div className="flex-1 space-y-2">
                    <p>{activeError}</p>
                    {serverError?.includes("conectar con Ecos") && (
                      <button
                        type="button"
                        onClick={onRetry}
                        className="min-h-11 rounded-xl border border-control-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground hover:bg-secondary"
                      >
                        Reintentar
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting || !isOnline}
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-base font-semibold text-primary-foreground transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="size-5 animate-spin" aria-hidden="true" />
                  <span>Verificando…</span>
                </>
              ) : (
                <>
                  <span>Entrar</span>
                  <ArrowRight className="size-5" aria-hidden="true" />
                </>
              )}
            </button>

            {isDemo && (
              <div className="space-y-2.5 border-t border-ecos-bubble-border pt-4 text-center">
                <p className="text-sm text-muted-foreground">Modo demo: usa el código EST-001</p>
                <button
                  type="button"
                  onClick={handleDemoLogin}
                  disabled={isSubmitting || !isOnline}
                  className="flex min-h-11 w-full items-center justify-center rounded-xl border border-control-border bg-secondary px-4 py-2.5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Entrar como estudiante de prueba
                </button>
              </div>
            )}
          </form>
        )}
      </section>
    </main>
  );
}