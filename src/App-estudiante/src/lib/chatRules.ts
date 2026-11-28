import type { ChatMode, ChatSummary } from "./types";

export const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
export function isPreviewFileAllowed(file: Pick<File, "type" | "size">): boolean {
  return (
    file.size <= MAX_ATTACHMENT_BYTES &&
    (file.type.startsWith("image/") || file.type === "application/pdf")
  );
}
export function toggleDraftMode(current: ChatMode, chosen: ChatMode, locked = false): ChatMode {
  if (locked) return current;
  return current === chosen ? "general" : chosen;
}
export function filterChatsBySubject(chats: ChatSummary[], subjectId: string): ChatSummary[] {
  return subjectId === "todas" ? chats : chats.filter((chat) => chat.materias.includes(subjectId));
}
export function formatChatDate(iso: string): string {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) return "";
  return new Intl.DateTimeFormat("es-EC", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Guayaquil",
  }).format(date);
}
