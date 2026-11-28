import { Button } from "@/components/ui/button";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  LogOut,
  Menu,
  MoreVertical,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Info,
  ChevronUp,
  Trash2,
  WifiOff,
  X,
} from "lucide-react";
import iconAsset from "@/assets/ecos-icono.png.asset.json";
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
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
  terminarSesion,
} from "@/lib/ecosApi";
import { formatStudentMessageForSend } from "@/lib/mathUtils";
import {
  CHAT_MODE_META,
  type ChatMessage,
  type ChatMode,
  type ChatSummary,
  type CloseReason,
  type HintType,
  type ReadingSettings,
  type StudentInfo,
  type StudentSubject,
} from "@/lib/types";

import { StudentAvatar } from "@/components/StudentAvatar";
import { FULL_NOTICE_TEXT, PRIVACY_POINTS } from "@/pages/PrivacyNoticePage";
import { DialogContent, DialogDescription, DialogHeader } from "@/components/ui/dialog";
import { toggleDraftMode, filterChatsBySubject, formatChatDate } from "@/lib/chatRules";

interface WorkspacePageProps {
  student: StudentInfo;
  subjects: StudentSubject[];
  isDemo: boolean;
  isOnline: boolean;
  readingSettings: ReadingSettings;
  onUpdateReading: (patch: Partial<ReadingSettings>) => void;
  onResetReading: () => void;
  onEndSession: (chatId: string | null, sessionId: string, reason: CloseReason) => void;
  onExit: (chatId: string | null, sessionId: string | null) => void;
  initialModeSelectKey: number;
}

