import {
  CHAT_MODE_META,
  endSessionResponseSchema,
  getChatResponseSchema,
  hintPayloadSchema,
  listChatsResponseSchema,
  okResponseSchema,
  sendMessageResponseSchema,
  validateStudentResponseSchema,
  type ChatMessage,
  type ChatMode,
  type ChatSummary,
  type CloseReason,
  type HintPayload,
  type HintType,
  type SessionSummary,
  type StudentInfo,
  type SubjectInfo,
  type StudentSubject,
} from "./types";
import {
  buildDemoHint,
  buildDemoReply,
  createInitialDemoChats,
  DEMO_SESSION_SUMMARY,
  DEMO_STUDENT,
  DEMO_SUBJECT,
  DEMO_SUBJECTS,
} from "./demoData";
import { formatRelativeDateEs } from "./mathUtils";

const REQUEST_TIMEOUT_MS = 45_000;

export class EcosApiError extends Error {
  public readonly code: "TIMEOUT" | "NETWORK" | "INVALID_RESPONSE" | "CONFIG";

  constructor(message: string, code: "TIMEOUT" | "NETWORK" | "INVALID_RESPONSE" | "CONFIG") {
    super(message);
    this.name = "EcosApiError";
    this.code = code;
  }
}

export function isDemoModeEnabled(): boolean {
  const envDemo = String(import.meta.env["VITE_MODO_DEMO"] ?? "").toLowerCase() === "true";
  if (envDemo) return true;
  if (!getWebhookUrl()) return true;
  if (typeof window !== "undefined") {
    const params = new URLSearchParams(window.location.search);
    if (params.get("demo") === "1") return true;
  }
  return false;
}

function getWebhookUrl(): string {
return String(import.meta.env["VITE_N8N_URL"] || "https://n8n.edgemarketing.tech/webhook/ecos").trim();
function delay(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException("Aborted", "AbortError"));
      return;
    }
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Aborted", "AbortError"));
    };
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function demoWaitMs(): number {
  return 1000 + Math.floor(Math.random() * 600);
}

// In-memory demo store (never persisted to localStorage)
let demoNoticeAccepted = false;
let demoState = createInitialDemoChats();

export function resetDemoState(): void {
  demoNoticeAccepted = false;
  demoState = createInitialDemoChats();
}

async function postWebhook<T>(
  payload: Record<string, unknown>,
  parse: (data: unknown) => T,
  externalSignal?: AbortSignal,
): Promise<T> {
  const url = getWebhookUrl();
  if (!url) {
    throw new EcosApiError("No pudimos conectar con Ecos. Intenta de nuevo.", "CONFIG");
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  const onExternalAbort = () => controller.abort();
  externalSignal?.addEventListener("abort", onExternalAbort, { once: true });
  if (externalSignal?.aborted) controller.abort();

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new EcosApiError("No pudimos conectar con Ecos. Intenta de nuevo.", "NETWORK");
    }

    const json: unknown = await response.json();
    try {
      return parse(json);
    } catch {
      throw new EcosApiError("No pudimos conectar con Ecos. Intenta de nuevo.", "INVALID_RESPONSE");
    }
  } catch (err) {
    if (err instanceof EcosApiError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new EcosApiError("Ecos no pudo responder. Tu mensaje no se perdió.", "TIMEOUT");
    }
    throw new EcosApiError("No pudimos conectar con Ecos. Intenta de nuevo.", "NETWORK");
  } finally {
    clearTimeout(timeoutId);
    externalSignal?.removeEventListener("abort", onExternalAbort);
  }
}

export interface ValidateStudentResult {
  valido: boolean;
  estudiante?: StudentInfo;
  materia?: SubjectInfo;
  aviso_aceptado: boolean;
  materias?: StudentSubject[];
}

