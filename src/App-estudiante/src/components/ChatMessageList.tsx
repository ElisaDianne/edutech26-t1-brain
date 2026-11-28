import { Button } from "@/components/ui/button";
import { memo, useEffect, useRef } from "react";
import { AlertCircle, BookOpen, ChartBar, Layers, Loader2, RotateCcw } from "lucide-react";
import iconAsset from "@/assets/ecos-icono.png.asset.json";
import { MathText } from "@/components/MathText";
import { HintRenderer } from "@/components/hints/HintRenderer";
import type { ChatMessage, HintType } from "@/lib/types";

interface MessageBubbleProps {
  message: ChatMessage;
  canRequestHints: boolean;
  loadingHintKey: string | null;
  onRequestHint: (messageId: string, tipo: HintType) => void;
}

const MessageBubble = memo(function MessageBubble({
  message,
  canRequestHints,
  loadingHintKey,
  onRequestHint,
}: MessageBubbleProps) {
  const isStudent = message.rol === "estudiante";
  const allHints = [
    ...(message.pista ? [message.pista] : []),
    ...(message.pistas ?? []),
  ];

  if (isStudent) {
    return (
      <div className="flex justify-end">
        <article
          aria-label="Tu mensaje"
          className="ecos-bubble-text max-w-[85%] rounded-xl bg-card px-4 py-3 text-card-foreground shadow-2xs sm:max-w-[78%]"
        >
          <MathText content={message.texto} />
          {message.archivos?.map((name) => <p key={name} className="mt-2 break-all rounded-lg bg-secondary px-3 py-2 text-sm">📎 {name}</p>)}
        </article>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-3">
      <img
        src={iconAsset.url}
        alt=""
        width={36}
        height={36}
        className="mt-1 size-9 shrink-0 rounded-lg border border-ecos-bubble-border bg-card p-0.5"
      />
      <div className="min-w-0 flex-1 space-y-2.5">
        <article
          aria-label="Respuesta de Ecos"
          className="ecos-bubble-text rounded-xl bg-secondary px-4 py-3.5 text-foreground shadow-2xs"
        >
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-primary">Ecos</p>
          <MathText content={message.texto} />

          {allHints.map((hint, idx) => (
            <HintRenderer key={`${message.id}-hint-${idx}`} hint={hint} />
          ))}
        </article>

        {message.pistas_disponibles && canRequestHints && (
          <div className="p-1">
            <p className="text-sm font-semibold text-foreground">¿Quieres una pista?</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(
                [
                  { tipo: "paso_a_paso", label: "Paso a paso", Icon: Layers },
                  { tipo: "grafico", label: "Gráfico", Icon: ChartBar },
                  { tipo: "ejemplo", label: "Ejemplo", Icon: BookOpen },
                ] as const
              ).map(({ tipo, label, Icon }) => {
                const key = `${message.id}:${tipo}`;
                const isLoading = loadingHintKey === key;
                return (
                  <Button variant="ecos" size="ecos"
                    key={tipo}
                    type="button"
                    disabled={loadingHintKey !== null}
                    onClick={() => onRequestHint(message.id, tipo)}
                    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-control-border bg-background px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-55"
                  >
                    {isLoading ? (
                      <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
                    ) : (
                      <Icon className="size-4 text-primary" aria-hidden="true" />
                    )}
                    <span>{label}</span>
                  </Button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

interface ChatMessageListProps {
  messages: ChatMessage[];
  isThinking: boolean;
  thinkingSlow: boolean;
  sendError: string | null;
  onRetrySend: () => void;
  canRequestHints: boolean;
  loadingHintKey: string | null;
  hintError: string | null;
  onRequestHint: (messageId: string, tipo: HintType) => void;
}

export const ChatMessageList = memo(function ChatMessageList({
  messages,
  isThinking,
  thinkingSlow,
  sendError,
  onRetrySend,
  canRequestHints,
  loadingHintKey,
  hintError,
  onRequestHint,
}: ChatMessageListProps) {
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    requestAnimationFrame(() => {
      bottomRef.current?.scrollIntoView({ behavior: "auto", block: "end" });
    });
  }, [messages, isThinking, sendError]);

  return (
    <div
      role="log"
      aria-live="polite"
      aria-relevant="additions"
      aria-label="Historial del chat con Ecos"
      className="mx-auto w-full max-w-[760px] space-y-5 px-3 py-5 sm:px-6"
    >
      {messages.map((msg) => (
        <MessageBubble
          key={msg.id}
          message={msg}
          canRequestHints={canRequestHints}
          loadingHintKey={loadingHintKey}
          onRequestHint={onRequestHint}
        />
      ))}

      {isThinking && (
        <div
          role="status"
          aria-live="polite"
          aria-busy="true"
          className="flex items-start gap-3"
        >
          <img
            src={iconAsset.url}
            alt=""
            width={36}
            height={36}
            className="mt-1 size-9 shrink-0 rounded-lg border border-ecos-bubble-border bg-card p-0.5"
          />
          <div className="flex min-h-14 items-center gap-2.5 rounded-xl border border-ecos-bubble-border bg-card px-4 py-3 text-base text-muted-foreground shadow-2xs">
            <Loader2 className="size-4 animate-spin text-primary" aria-hidden="true" />
            <span>{thinkingSlow ? "Sigue pensando, ya casi…" : "Ecos está pensando…"}</span>
          </div>
        </div>
      )}

      {sendError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
            <span>{sendError}</span>
          </div>
          <Button variant="ecos" size="ecos"
            type="button"
            onClick={onRetrySend}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-control-border bg-card px-3.5 py-2 text-sm font-medium text-foreground hover:bg-secondary"
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            <span>Reintentar</span>
          </Button>
        </div>
      )}

      {hintError && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
          <span>{hintError}</span>
        </div>
      )}

      <div ref={bottomRef} className="h-2" />
    </div>
  );
});