export default function WorkspacePage({
  student,
  subjects,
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
  const [activeMode, setActiveMode] = useState<ChatMode>("general");
  const [modeLocked, setModeLocked] = useState(false);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(() =>
    subjects.some((item) => item.id === "matematica-8vo")
      ? ["matematica-8vo"]
      : subjects.slice(0, 1).map((item) => item.id),
  );
  const [attachments, setAttachments] = useState<string[]>([]);
  const [subjectFilter, setSubjectFilter] = useState("todas");
  const [infoOpen, setInfoOpen] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(() => crypto.randomUUID());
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
      setActiveMode("general");
      setModeLocked(false);
      setAttachments([]);
      setSessionId(crypto.randomUUID());
      setMessages([]);
      setDraft("");
      setSendError(null);
    }
  }, [initialModeSelectKey]);

  const loadChats = useCallback(async () => {
    setChatsLoading(true);
    setChatsError(null);
    try {
      const list = await listarChats(student.codigo);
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
  }, [student.codigo]);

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

  // Al girar a una pantalla ancha, cierra el panel modal y usa la barra fija.
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const closeDrawer = () => {
      if (media.matches) setDrawerOpen(false);
    };
    media.addEventListener("change", closeDrawer);
    return () => media.removeEventListener("change", closeDrawer);
  }, []);

  // Warning at 28 minutes, fixed close at 30 minutes
  const { showWarning: inactivityWarningOpen, confirmStillHere } = useInactivityTimer({
    enabled: Boolean(activeMode && sessionId),
    onTimeout: () => {
      if (sessionId) {
        onEndSession(activeChatId, sessionId, "inactividad");
      }
    },
  });

  const closeCurrentQuietly = () => {
    const current = activeSessionRef.current;
    if (current.sessionId)
      void terminarSesion({
        codigo: student.codigo,
        chat_id: current.chatId,
        session_id: current.sessionId,
        motivo: "boton",
      }).catch(() => {});
  };

  const handleNewChat = () => {
    closeCurrentQuietly();
    abortRef.current?.abort();
    setIsThinking(false);
    setThinkingSlow(false);
    setLoadingChat(false);
    setLastFailedMessage(null);
    setActiveChatId(null);
    setActiveMode("general");
    setModeLocked(false);
    setAttachments([]);
    setSelectedSubjects(
      subjects.some((item) => item.id === "matematica-8vo")
        ? ["matematica-8vo"]
        : subjects.slice(0, 1).map((item) => item.id),
    );
    setSessionId(crypto.randomUUID());
    setMessages([]);
    setDraft("");
    setSendError(null);
    setHintError(null);
    setDrawerOpen(false);
  };

  const handleSelectMode = (mode: ChatMode) => {
    setActiveMode((current) => toggleDraftMode(current, mode, modeLocked));
  };

  const handleOpenChat = async (chat: ChatSummary) => {
    closeCurrentQuietly();
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setIsThinking(false);
    setLastFailedMessage(null);
    setDrawerOpen(false);
    setLoadingChat(true);
    setSendError(null);
    setHintError(null);
    try {
      const loaded = await obtenerChat(student.codigo, chat.chat_id, controller.signal);
      if (controller.signal.aborted) return;
      const newSessionId = crypto.randomUUID(); // Retomar abre sesión nueva
      setActiveChatId(loaded.chat_id);
      setActiveMode(loaded.modo);
      setModeLocked(true);
      setSelectedSubjects(loaded.materias);
      setAttachments([]);
      setDraft("");
      setSessionId(newSessionId);
      setMessages(loaded.mensajes);
      setFocusTrigger((n) => n + 1);
    } catch (err) {
      if (controller.signal.aborted) return;
      setSendError(
        err instanceof EcosApiError
          ? err.message
          : "No pudimos conectar con Ecos. Intenta de nuevo.",
      );
    } finally {
      if (!controller.signal.aborted) setLoadingChat(false);
    }
  };

  const sendText = useCallback(
    async (rawToSend: string) => {
      if (!rawToSend.trim() || isThinking || !isOnline) return;
      const currentSession = sessionId ?? crypto.randomUUID();
      setSessionId(currentSession);
      setModeLocked(true);
      const formatted = formatStudentMessageForSend(rawToSend);
      const optimisticId = `stu-${crypto.randomUUID()}`;
      const studentMsg: ChatMessage = {
        id: optimisticId,
        rol: "estudiante",
        texto: formatted,
        archivos: [...attachments],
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
          materias: selectedSubjects,
          chat_id: activeChatId,
          session_id: currentSession,
          modo: activeMode,
          mensaje: formatted,
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;
        setAttachments([]);
        const isNewChat = activeChatId === null;
        setActiveChatId(res.chat_id);
        const nowIso = new Date().toISOString();
        setChats((prev) => {
          if (isNewChat || !prev.some((c) => c.chat_id === res.chat_id)) {
            return [
              {
                chat_id: res.chat_id,
                titulo: res.titulo,
                modo: activeMode,
                materias: [...selectedSubjects],
                actualizado_en: nowIso,
              },
              ...prev,
            ];
          }
          return prev.map((c) =>
            c.chat_id === res.chat_id
              ? { ...c, materias: [...selectedSubjects], actualizado_en: nowIso }
              : c,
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
        if (controller.signal.aborted) return;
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
        if (controller.signal.aborted) return;
        if (slowTimerRef.current) {
          clearTimeout(slowTimerRef.current);
          slowTimerRef.current = null;
        }
        setIsThinking(false);
        setThinkingSlow(false);
        setFocusTrigger((n) => n + 1);
      }
    },
    [
      activeChatId,
      activeMode,
      sessionId,
      student.codigo,
      selectedSubjects,
      attachments,
      isThinking,
      isOnline,
    ],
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
          prev.map((m) => (m.id === messageId ? { ...m, pistas: [...(m.pistas ?? []), hint] } : m)),
        );
      } catch {
        setHintError("No pudimos cargar esa pista. Intenta de nuevo.");
      } finally {
        setLoadingHintKey(null);
      }
    },
    [activeChatId, sessionId, student.codigo],
  );

  const handleRetrySend = useCallback(() => {
    if (lastFailedMessage) void sendText(lastFailedMessage);
  }, [lastFailedMessage, sendText]);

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

  const filteredChats = filterChatsBySubject(chats, subjectFilter);
  const currentChat = chats.find((chat) => chat.chat_id === activeChatId);
  const chatTitle =
    currentChat?.titulo ?? (messages.length ? "Conversación con Ecos" : "Nuevo chat");
  const currentDate = currentChat?.actualizado_en ?? messages[0]?.fecha ?? new Date().toISOString();
  const endToSummary = () => onEndSession(activeChatId, sessionId ?? crypto.randomUUID(), "salir");

  const sidebarContent = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center justify-between gap-2 px-4 pt-5">
        <h2 className="text-lg font-bold text-primary">Mis chats</h2>
        <Button
          variant="ecos"
          size="ecos"
          onClick={() => setDrawerOpen(false)}
          aria-label="Cerrar lista de chats"
          className="size-11 lg:hidden"
        >
          <X className="size-5" />
        </Button>
      </div>
      <div className="p-3">
        <Button
          size="ecos"
          onClick={handleNewChat}
          className="min-h-12 w-full rounded-xl px-4 py-3"
        >
          <Plus className="size-4" />
          Nuevo chat
        </Button>
      </div>
      {isDemo && <p className="px-4 pb-2 text-xs font-semibold text-muted-foreground">Modo demo</p>}
      <div
        aria-label="Filtrar chats por materia"
        className="flex max-h-40 shrink-0 flex-wrap gap-1 overflow-y-auto px-3 pb-3"
      >
        {[{ id: "todas", nombre: "Todas" }, ...subjects].map((item) => (
          <Button
            key={item.id}
            size="ecos"
            variant="ecos"
            aria-pressed={subjectFilter === item.id}
            onClick={() => setSubjectFilter(item.id)}
            className={`min-h-11 rounded-full px-3 py-2 text-sm ${subjectFilter === item.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}
          >
            {item.nombre}
          </Button>
        ))}
      </div>
      <nav
        aria-label="Lista de chats anteriores"
        className="min-h-0 flex-1 overflow-y-auto px-3 pb-3"
      >
        {chatsLoading ? (
          <div aria-busy="true" className="space-y-3">
            <div className="h-24 animate-pulse rounded-xl bg-secondary" />
            <div className="h-24 animate-pulse rounded-xl bg-secondary" />
          </div>
        ) : chatsError ? (
          <div role="alert">
            <p>{chatsError}</p>
            <Button
              variant="outline"
              size="ecos"
              className="mt-2 min-h-11 px-3"
              onClick={() => void loadChats()}
            >
              Reintentar
            </Button>
          </div>
        ) : filteredChats.length === 0 ? (
          <p className="p-3 text-sm text-muted-foreground">
            {chats.length ? "No hay chats de esta materia." : "Aquí aparecerán tus chats."}
          </p>
        ) : (
          <ul className="space-y-2">
            {filteredChats.map((chat) => (
              <li
                key={chat.chat_id}
                className={`flex items-start rounded-xl ${chat.chat_id === activeChatId ? "bg-secondary" : "hover:bg-secondary/60"}`}
              >
                <Button
                  variant="ecos"
                  size="ecos"
                  onClick={() => void handleOpenChat(chat)}
                  aria-current={chat.chat_id === activeChatId ? "page" : undefined}
                  className="block min-w-0 flex-1 px-3 py-3 text-left"
                >
                  <span className="block break-words text-sm font-semibold">{chat.titulo}</span>
                  <span className="ecos-mode-tag mt-2 inline-flex">
                    {CHAT_MODE_META[chat.modo].label}
                  </span>
                  <span className="mt-2 block text-xs text-muted-foreground">
                    {formatChatDate(chat.actualizado_en)}
                  </span>
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ecos"
                      size="ecos"
                      aria-label={`Opciones de ${chat.titulo}`}
                      className="mt-1 flex size-11 shrink-0 items-center justify-center rounded-xl"
                    >
                      <MoreVertical className="size-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      className="min-h-11 gap-2 text-destructive"
                      onClick={() => setChatToDelete(chat)}
                    >
                      <Trash2 className="size-4" />
                      Borrar chat
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </li>
            ))}
          </ul>
        )}
      </nav>
      <div className="shrink-0 border-t border-sidebar-border/35 p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ecos"
              size="ecos"
              aria-label={`Perfil de ${student.nombre}`}
              className="flex min-h-16 w-full items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-secondary"
            >
              <StudentAvatar />
              <span className="min-w-0 flex-1">
                <span className="block break-words text-sm font-semibold">{student.nombre}</span>
                <span className="block text-sm text-muted-foreground">{student.curso}</span>
              </span>
              <ChevronUp className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="top" align="start" className="w-64 max-w-[85vw]">
            {student.colegio && (
              <p className="border-b border-border/35 px-3 py-3 text-sm text-muted-foreground">
                {student.colegio}
              </p>
            )}
            <DropdownMenuItem
              className="min-h-11 gap-2"
              onSelect={() => {
                setDrawerOpen(false);
                setReadingOpen(true);
              }}
            >
              <Settings className="size-4" />
              Configuración
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-11 gap-2"
              onSelect={() => {
                setDrawerOpen(false);
                setInfoOpen(true);
              }}
            >
              <Info className="size-4" />
              Más información
            </DropdownMenuItem>
            <DropdownMenuItem
              className="min-h-11 gap-2 text-destructive"
              onSelect={() => onExit(activeChatId, sessionId)}
            >
              <LogOut className="size-4" />
              Cerrar sesión
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
  const composer = (
    <ChatComposer
      value={draft}
      onChange={setDraft}
      mode={activeMode}
      modeLocked={modeLocked}
      onModeChange={handleSelectMode}
      subjects={subjects}
      selectedSubjects={selectedSubjects}
      onSubjectsChange={setSelectedSubjects}
      attachments={attachments}
      onAttachmentsChange={setAttachments}
      disabled={isThinking || loadingChat}
      isOnline={isOnline}
      onSend={() => void sendText(draft)}
      focusTrigger={focusTrigger}
    />
  );

  return (
    <div className="ecos-backdrop flex h-dvh w-full flex-col overflow-hidden">
      <a
        href="#ecos-main-chat"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
      >
        Saltar al chat
      </a>
      {!isOnline && (
        <div
          role="status"
          className="fixed inset-x-0 top-0 z-50 flex items-center justify-center gap-2 bg-destructive px-4 py-2 text-sm text-destructive-foreground"
        >
          <WifiOff className="size-4 shrink-0" />
          Sin conexión a internet. Revisa tu red e intenta de nuevo.
        </div>
      )}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        <aside
          className={`hidden shrink-0 border-r border-sidebar-border/35 xl:block xl:w-[296px] ${tabletSidebarCollapsed ? "lg:hidden" : "lg:block lg:w-[280px]"}`}
        >
          {sidebarContent}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border/35 px-3 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-2">
              <Dialog open={drawerOpen} onOpenChange={setDrawerOpen}>
                <DialogTrigger asChild>
                  <Button
                    variant="ecos"
                    size="ecos"
                    aria-label="Abrir Mis chats"
                    className="flex size-11 shrink-0 items-center justify-center rounded-xl hover:bg-card/60 lg:hidden"
                  >
                    <Menu className="size-5" />
                  </Button>
                </DialogTrigger>
                <DialogPortal>
                  <DialogOverlay className="lg:hidden" />
                  <DialogPrimitive.Content
                    aria-describedby={undefined}
                    className="fixed inset-y-0 left-0 z-50 w-80 max-w-[90vw] bg-sidebar shadow-lg lg:hidden"
                  >
                    <DialogTitle className="sr-only">Mis chats</DialogTitle>
                    {sidebarContent}
                  </DialogPrimitive.Content>
                </DialogPortal>
              </Dialog>
              <Button
                variant="ecos"
                size="ecos"
                aria-label={tabletSidebarCollapsed ? "Mostrar Mis chats" : "Ocultar Mis chats"}
                onClick={() => setTabletSidebarCollapsed((value) => !value)}
                className="hidden size-11 shrink-0 items-center justify-center lg:flex xl:hidden"
              >
                {tabletSidebarCollapsed ? (
                  <PanelLeftOpen className="size-5" />
                ) : (
                  <PanelLeftClose className="size-5" />
                )}
              </Button>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <p className="break-words text-base font-semibold text-primary">{chatTitle}</p>
                  {modeLocked && (
                    <span className="ecos-mode-tag">{CHAT_MODE_META[activeMode].label}</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{formatChatDate(currentDate)}</p>
              </div>
            </div>
            <Button
              variant="destructive"
              size="ecos"
              onClick={endToSummary}
              className="min-h-11 shrink-0 rounded-xl px-4 py-2"
            >
              <LogOut className="size-4" />
              Salir
            </Button>
          </header>
          <main
            id="ecos-main-chat"
            tabIndex={-1}
            className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden"
          >
            {loadingChat ? (
              <div className="mx-auto w-full max-w-[760px] space-y-4 p-6" aria-busy="true">
                <div className="h-24 animate-pulse rounded-xl bg-secondary" />
                <div className="h-24 animate-pulse rounded-xl bg-secondary" />
              </div>
            ) : messages.length === 0 ? (
              <div className="ecos-chat-scroll flex min-h-0 flex-1 flex-col items-center overflow-y-auto">
                <div className="my-auto w-full py-5 sm:py-8">
                  <img
                    src={iconAsset.url}
                    alt=""
                    width={136}
                    height={136}
                    className="ecos-mascot mx-auto size-28 rounded-full sm:size-34"
                  />
                  <h1 className="mx-auto mt-5 max-w-[760px] px-5 text-center text-2xl font-semibold text-primary">
                    Hola, {student.nombre.split(" ")[0]}. ¿En qué te ayudo hoy?
                  </h1>
                  <div className="mt-5">{composer}</div>
                  {sendError && (
                    <div role="alert" className="mx-auto max-w-[760px] px-6 text-destructive">
                      {sendError}
                      <Button
                        variant="outline"
                        size="ecos"
                        onClick={handleRetrySend}
                        className="ml-3 min-h-11 px-3"
                      >
                        Reintentar
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <>
                <h1 className="sr-only">{chatTitle} · Ecos</h1>
                <div
                  className="ecos-chat-scroll min-h-0 flex-1 overflow-y-auto"
                  tabIndex={0}
                  aria-label="Mensajes de la conversación"
                >
                  <ChatMessageList
                    messages={messages}
                    isThinking={isThinking}
                    thinkingSlow={thinkingSlow}
                    sendError={sendError}
                    onRetrySend={handleRetrySend}
                    canRequestHints={Boolean(activeChatId && sessionId)}
                    loadingHintKey={loadingHintKey}
                    hintError={hintError}
                    onRequestHint={handleRequestHint}
                  />
                </div>
                {composer}
              </>
            )}
          </main>
        </div>
      </div>
      <Dialog open={infoOpen} onOpenChange={setInfoOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Más información</DialogTitle>
            <DialogDescription className="sr-only">
              Aviso de Ecos para estudiantes y representantes
            </DialogDescription>
          </DialogHeader>
          <ul className="space-y-3">
            {PRIVACY_POINTS.map((point) => (
              <li key={point} className="flex gap-2">
                <CheckCircle2 className="mt-1 size-5 shrink-0 text-success-foreground" />
                {point}
              </li>
            ))}
          </ul>
          <h2 className="mt-3 text-lg font-semibold">Aviso para representantes</h2>
          <p className="text-base text-foreground">{FULL_NOTICE_TEXT}</p>
        </DialogContent>
      </Dialog>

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

      {/* Diálogo: Inactividad a los 28 minutos (pide elección explícita, no se cierra con Esc) */}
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
            <Button
              variant="ecos"
              size="ecos"
              type="button"
              onClick={() => {
                if (sessionId) onEndSession(activeChatId, sessionId, "boton");
              }}
              className="min-h-11 rounded-xl border border-control-border bg-card px-4 py-2 text-base font-medium text-foreground hover:bg-secondary"
            >
              Terminar sesión
            </Button>
            <Button
              variant="ecos"
              size="ecos"
              type="button"
              onClick={confirmStillHere}
              className="min-h-11 rounded-xl bg-primary px-5 py-2 text-base font-semibold text-primary-foreground hover:opacity-95"
            >
              Sigo aquí
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
