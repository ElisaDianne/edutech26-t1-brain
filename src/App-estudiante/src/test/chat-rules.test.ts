import { describe, expect, it } from "vitest";
import {
  isPreviewFileAllowed,
  MAX_ATTACHMENT_BYTES,
  filterChatsBySubject,
  toggleDraftMode,
} from "@/lib/chatRules";
import { createInitialDemoChats, DEMO_SESSION_SUMMARY, buildDemoHint } from "@/lib/demoData";

describe("Conversation rules", () => {
  it("allows images and PDFs up to exactly 10 MB", () => {
    expect(MAX_ATTACHMENT_BYTES).toBe(10 * 1024 * 1024);
    expect(isPreviewFileAllowed({ type: "application/pdf", size: 10 * 1024 * 1024 })).toBe(true);
    expect(isPreviewFileAllowed({ type: "image/png", size: 10 * 1024 * 1024 })).toBe(true);
    expect(isPreviewFileAllowed({ type: "image/png", size: 10 * 1024 * 1024 + 1 })).toBe(false);
  });
  it("rejects files other than images or PDFs", () => {
    expect(isPreviewFileAllowed({ type: "text/plain", size: 1 })).toBe(false);
  });
  it("selects a single optional mode and deselects to general", () => {
    expect(toggleDraftMode("general", "estudio")).toBe("estudio");
    expect(toggleDraftMode("estudio", "repaso")).toBe("repaso");
    expect(toggleDraftMode("repaso", "repaso")).toBe("general");
  });
  it("locks the mode after the first message", () => {
    expect(toggleDraftMode("estudio", "repaso", true)).toBe("estudio");
    expect(toggleDraftMode("general", "actividad", true)).toBe("general");
  });
  it("includes a multi-subject chat in each matching filter", () => {
    const { list } = createInitialDemoChats();
    expect(filterChatsBySubject(list, "todas")).toHaveLength(4);
    expect(filterChatsBySubject(list, "matematica-8vo")).toHaveLength(4);
    expect(filterChatsBySubject(list, "estudios-sociales-8vo").map((chat) => chat.chat_id)).toEqual(
      ["demo-frecuencias"],
    );
    expect(filterChatsBySubject(list, "ingles-8vo")).toHaveLength(0);
  });
  it("provides Unit 2 hints with balance, number line and frequencies", () => {
    const hints = ["demo-ecuaciones", "demo-potencias", "demo-frecuencias"].map((id) =>
      buildDemoHint("grafico", id),
    );
    expect(hints.map((hint) => (hint.tipo === "grafico" ? hint.contenido.grafico : null))).toEqual([
      "balanza",
      "recta_numerica",
      "grafico_estadistico",
    ]);
  });
  it("summarizes negative-base powers and odd exponent signs", () => {
    expect(DEMO_SESSION_SUMMARY).toEqual({
      trabajaste: ["Potencias de números enteros con base negativa"],
      reforzar: ["El signo cuando el exponente es impar"],
    });
  });
});