export async function validarEstudiante(codigo: string): Promise<ValidateStudentResult> {
  if (isDemoModeEnabled()) {
    await delay(demoWaitMs());
    if (codigo.trim().toUpperCase() !== DEMO_STUDENT.codigo) {
      return { valido: false, aviso_aceptado: false };
    }
    return {
      valido: true,
      estudiante: DEMO_STUDENT,
      materia: DEMO_SUBJECT,
      materias: DEMO_SUBJECTS,
      aviso_aceptado: demoNoticeAccepted,
    };
  }

  const data = await postWebhook({ accion: "validar_estudiante", codigo }, (raw) =>
    validateStudentResponseSchema.parse(raw),
  );

  const result: ValidateStudentResult = {
    valido: data.valido,
    aviso_aceptado: Boolean(data.aviso_aceptado),
  };
  if (data.estudiante) {
    const { colegio, ...student } = data.estudiante;
    result.estudiante = { ...student, ...(colegio !== undefined ? { colegio } : {}) };
  }
  if (data.materia) result.materia = data.materia;
  if (data.materias) result.materias = data.materias;
  return result;
}

export async function aceptarAviso(codigo: string): Promise<{ ok: boolean }> {
  if (isDemoModeEnabled()) {
    await delay(600);
    demoNoticeAccepted = true;
    return { ok: true };
  }
  return postWebhook({ accion: "aceptar_aviso", codigo }, (raw) => okResponseSchema.parse(raw));
}

export async function listarChats(codigo: string): Promise<ChatSummary[]> {
  if (isDemoModeEnabled()) {
    await delay(500);
    return [...demoState.list];
  }
  const data = await postWebhook({ accion: "listar_chats", codigo }, (raw) =>
    listChatsResponseSchema.parse(raw),
  );
  return data.chats;
}

export async function obtenerChat(
  codigo: string,
  chat_id: string,
  signal?: AbortSignal,
): Promise<{
  chat_id: string;
  titulo: string;
  modo: ChatMode;
  materias: string[];
  mensajes: ChatMessage[];
}> {
  if (isDemoModeEnabled()) {
    await delay(500, signal);
    const found = demoState.list.find((c) => c.chat_id === chat_id);
    if (!found) {
      throw new EcosApiError("No pudimos conectar con Ecos. Intenta de nuevo.", "NETWORK");
    }
    const msgs = demoState.messagesByChat[chat_id] ?? [];
    return {
      chat_id: found.chat_id,
      titulo: found.titulo,
      modo: found.modo,
      materias: [...found.materias],
      mensajes: msgs.map((m) => ({ ...m })),
    };
  }

  const data = await postWebhook(
    { accion: "obtener_chat", codigo, chat_id },
    (raw) => getChatResponseSchema.parse(raw),
    signal,
  );
  return {
    chat_id: data.chat_id,
    titulo: data.titulo,
    modo: data.modo,
    materias: data.materias,
    mensajes: data.mensajes.map((m, idx) => {
      const msg: ChatMessage = {
        id: `${data.chat_id}-${idx}-${m.fecha}`,
        rol: m.rol,
        texto: m.texto,
        fecha: m.fecha,
      };
      if (m.pistas_disponibles !== undefined) {
        msg.pistas_disponibles = m.pistas_disponibles;
      }
      if (m.archivos) msg.archivos = m.archivos;
      if (m.pista) {
        msg.pista = m.pista;
      }
      return msg;
    }),
  };
}

export interface SendMessageParams {
  codigo: string;
  materias: string[];
  chat_id: string | null;
  session_id: string;
  modo: ChatMode;
  mensaje: string;
  signal?: AbortSignal;
}

export interface SendMessageResult {
  chat_id: string;
  titulo: string;
  respuesta: {
    texto: string;
    pistas_disponibles: boolean;
  };
}

