import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  LogOut,
  Menu,
  MoreVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  SlidersHorizontal,
  Trash2,
  WifiOff,
  X,
} from "lucide-react";
import iconAsset from "@/assets/ecos-icono.png.asset.json";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ChatComposer } from "@/components/ChatComposer";
import { ChatMessageList } from "@/components/ChatMessageList";
import { ReadingSettingsDialog } from "@/components/ReadingSettingsDialog";
import { useInactivityTimer } from "@/hooks/useInactivityTimer";
import {
  borrarChat,
  EcosApiError,
  enviarMensaje,
  listarChats,
  obtenerChat,
  pedirPista,
  terminarSesionBeacon,
} from "@/lib/ecosApi";
import { formatRelativeDateEs, formatStudentMessageForSend } from "@/lib/mathUtils";
import {
  CHAT_MODE_META,
  type ChatMessage,
  type ChatMode,
  type ChatSummary,
  type CloseReason,
  type HintType,
  type ReadingSettings,
  type StudentInfo,
  type SubjectInfo,
} from "@/lib/types";

interface WorkspacePageProps {
  student: StudentInfo;
  subject: SubjectInfo;
  isDemo: boolean;
  isOnline: boolean;
  readingSettings: ReadingSettings;
  onUpdateReading: (patch: Partial<ReadingSettings>) => void;
  onResetReading: () => void;
  onEndSession: (chatId: string | null, sessionId: string, reason: CloseReason) => void;
  onExit: (chatId: string | null, sessionId: string | null) => void;
  initialModeSelectKey: number;
}

const MODE_CARDS: Array<{ mode: ChatMode; Icon: typeof BookOpen }> = [
  { mode: "estudio", Icon: BookOpen },
  { mode: "actividad", Icon: ClipboardList },
  { mode: "repaso", Icon: RefreshCw },
  { mode: "ponerse_al_dia", Icon: CalendarClock },
];

