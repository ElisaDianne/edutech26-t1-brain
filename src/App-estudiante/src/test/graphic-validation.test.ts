import { describe, expect, it } from "vitest";
import { DEMO_GRAPHICS } from "@/lib/demoData";
import { hasValidGraphicData } from "@/lib/graphicValidation";

describe("Visual hint safety", () => {
  for (const [name, content] of Object.entries(DEMO_GRAPHICS)) {
    it(`accepts the ${name} example`, () => expect(hasValidGraphicData(content)).toBe(true));
    it(`falls back to description for malformed ${name} data`, () => {
      expect(hasValidGraphicData({ ...content, datos: { puntos: null, fracciones: "invalid" } })).toBe(false);
    });
  }
  it("falls back to description for an unknown graphic", () => {
    expect(hasValidGraphicData({ grafico: "desconocido", titulo: "", descripcion: "Texto alternativo", datos: {} })).toBe(false);
  });
  it("rejects a number line with zero step instead of an invalid graph", () => {
    expect(hasValidGraphicData({ grafico: "recta_numerica", titulo: "", descripcion: "Recta", datos: { min: -6, max: 6, paso: 0 } })).toBe(false);
  });
});