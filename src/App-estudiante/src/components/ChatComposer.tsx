import { Button } from "@/components/ui/button";
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { Send, Sigma, Plus, FileUp, BookOpen, X } from "lucide-react";
import { KatexFormula } from "@/components/MathText";
import { friendlyMathToLatex, hasMathExpression, type MathSymbolItem } from "@/lib/mathUtils";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
} from "@/components/ui/dropdown-menu";
import { CHAT_MODE_META, type ChatMode, type StudentSubject } from "@/lib/types";
import { isPreviewFileAllowed } from "@/lib/chatRules";

const MathSymbolBar = lazy(() => import("./MathSymbolBar"));

interface ChatComposerProps {
  value: string;
  onChange: (next: string) => void;
  mode: ChatMode;
  modeLocked: boolean;
  onModeChange: (mode: ChatMode) => void;
  subjects: StudentSubject[];
  selectedSubjects: string[];
  onSubjectsChange: (ids: string[]) => void;
  attachments: string[];
  onAttachmentsChange: (names: string[]) => void;
  disabled: boolean;
  isOnline: boolean;
  onSend: () => void;
  focusTrigger: number;
}

export function ChatComposer({
  value,
  onChange,
  mode,
  modeLocked,
  onModeChange,
  subjects,
  selectedSubjects,
  onSubjectsChange,
  attachments,
  onAttachmentsChange,
  disabled,
  isOnline,
  onSend,
  focusTrigger,
}: ChatComposerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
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
      onChange(value.slice(0, start) + item.insert + value.slice(end));
      const cursor = start + item.cursorOffset;
      requestAnimationFrame(() => {
        el.focus();
        el.setSelectionRange(cursor, cursor);
      });
    },
    [onChange, value],
  );

  const canSend = !disabled && isOnline && value.trim().length > 0;
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    if (canSend) onSend();
  };

  return (
    <div className="ecos-composer-wrap mx-auto w-full max-w-[860px] shrink-0 px-3 pb-4 pt-3 sm:px-6">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (canSend) onSend();
        }}
        className="ecos-composer rounded-3xl bg-card p-3 shadow-xs sm:p-4"
      >
        <div className="flex flex-wrap gap-2">
          {selectedSubjects.map((id) => {
            const subject = subjects.find((item) => item.id === id);
            return (
              <span
                key={id}
                className="inline-flex max-w-full items-center gap-1 rounded-lg bg-secondary px-2 text-sm text-secondary-foreground"
              >
                <span className="break-words">{subject?.nombre ?? id}</span>
                <Button
                  type="button"
                  variant="ecos"
                  size="ecos"
                  aria-label={`Quitar ${subject?.nombre ?? id}`}
                  disabled={disabled}
                  className="flex size-11 shrink-0 items-center justify-center"
                  onClick={() => onSubjectsChange(selectedSubjects.filter((item) => item !== id))}
                >
                  <X className="size-4" />
                </Button>
              </span>
            );
          })}
          {attachments.map((name, index) => (
            <span
              key={`${name}-${index}`}
              className="inline-flex max-w-full items-center gap-1 rounded-lg bg-secondary px-2 text-sm"
            >
              <FileUp className="size-4 shrink-0" aria-hidden="true" />
              <span className="break-all">{name}</span>
              <Button
                type="button"
                variant="ecos"
                size="ecos"
                disabled={disabled}
                className="size-11 shrink-0"
                aria-label={`Quitar archivo ${name}`}
                onClick={() => onAttachmentsChange(attachments.filter((_, i) => i !== index))}
              >
                <X className="size-4" />
              </Button>
            </span>
          ))}
        </div>
        <label htmlFor="ecos-chat-input" className="sr-only">
          Pregunta a Ecos Tutor
        </label>
        <textarea
          id="ecos-chat-input"
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Pregunta a Ecos Tutor"
          disabled={disabled}
          className="my-2 min-h-12 w-full resize-none border-0 bg-transparent px-2 py-3 text-base text-foreground placeholder:text-muted-foreground disabled:opacity-60"
        />
        <div className="flex items-center justify-between gap-3">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ecos"
                size="ecos"
                aria-label="Adjuntar archivo o elegir materias"
                disabled={disabled}
                className="flex size-12 items-center justify-center rounded-full hover:bg-secondary"
              >
                <Plus className="size-6" aria-hidden="true" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="max-w-[calc(100vw-2rem)]">
              <DropdownMenuItem
                className="min-h-11 gap-2"
                onSelect={() => fileInputRef.current?.click()}
              >
                <FileUp className="size-4" />
                Subir archivo
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="min-h-11 gap-2">
                  <BookOpen className="size-4" />
                  Materias
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="max-w-[calc(100vw-2rem)]">
                  {subjects.map((subject) => (
                    <DropdownMenuCheckboxItem
                      key={subject.id}
                      className="min-h-11"
                      checked={selectedSubjects.includes(subject.id)}
                      onSelect={(event) => event.preventDefault()}
                      onCheckedChange={(checked) =>
                        onSubjectsChange(
                          checked
                            ? [...selectedSubjects, subject.id]
                            : selectedSubjects.filter((id) => id !== subject.id),
                        )
                      }
                    >
                      {subject.nombre}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button
            type="submit"
            variant="ecos"
            size="ecos"
            aria-label="Enviar mensaje"
            disabled={!canSend}
            className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-45"
          >
            <Send className="size-5" aria-hidden="true" />
          </Button>
        </div>
        <input
          ref={fileInputRef}
          className="hidden"
          type="file"
          accept="image/*,application/pdf"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              if (!isPreviewFileAllowed(file))
                setFileError("Elige una imagen o un PDF de hasta 10 MB.");
              else {
                setFileError(null);
                onAttachmentsChange([...attachments, file.name]);
              }
            }
            event.target.value = "";
          }}
        />
        {attachments.length > 0 && (
          <p className="mt-2 px-2 text-sm text-muted-foreground">
            Vista previa: pronto Ecos podrá leer tus archivos
          </p>
        )}
        {fileError && (
          <p role="alert" className="mt-2 text-sm text-destructive">
            {fileError}
          </p>
        )}
      </form>
      <div className="ecos-chat-options mt-3 flex items-center gap-2 overflow-x-auto pb-1">
        {(["estudio", "actividad", "repaso", "ponerse_al_dia"] as const).map((item) => (
          <Button
            key={item}
            type="button"
            variant="ecos"
            size="ecos"
            disabled={modeLocked || disabled}
            aria-pressed={mode === item}
            onClick={() => onModeChange(item)}
            className={`min-h-11 shrink-0 whitespace-nowrap rounded-full border border-border/35 px-3 py-2 text-sm ${mode === item ? "bg-primary text-primary-foreground" : "bg-card/60 text-foreground hover:bg-secondary"} ${modeLocked && mode !== item ? "hidden" : ""}`}
          >
            {CHAT_MODE_META[item].label}
          </Button>
        ))}
        <Button
          type="button"
          variant="ecos"
          size="ecos"
          aria-expanded={symbolsOpen}
          onClick={() => setSymbolsOpen((open) => !open)}
          className="min-h-11 shrink-0 whitespace-nowrap rounded-full border border-border/35 bg-card/60 px-3 py-2 text-sm text-foreground hover:bg-secondary"
        >
          <Sigma className="size-4" aria-hidden="true" />
          Símbolos
        </Button>
      </div>
      {symbolsOpen && (
        <Suspense fallback={<div className="h-28 p-3">Cargando símbolos matemáticos…</div>}>
          <MathSymbolBar onInsert={handleInsertSymbol} />
        </Suspense>
      )}
      {debouncedPreviewLatex && (
        <div
          aria-live="polite"
          className="mt-2 flex flex-wrap items-center gap-2 overflow-x-auto rounded-xl bg-card px-3 py-2 text-sm"
        >
          <span className="font-semibold text-primary">Así se verá:</span>
          <KatexFormula latex={debouncedPreviewLatex} className="text-base" />
        </div>
      )}
    </div>
  );
}