export async function enviarMensaje(params: SendMessageParams): Promise<SendMessageResult> {
  if (isDemoModeEnabled()) {
    await delay(demoWaitMs(), params.signal);
    const reply = buildDemoReply(params.mensaje, params.modo);
    const nowIso = new Date().toISOString();
    const chatId = params.chat_id ?? `demo-chat-${crypto.randomUUID().slice(0, 8)}`;
    const existing = demoState.list.find((c) => c.chat_id === chatId);
    const titulo = existing?.titulo ?? reply.tituloSugerido;

    if (!existing) {
      demoState.list = [
        {
          chat_id: chatId,
          titulo,
          modo: params.modo,
          materias: [...params.materias],
          actualizado_en: nowIso,
        },
        ...demoState.list,
      ];
      demoState.messagesByChat[chatId] = [];
    } else {
      existing.actualizado_en = nowIso;
      existing.materias = [...params.materias];
    }

    const history = demoState.messagesByChat[chatId] ?? [];
    history.push(
      {
        id: `stu-${crypto.randomUUID().slice(0, 8)}`,
        rol: "estudiante",
        texto: params.mensaje,
        fecha: nowIso,
      },
      {
        id: `eco-${crypto.randomUUID().slice(0, 8)}`,
        rol: "ecos",
        texto: reply.texto,
        pistas_disponibles: reply.pistas_disponibles,
        fecha: new Date().toISOString(),
      },
    );
    demoState.messagesByChat[chatId] = history;

    return {
      chat_id: chatId,
      titulo,
      respuesta: {
        texto: reply.texto,
        pistas_disponibles: reply.pistas_disponibles,
      },
    };
  }

  const data = await postWebhook(
    {
      accion: "enviar_mensaje",
      codigo: params.codigo,
      materias: params.materias,
      chat_id: params.chat_id,
      session_id: params.session_id,
      modo: params.modo,
      mensaje: params.mensaje,
    },
    (raw) => sendMessageResponseSchema.parse(raw),
    params.signal,
  );

  const fallbackTitle = `${CHAT_MODE_META[params.modo].label} · ${formatRelativeDateEs(new Date().toISOString())}`;
  return {
    chat_id: data.chat_id,
    titulo: data.titulo?.trim() ? data.titulo.trim() : fallbackTitle,
    respuesta: data.respuesta,
  };
}

export async function pedirPista(params: {
  codigo: string;
  chat_id: string;
  session_id: string;
  tipo: HintType;
}): Promise<HintPayload> {
  if (isDemoModeEnabled()) {
    await delay(demoWaitMs());
    return buildDemoHint(params.tipo, params.chat_id);
  }

  return postWebhook(
    {
      accion: "pedir_pista",
      codigo: params.codigo,
      chat_id: params.chat_id,
      session_id: params.session_id,
      tipo: params.tipo,
    },
    (raw) => hintPayloadSchema.parse(raw),
  );
}

export async function terminarSesion(params: {
  codigo: string;
  chat_id: string | null;
  session_id: string;
  motivo: CloseReason;
}): Promise<SessionSummary> {
  if (isDemoModeEnabled()) {
    await delay(1000);
    return DEMO_SESSION_SUMMARY;
  }

  const data = await postWebhook(
    {
      accion: "terminar_sesion",
      codigo: params.codigo,
      chat_id: params.chat_id,
      session_id: params.session_id,
      motivo: params.motivo,
    },
    (raw) => endSessionResponseSchema.parse(raw),
  );
  return data.resumen;
}

export function terminarSesionBeacon(params: {
  codigo: string;
  chat_id: string | null;
  session_id: string;
}): void {
  if (isDemoModeEnabled() || typeof navigator === "undefined" || !navigator.sendBeacon) {
    return;
  }
  const url = getWebhookUrl();
  if (!url) return;

  const body = JSON.stringify({
    accion: "terminar_sesion",
    codigo: params.codigo,
    chat_id: params.chat_id,
    session_id: params.session_id,
    motivo: "cierre_pestana",
  });
  const blob = new Blob([body], { type: "text/plain;charset=UTF-8" });
  navigator.sendBeacon(url, blob);
}

export async function borrarChat(codigo: string, chat_id: string): Promise<{ ok: boolean }> {
  if (isDemoModeEnabled()) {
    await delay(500);
    demoState.list = demoState.list.filter((c) => c.chat_id !== chat_id);
    delete demoState.messagesByChat[chat_id];
    return { ok: true };
  }

  return postWebhook({ accion: "borrar_chat", codigo, chat_id }, (raw) =>
    okResponseSchema.parse(raw),
  );
}