export default function WorkspacePage({
  student,
  subject,
  isDemo,
  isOnline,
  readingSettings,
  onUpdateReading,
  onResetReading,
  onEndSession,
  onExit,
  initialModeSelectKey,
}: WorkspacePageProps) {
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [chatsLoading, setChatsLoading] = useState(true);
  const [chatsError, setChatsError] = useState<string | null>(null);

  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [activeMode, setActiveMode] = useState<ChatMode | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingChat, setLoadingChat] = useState(false);

  const [draft, setDraft] = useState("");
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [thinkingSlow, setThinkingSlow] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [loadingHintKey, setLoadingHintKey] = useState<string | null>(null);
  const [hintError, setHintError] = useState<string | null>(null);
  const [focusTrigger, setFocusTrigger] = useState(0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [tabletSidebarCollapsed, setTabletSidebarCollapsed] = useState(false);
  const [readingOpen, setReadingOpen] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<ChatSummary | null>(null);
  const [deletingChat, setDeletingChat] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const slowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const activeSessionRef = useRef<{ chatId: string | null; sessionId: string | null }>({
    chatId: null,
    sessionId: null,
  });
  activeSessionRef.current = { chatId: activeChatId, sessionId };

  // Resetea a selección de modo cuando se pide "Nuevo chat" desde Pantalla D
  useEffect(() => {
    if (initialModeSelectKey > 0) {
      setActiveChatId(null);
      setActiveMode(null);
      setSessionId(null);
      setMessages([]);
      setDraft("");
      setSendError(null);
    }
  }, [initialModeSelectKey]);

  const loadChats = useCallback(async () => {
    setChatsLoading(true);
    setChatsError(null);
    try {
      const list = await listarChats(student.codigo, subject.id);
      setChats(list);
    } catch (err) {
      setChatsError(
        err instanceof EcosApiError
          ? err.message
          : "No pudimos conectar con Ecos. Intenta de nuevo.",
      );
    } finally {
      setChatsLoading(false);
    }
  }, [student.codigo, subject.id]);

  useEffect(() => {
    void loadChats();
  }, [loadChats]);

  // Cierre de pestaña (pagehide) con sendBeacon
  useEffect(() => {
    const onPageHide = () => {
      const current = activeSessionRef.current;
      if (current.sessionId) {
        terminarSesionBeacon({
          codigo: student.codigo,
          chat_id: current.chatId,
          session_id: current.sessionId,
        });
      }
    };
    window.addEventListener("pagehide", onPageHide);
    return () => window.removeEventListener("pagehide", onPageHide);
  }, [student.codigo]);

  // Limpia temporizadores/peticiones al desmontar
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
    };
  }, []);

  // Cierra el drawer móvil con tecla Esc
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  // Inactividad (13 min aviso, 15 min cierre automático)
  const { showWarning: inactivityWarningOpen, confirmStillHere } = useInactivityTimer({
    enabled: Boolean(activeMode && sessionId),
    onTimeout: () => {
      if (sessionId) {
        onEndSession(activeChatId, sessionId, "inactividad");
      }
    },
  });

  const handleNewChat = () => {
    abortRef.current?.abort();
    setActiveChatId(null);
    setActiveMode(null);
    setSessionId(null);
    setMessages([]);
    setDraft("");
    setSendError(null);
    setHintError(null);
    setDrawerOpen(false);
  };

  const handleSelectMode = (mode: ChatMode) => {
    const newSessionId = crypto.randomUUID();
    setActiveChatId(null);
    setActiveMode(mode);
    setSessionId(newSessionId);
    setSendError(null);
    setHintError(null);
    setMessages([
      {
        id: `welcome-${newSessionId}`,
        rol: "ecos",
        texto: CHAT_MODE_META[mode].welcomeMessage,
        fecha: new Date().toISOString(),
      },
    ]);
    setFocusTrigger((n) => n + 1);
  };

  const handleOpenChat = async (chat: ChatSummary) => {
    abortRef.current?.abort();
    setDrawerOpen(false);
    setLoadingChat(true);
    setSendError(null);
    setHintError(null);
    try {
      const loaded = await obtenerChat(student.codigo, chat.chat_id);
      const newSessionId = crypto.randomUUID(); // Retomar abre sesión nueva
      setActiveChatId(loaded.chat_id);
      setActiveMode(loaded.modo);
      setSessionId(newSessionId);
      setMessages(loaded.mensajes);
      setFocusTrigger((n) => n + 1);
    } catch (err) {
      setSendError(
        err instanceof EcosApiError
          ? err.message
          : "No pudimos conectar con Ecos. Intenta de nuevo.",
      );
    } finally {
      setLoadingChat(false);
    }
  };

  const sendText = useCallback(
    async (rawToSend: string) => {
      if (!activeMode || !sessionId || !rawToSend.trim()) return;
      const formatted = formatStudentMessageForSend(rawToSend);
      const optimisticId = `stu-${crypto.randomUUID()}`;
      const studentMsg: ChatMessage = {
        id: optimisticId,
        rol: "estudiante",
        texto: formatted,
        fecha: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, studentMsg]);
      setDraft("");
      setSendError(null);
      setHintError(null);
      setLastFailedMessage(null);
      setIsThinking(true);
      setThinkingSlow(false);

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      if (slowTimerRef.current) clearTimeout(slowTimerRef.current);
      slowTimerRef.current = setTimeout(() => setThinkingSlow(true), 10_000);

      try {
        const res = await enviarMensaje({
          codigo: student.codigo,
          materia_id: subject.id,
          chat_id: activeChatId,
          session_id: sessionId,
          modo: activeMode,
          mensaje: formatted,
          signal: controller.signal,
        });

        const isNewChat = activeChatId === null;
        setActiveChatId(res.chat_id);
        const nowIso = new Date().toISOString();
        setChats((prev) => {
          if (isNewChat || !prev.some((c) => c.chat_id === res.chat_id)) {
            return [
              { chat_id: res.chat_id, titulo: res.titulo, modo: activeMode, actualizado_en: nowIso },
              ...prev,
            ];
          }
          return prev.map((c) =>
            c.chat_id === res.chat_id ? { ...c, actualizado_en: nowIso } : c,
          );
        });

        const ecosMsg: ChatMessage = {
          id: `eco-${crypto.randomUUID()}`,
          rol: "ecos",
          texto: res.respuesta.texto,
          pistas_disponibles: res.respuesta.pistas_disponibles,
          fecha: nowIso,
        };
        setMessages((prev) => [...prev, ecosMsg]);
      } catch (err) {
        // Conserva lo escrito si falla el envío
        setMessages((prev) => prev.filter((m) => m.id !== optimisticId));
        setDraft(rawToSend);
        setLastFailedMessage(rawToSend);
        if (err instanceof EcosApiError && err.code === "TIMEOUT") {
          setSendError("Ecos no pudo responder. Tu mensaje no se perdió.");
        } else {
          setSendError("Ecos no pudo responder. Tu mensaje no se perdió.");
        }
      } finally {
        if (slowTimerRef.current) {
          clearTimeout(slowTimerRef.current);
          slowTimerRef.current = null;
        }
        setIsThinking(false);
        setThinkingSlow(false);
        setFocusTrigger((n) => n + 1);
      }
    },
    [activeChatId, activeMode, sessionId, student.codigo, subject.id],
  );

  const handleRequestHint = useCallback(
    async (messageId: string, tipo: HintType) => {
      if (!activeChatId || !sessionId) return;
      setLoadingHintKey(`${messageId}:${tipo}`);
      setHintError(null);
      try {
        const hint = await pedirPista({
          codigo: student.codigo,
          chat_id: activeChatId,
          session_id: sessionId,
          tipo,
        });
        setMessages((prev) =>
          prev.map((m) =>
            m.id === messageId
              ? { ...m, pistas: [...(m.pistas ?? []), hint] }
              : m,
          ),
        );
      } catch {
        setHintError("No pudimos cargar esa pista. Intenta de nuevo.");
      } finally {
        setLoadingHintKey(null);
      }
    },
    [activeChatId, sessionId, student.codigo],
  );

  const handleConfirmDelete = async () => {
    if (!chatToDelete) return;
    setDeletingChat(true);
    try {
      await borrarChat(student.codigo, chatToDelete.chat_id);
      setChats((prev) => prev.filter((c) => c.chat_id !== chatToDelete.chat_id));
      if (activeChatId === chatToDelete.chat_id) {
        handleNewChat();
      }
      setChatToDelete(null);
    } catch {
      setChatsError("No pudimos borrar ese chat. Intenta de nuevo.");
    } finally {
      setDeletingChat(false);
    }
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center justify-between gap-2 border-b border-sidebar-border p-3">
        <h2 className="text-base font-bold text-primary">Mis chats</h2>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Cerrar lista de chats"
          className="flex size-11 items-center justify-center rounded-xl text-foreground hover:bg-secondary lg:hidden"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </div>

      <div className="p-3">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:opacity-95"
        >
          <Plus className="size-4" aria-hidden="true" />
          <span>Nuevo chat</span>
        </button>
      </div>

      <nav aria-label="Lista de chats anteriores" className="flex-1 overflow-y-auto px-3 pb-4">
        {chatsLoading ? (
          <div className="space-y-2.5">
            <div className="h-14 animate-pulse rounded-xl bg-secondary" />
            <div className="h-14 animate-pulse rounded-xl bg-secondary/70" />
            <div className="h-14 animate-pulse rounded-xl bg-secondary/50" />
          </div>
        ) : chatsError ? (
          <div className="space-y-2 rounded-xl border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
            <p>{chatsError}</p>
            <button
              type="button"
              onClick={() => void loadChats()}
              className="min-h-11 rounded-xl border border-control-border bg-card px-3 py-1.5 text-sm font-medium text-foreground"
            >
              Reintentar
            </button>
          </div>
        ) : chats.length === 0 ? (
          <p className="px-2 py-6 text-center text-sm text-muted-foreground">
            Aquí aparecerán tus chats.
          </p>
        ) : (
          <ul className="space-y-2">
            {chats.map((chat) => {
              const isCurrent = chat.chat_id === activeChatId;
              return (
                <li
                  key={chat.chat_id}
                  className={`flex items-center gap-1 rounded-xl border transition-colors ${
                    isCurrent
                      ? "border-primary bg-secondary"
                      : "border-transparent bg-background/60 hover:bg-secondary/70"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => void handleOpenChat(chat)}
                    aria-current={isCurrent ? "page" : undefined}
                    className="min-h-12 min-w-0 flex-1 px-3 py-2 text-left"
                  >
                    <p className="truncate text-sm font-semibold text-foreground">{chat.titulo}</p>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <span className="truncate">{CHAT_MODE_META[chat.modo].label}</span>
                      <span aria-hidden="true">·</span>
                      <span className="shrink-0">{formatRelativeDateEs(chat.actualizado_en)}</span>
                    </p>
                  </button>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        type="button"
                        aria-label={`Opciones de ${chat.titulo}`}
                        className="flex size-11 shrink-0 items-center justify-center rounded-xl text-foreground hover:bg-accent"
                      >
                        <MoreVertical className="size-4" aria-hidden="true" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-xl">
                      <DropdownMenuItem
                        onClick={() => setChatToDelete(chat)}
                        className="min-h-11 cursor-pointer gap-2 text-destructive focus:text-destructive"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        <span>Borrar chat</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </li>
              );
            })}
          </ul>
        )}
      </nav>
    </div>
  );

  return (
    <div className="flex h-dvh w-full flex-col overflow-hidden bg-background">
      <a
        href="#ecos-main-chat"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-2.5 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Saltar al chat
      </a>

      {!isOnline && (
        <div
          role="status"
          aria-live="assertive"
          className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 bg-destructive px-4 py-2 text-sm font-medium text-destructive-foreground shadow-sm"
        >
          <WifiOff className="size-4 shrink-0" aria-hidden="true" />
          <span>Sin conexión a internet. Revisa tu red e intenta de nuevo.</span>
        </div>
      )}

      {/* Encabezado compacto */}
      <header className="grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-ecos-bubble-border bg-card px-3 py-2 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          {/* Botón menú en móvil y tablet vertical (< 1024px) */}
          <button
            type="button"
            aria-label="Abrir Mis chats"
            onClick={() => setDrawerOpen(true)}
            className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-control-border bg-background text-foreground hover:bg-secondary lg:hidden"
          >
            <Menu className="size-5" aria-hidden="true" />
          </button>

          {/* Botón plegar barra lateral en tablet horizontal (1024px–1279px) */}
          <button
            type="button"
            aria-label={tabletSidebarCollapsed ? "Mostrar Mis chats" : "Ocultar Mis chats"}
            onClick={() => setTabletSidebarCollapsed((c) => !c)}
            className="hidden size-11 shrink-0 items-center justify-center rounded-xl border border-control-border bg-background text-foreground hover:bg-secondary lg:flex xl:hidden"
          >
            {tabletSidebarCollapsed ? (
              <PanelLeftOpen className="size-5" aria-hidden="true" />
            ) : (
              <PanelLeftClose className="size-5" aria-hidden="true" />
            )}
          </button>

          <img
            src={iconAsset.url}
            alt=""
            width={34}
            height={34}
            className="size-8 shrink-0 sm:size-9"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-base font-bold text-primary sm:text-lg">Ecos</span>
              {isDemo && (
                <span className="shrink-0 rounded-full bg-accent px-2.5 py-0.5 text-xs font-semibold text-accent-foreground">
                  Modo demo
                </span>
              )}
            </div>
            <p className="truncate text-xs text-muted-foreground sm:text-sm">
              {subject.nombre} · {subject.curso}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setReadingOpen(true)}
            aria-label="Ajustes de lectura"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-control-border bg-background px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary"
          >
            <SlidersHorizontal className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="hidden md:inline">Ajustes de lectura</span>
          </button>
          <button
            type="button"
            onClick={() => onExit(activeChatId, sessionId)}
            aria-label="Salir"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-control-border bg-background px-3 py-2 text-sm font-medium text-foreground hover:bg-secondary"
          >
            <LogOut className="size-4 shrink-0 text-primary" aria-hidden="true" />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {/* Barra lateral fija en tablet horizontal (264px, plegable) y desktop (280px) */}
        <aside
          className={`hidden shrink-0 border-r border-sidebar-border xl:block xl:w-[280px] ${
            tabletSidebarCollapsed ? "lg:hidden" : "lg:block lg:w-[264px]"
          }`}
        >
          {sidebarContent}
        </aside>

        {/* Panel deslizable en móvil y tablet vertical */}
        {drawerOpen && (
          <div className="fixed inset-0 z-40 flex lg:hidden">
            <div
              aria-hidden="true"
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-foreground/35"
            />
            <aside
              role="dialog"
              aria-modal="true"
              aria-label="Mis chats"
              className="relative z-10 h-full w-72 max-w-[85vw] border-r border-sidebar-border shadow-lg"
            >
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Área principal */}
        <main id="ecos-main-chat" className="flex min-w-0 flex-1 flex-col overflow-hidden">
          {loadingChat ? (
            <div className="mx-auto w-full max-w-[760px] space-y-4 p-6" aria-busy="true">
              <div className="h-8 w-56 animate-pulse rounded-xl bg-secondary" />
              <div className="h-24 w-full animate-pulse rounded-xl bg-secondary/70" />
              <div className="h-20 w-4/5 animate-pulse rounded-xl bg-secondary/60" />
            </div>
          ) : !activeMode ? (
            /* C1 · Selección de modo */
            <div className="flex flex-1 flex-col items-center justify-center overflow-y-auto px-4 py-8">
              <div className="w-full max-w-4xl">
                <h1 className="text-center text-2xl font-bold tracking-tight text-primary sm:text-3xl">
                  ¿Qué quieres hacer hoy, {student.nombre}?
                </h1>
                <p className="mt-2 text-center text-base text-muted-foreground">
                  Elige una opción para comenzar tu chat con Ecos.
                </p>

                <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  {MODE_CARDS.map(({ mode, Icon }) => {
                    const meta = CHAT_MODE_META[mode];
                    return (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => handleSelectMode(mode)}
                        className="flex min-h-40 flex-col items-start rounded-xl border border-ecos-bubble-border bg-card p-5 text-left shadow-2xs transition-colors hover:border-primary hover:bg-secondary/50"
                      >
                        <div className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
                          <Icon className="size-6" aria-hidden="true" />
                        </div>
                        <h2 className="mt-4 text-lg font-bold text-primary">{meta.cardTitle}</h2>
                        <p className="mt-1.5 text-sm text-muted-foreground">
                          {meta.cardDescription}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* C2 / C3 · Chat activo */
            <>
              <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-ecos-bubble-border bg-background/90 px-3 py-2 sm:px-6">
                <div className="flex min-w-0 items-center gap-2">
                  <h1 className="sr-only">Chat de {CHAT_MODE_META[activeMode].label} con Ecos</h1>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground">
                    <CheckCircle2 className="size-4 text-success-foreground" aria-hidden="true" />
                    <span>{CHAT_MODE_META[activeMode].label}</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (sessionId) onEndSession(activeChatId, sessionId, "boton");
                  }}
                  className="min-h-11 rounded-xl border border-control-border bg-card px-3.5 py-2 text-sm font-semibold text-primary hover:bg-secondary"
                >
                  Terminar sesión
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto">
                <ChatMessageList
                  messages={messages}
                  isThinking={isThinking}
                  thinkingSlow={thinkingSlow}
                  sendError={sendError}
                  onRetrySend={() => {
                    if (lastFailedMessage) void sendText(lastFailedMessage);
                  }}
                  canRequestHints={Boolean(activeChatId && sessionId)}
                  loadingHintKey={loadingHintKey}
                  hintError={hintError}
                  onRequestHint={(msgId, tipo) => void handleRequestHint(msgId, tipo)}
                />
              </div>

              <ChatComposer
                value={draft}
                onChange={setDraft}
                placeholder={CHAT_MODE_META[activeMode].placeholder}
                disabled={isThinking}
                isOnline={isOnline}
                onSend={() => void sendText(draft)}
                focusTrigger={focusTrigger}
              />
            </>
          )}
        </main>
      </div>

      {/* Diálogo: Ajustes de lectura */}
      <ReadingSettingsDialog
        open={readingOpen}
        onOpenChange={setReadingOpen}
        settings={readingSettings}
        onUpdate={onUpdateReading}
        onReset={onResetReading}
      />

      {/* Diálogo: Confirmar borrado de chat */}
      <AlertDialog
        open={Boolean(chatToDelete)}
        onOpenChange={(open) => {
          if (!open && !deletingChat) setChatToDelete(null);
        }}
      >
        <AlertDialogContent className="rounded-xl border-ecos-bubble-border bg-card">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-xl text-primary">¿Borrar este chat?</AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              No podrás recuperarlo.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel
              disabled={deletingChat}
              className="min-h-11 rounded-xl border-control-border text-base"
            >
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deletingChat}
              onClick={(e) => {
                e.preventDefault();
                void handleConfirmDelete();
              }}
              className="min-h-11 rounded-xl bg-destructive text-base text-destructive-foreground hover:bg-destructive/90"
            >
              {deletingChat ? "Borrando…" : "Borrar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Diálogo: Inactividad a los 13 minutos (pide elección explícita, no se cierra con Esc) */}
      <AlertDialog open={inactivityWarningOpen}>
        <AlertDialogContent
          onEscapeKeyDown={(e) => e.preventDefault()}
          className="rounded-xl border-ecos-bubble-border bg-card"
        >
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-xl text-primary">
              <AlertCircle className="size-5" aria-hidden="true" />
              <span>¿Sigues ahí?</span>
            </AlertDialogTitle>
            <AlertDialogDescription className="text-base text-muted-foreground">
              Tu sesión se cerrará en 2 minutos para guardar tu avance.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <button
              type="button"
              onClick={() => {
                if (sessionId) onEndSession(activeChatId, sessionId, "boton");
              }}
              className="min-h-11 rounded-xl border border-control-border bg-card px-4 py-2 text-base font-medium text-foreground hover:bg-secondary"
            >
              Terminar sesión
            </button>
            <button
              type="button"
              onClick={confirmStillHere}
              className="min-h-11 rounded-xl bg-primary px-5 py-2 text-base font-semibold text-primary-foreground hover:opacity-95"
            >
              Sigo aquí
            </button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}