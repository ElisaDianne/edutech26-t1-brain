import { afterEach, describe, expect, it, vi } from "vitest";
import { isDemoModeEnabled, validarEstudiante } from "@/lib/ecosApi";

describe("Access and demo mode rules", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    window.history.replaceState(null, "", "/");
  });

  it("enables demo mode automatically when VITE_N8N_URL is empty", () => {
    vi.stubEnv("VITE_N8N_URL", "");
    vi.stubEnv("VITE_MODO_DEMO", "");
    expect(isDemoModeEnabled()).toBe(true);
  });

  it("disables demo mode when VITE_N8N_URL is configured and demo flags are off", () => {
    vi.stubEnv("VITE_N8N_URL", "https://example.com/webhook/ecos");
    vi.stubEnv("VITE_MODO_DEMO", "false");
    expect(isDemoModeEnabled()).toBe(false);
  });

  it("validates EST-001 for matematica-8vo and rejects unknown materias in demo mode", async () => {
    vi.stubEnv("VITE_N8N_URL", "");
    const valid = await validarEstudiante("EST-001", "matematica-8vo");
    expect(valid.valido).toBe(true);
    expect(valid.materia?.id).toBe("matematica-8vo");

    const invalid = await validarEstudiante("EST-001", "fisica-9no");
    expect(invalid.valido).toBe(false);
    expect(invalid.materiaInvalida).toBe(true);
  });
});