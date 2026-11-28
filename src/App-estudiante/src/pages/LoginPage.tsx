import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2, WifiOff } from "lucide-react";
import { useState } from "react";
import { isValidStudentCode, normalizeStudentCode } from "@/lib/mathUtils";
import logoAsset from "@/assets/ecos-logo-640.webp.asset.json";

interface LoginPageProps {
  isDemo: boolean;
  isOnline: boolean;
  isSubmitting: boolean;
  serverError: string | null;
  onEnter: (code?: string) => void;
}
export function LoginPage({
  isDemo,
  isOnline,
  isSubmitting,
  serverError,
  onEnter,
}: LoginPageProps) {
  const [code, setCode] = useState("");
  const [formatError, setFormatError] = useState<string | null>(null);
  const enter = () => {
    if (isDemo) {
      onEnter();
      return;
    }
    if (!isValidStudentCode(code.trim())) {
      setFormatError("El código tiene este formato: EST-123.");
      return;
    }
    setFormatError(null);
    onEnter(code.trim());
  };
  return (
    <main className="ecos-backdrop flex min-h-dvh flex-col items-center justify-center px-5 py-10">
      {!isOnline && (
        <div
          role="status"
          className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 bg-destructive px-4 py-3 text-destructive-foreground"
        >
          <WifiOff aria-hidden="true" className="size-5" />
          Sin conexión a internet. Revisa tu red e intenta de nuevo.
        </div>
      )}
      <div className="relative w-full max-w-lg text-center">
        <img
          src={logoAsset.url}
          alt="Ecos"
          width={320}
          height={96}
          fetchPriority="high"
          className="mx-auto h-auto w-72 max-w-full rounded-xl"
        />
        <h1 className="mt-8 text-3xl font-bold text-primary">Ecos · Tutor académico</h1>
        <p className="mt-3 text-lg text-muted-foreground">Tu acompañante para aprender</p>
        {!isDemo && (
          <form
            className="mt-7 text-left"
            onSubmit={(event) => {
              event.preventDefault();
              enter();
            }}
          >
            <label htmlFor="student-code" className="mb-2 block font-medium">
              Tu código de estudiante
            </label>
            <input
              id="student-code"
              value={code}
              onChange={(event) => {
                setCode(normalizeStudentCode(event.target.value));
                setFormatError(null);
              }}
              placeholder="EST-000"
              maxLength={7}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-invalid={Boolean(formatError || serverError)}
              aria-describedby="student-code-help student-code-error"
              className="min-h-12 w-full rounded-xl border border-control-border bg-card px-4 py-3 text-foreground"
              disabled={isSubmitting}
            />
            <p id="student-code-help" className="mt-2 text-sm text-muted-foreground">
              Te lo da tu colegio.
            </p>
            <p id="student-code-error" role="alert" className="mt-2 text-sm text-destructive">
              {formatError ?? serverError}
            </p>
            <Button
              size="ecos"
              type="submit"
              disabled={isSubmitting || !isOnline}
              className="mt-4 min-h-14 w-full rounded-2xl px-5 py-4 text-base"
            >
              {isSubmitting ? "Entrando…" : "Entrar"}
            </Button>
          </form>
        )}
        {isDemo && (
          <Button
            size="ecos"
            className="mt-9 min-h-14 w-full gap-3 rounded-2xl px-5 py-4 text-base"
            disabled={isSubmitting || (!isOnline && !isDemo)}
            onClick={enter}
          >
            {isSubmitting ? (
              <Loader2 className="size-5 animate-spin" aria-hidden="true" />
            ) : (
              <ArrowRight className="size-5" aria-hidden="true" />
            )}
            {isSubmitting ? "Entrando…" : "Entrar con la cuenta del colegio"}
          </Button>
        )}
        {isDemo && <p className="mt-4 text-sm text-muted-foreground">Modo demo</p>}
        {isDemo && serverError && (
          <p role="alert" className="mt-5 text-base text-destructive">
            {serverError}
          </p>
        )}
      </div>
    </main>
  );
}
