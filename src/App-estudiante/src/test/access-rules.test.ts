import { afterEach, describe, expect, it, vi } from "vitest";
import { isDemoModeEnabled, validarEstudiante, resetDemoState, enviarMensaje } from "@/lib/ecosApi";

describe("School account and demo rules", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
    resetDemoState();
    window.history.replaceState(null, "", "/");
  });
  it("enables demo automatically without a webhook", () => {
    vi.stubEnv("VITE_N8N_URL", "");
    vi.stubEnv("VITE_MODO_DEMO", "");
    expect(isDemoModeEnabled()).toBe(true);
  });
  it("enables demo through demo=1", () => {
    vi.stubEnv("VITE_N8N_URL", "https://example.com/webhook");
    window.history.replaceState(null, "", "/?demo=1");
    expect(isDemoModeEnabled()).toBe(true);
  });
  it("does not enable demo with a real webhook and no demo flag", () => {
    vi.stubEnv("VITE_N8N_URL", "https://example.com/webhook");
    vi.stubEnv("VITE_MODO_DEMO", "false");
    expect(isDemoModeEnabled()).toBe(false);
  });
  it("ignores an unknown materia URL and validates EST-001 with six school subjects", async () => {
    vi.stubEnv("VITE_N8N_URL", "");
    window.history.replaceState(null, "", "/?materia=no-existe");
    const result = await validarEstudiante("EST-001");
    expect(result.valido).toBe(true);
    expect(result.estudiante).toMatchObject({
      codigo: "EST-001",
      nombre: "Diego Guerrero Delgado",
      curso: "8vo grado",
      colegio: "Colegio Gotitas del Saber",
    });
    expect(result.materias?.map((item) => item.nombre)).toEqual([
      "Inglés",
      "Lengua",
      "Matemática",
      "Ciencias Naturales",
      "Estudios Sociales",
      "Cultura y Arte",
    ]);
  });
  it("sends general mode and multiple subject ids, never file data or a URL subject", async () => {
    vi.stubEnv("VITE_N8N_URL", "https://example.com/webhook");
    vi.stubEnv("VITE_MODO_DEMO", "false");
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(
          JSON.stringify({
            chat_id: "c1",
            titulo: "Frecuencias",
            respuesta: { texto: "¿Qué datos tienes?", pistas_disponibles: true },
          }),
          { status: 200 },
        ),
      );
    await enviarMensaje({
      codigo: "EST-001",
      chat_id: null,
      session_id: "s1",
      materias: ["matematica-8vo", "estudios-sociales-8vo"],
      modo: "general",
      mensaje: "Mis frecuencias",
    });
    const options = fetchMock.mock.calls[0]?.[1];
    expect(JSON.parse(String(options?.body))).toEqual({
      accion: "enviar_mensaje",
      codigo: "EST-001",
      chat_id: null,
      session_id: "s1",
      materias: ["matematica-8vo", "estudios-sociales-8vo"],
      modo: "general",
      mensaje: "Mis frecuencias",
    });
  });
});
