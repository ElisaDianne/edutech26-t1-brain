import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Send, Sigma } from "lucide-react";
import { KatexFormula } from "@/components/MathText";
import {
  friendlyMathToLatex,
  hasMathExpression,
  type MathSymbolItem,
} from "@/lib/mathUtils";

const MathSymbolBar = lazy(() => import("./MathSymbolBar"));

interface ChatComposerProps {
  value: string;
  onChange: (next: string) => void;
  placeholder: string;
  disabled: boolean;
  isOnline: boolean;
  onSend: () => void;
  focusTrigger: number;
}

export function ChatComposer({
  value,
  onChange,
  placeholder,
  disabled,
  isOnline,
  onSend,
  focusTrigger,
}: ChatComposerProps) {
  const [symbolsOpen, setSymbolsOpen] = useState(false);
  const [debouncedPreviewLatex, setDebouncedPreviewLatex] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Mantiene el foco en el cuadro de texto al abrir o cambiar de chat
  useEffect(() => {
    textareaRef.current?.focus();
  }, [focusTrigger]);

  // Auto-crecimiento hasta 6 líneas
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const maxHeight = 168; // ~6 líneas con texto 16-18px
    el.style.height = `${Math.min(el.scrollHeight, maxHeight)}px`;
  }, [value]);

  // Vista previa KaTeX con retardo de 150 ms
  useEffect(() => {
    const trimmed = value.trim();
    if (!trimmed || !hasMathExpression(trimmed)) {
      setDebouncedPreviewLatex(null);
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedPreviewLatex(friendlyMathToLatex(trimmed));
    }, 150);
    return () => clearTimeout(timer);
  }, [value]);

  const handleInsertSymbol = useCallback(
    (item: MathSymbolItem) => {
      const el = textareaRef.current;
      if (!el) {
        onChange(value + item.insert);
        return;
      }
      const start = el.selectionStart ?? value.length;
      const end = el.selectionEnd ?? value.length;
      const next = value.slice(0, start) + item.insert + value.slice(end);
      const cursorPos = start + item.cursorOffset;
      onChange(next);
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(cursorPos, cursorPos);
      });
    },
    [onChange, value],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter") return;
    const isTouchPrimary =
      typeof window !== "undefined" &&
      window.matchMedia?.("(pointer: coarse)").matches;
    if (isTouchPrimary) {
      // En pantallas táctiles, Enter hace salto de línea y se envía con el botón
      return;
    }
    if (!e.shiftKey) {
      e.preventDefault();
      if (!disabled && isOnline && value.trim().length > 0) {
        onSend();
      }
    }
  };

  const canSend = !disabled && isOnline && value.trim().length > 0;

  return (
    <div
      className="shrink-0 border-t border-ecos-bubble-border bg-card/95 px-3 pt-2.5 backdrop-blur-xs sm:px-6"
      style={{ paddingBottom: "calc(0.75rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <div className="mx-auto w-full max-w-[760px] space-y-2">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            aria-expanded={symbolsOpen}
            onClick={() => setSymbolsOpen((open) => !open)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors ${
              symbolsOpen
                ? "border-primary bg-primary text-primary-foreground"
                : "border-control-border bg-background text-foreground hover:bg-secondary"
            }`}
          >
            <Sigma className="size-4" aria-hidden="true" />
            <span>Símbolos</span>
          </button>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            Enter envía · Shift+Enter nueva línea
          </span>
        </div>

        {symbolsOpen && (
          <Suspense
            fallback={
              <div className="h-28 rounded-xl border border-ecos-bubble-border bg-secondary/50 p-3 text-sm text-muted-foreground">
                Cargando símbolos matemáticos…
              </div>
            }
          >
            <MathSymbolBar onInsert={handleInsertSymbol} />
          </Suspense>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (canSend) onSend();
          }}
          className="flex items-end gap-2"
        >
          <label htmlFor="ecos-chat-input" className="sr-only">
            Escribe tu mensaje para Ecos
          </label>
          <textarea
            id="ecos-chat-input"
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            disabled={disabled}
            className="min-h-12 flex-1 resize-none rounded-xl border border-control-border bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground disabled:opacity-60"
          />
          <button
            type="submit"
            aria-label="Enviar mensaje"
            disabled={!canSend}
            className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Send className="size-5" aria-hidden="true" />
          </button>
        </form>

        {/* Vista previa KaTeX en tiempo real (150 ms) */}
        {debouncedPreviewLatex && (
          <div
            aria-live="polite"
            className="flex flex-wrap items-center gap-2 overflow-x-auto rounded-xl border border-ecos-bubble-border bg-background px-3.5 py-2 text-sm text-foreground"
          >
            <span className="shrink-0 font-semibold text-primary">Así se verá:</span>
            <KatexFormula latex={debouncedPreviewLatex} className="text-base" />
          </div>
        )}
      </div>
    </div>
  );
}