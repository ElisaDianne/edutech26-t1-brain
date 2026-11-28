import { useCallback, useEffect, useState } from "react";
import type { ReadingSettings, TextSizeOption } from "@/lib/types";

const STORAGE_KEY = "ecos_ajustes_lectura_v1";

function getDefaultSettings(): ReadingSettings {
  const systemReduceMotion =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return {
    theme: "sistema",
    textSize: "normal",
    easyFont: false,
    wideLineSpacing: false,
    highContrast: false,
    reduceMotion: Boolean(systemReduceMotion),
  };
}

function readStoredSettings(): ReadingSettings {
  const fallback = getDefaultSettings();
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ReadingSettings>;
    const validSizes: TextSizeOption[] = ["normal", "grande", "muy_grande"];
    return {
      theme:
        parsed.theme === "claro" || parsed.theme === "oscuro" || parsed.theme === "sistema"
          ? parsed.theme
          : fallback.theme,
      textSize: validSizes.includes(parsed.textSize as TextSizeOption)
        ? (parsed.textSize as TextSizeOption)
        : fallback.textSize,
      easyFont: typeof parsed.easyFont === "boolean" ? parsed.easyFont : fallback.easyFont,
      wideLineSpacing:
        typeof parsed.wideLineSpacing === "boolean"
          ? parsed.wideLineSpacing
          : fallback.wideLineSpacing,
      highContrast:
        typeof parsed.highContrast === "boolean" ? parsed.highContrast : fallback.highContrast,
      reduceMotion:
        typeof parsed.reduceMotion === "boolean" ? parsed.reduceMotion : fallback.reduceMotion,
    };
  } catch {
    return fallback;
  }
}

let easyFontLoaded = false;

async function ensureEasyFontLoaded(): Promise<void> {
  if (easyFontLoaded) return;
  easyFontLoaded = true;
  try {
    await import("@fontsource/atkinson-hyperlegible/400.css");
    await import("@fontsource/atkinson-hyperlegible/700.css");
  } catch {
    easyFontLoaded = false;
  }
}

function applySettingsToDocument(settings: ReadingSettings): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;

  const sizeMap: Record<TextSizeOption, { base: string; bubble: string }> = {
    normal: { base: "16px", bubble: "18px" },
    grande: { base: "18px", bubble: "20px" },
    muy_grande: { base: "20px", bubble: "22px" },
  };
  const chosen = sizeMap[settings.textSize];
  root.style.setProperty("--ecos-font-size", chosen.base);
  root.style.setProperty("--ecos-bubble-size", chosen.bubble);

  root.classList.toggle(
    "dark",
    settings.theme === "oscuro" ||
      (settings.theme === "sistema" && window.matchMedia("(prefers-color-scheme: dark)").matches),
  );
  root.classList.toggle("reading-font-easy", settings.easyFont);
  root.classList.toggle("reading-spacing-wide", settings.wideLineSpacing);
  root.classList.toggle("high-contrast", settings.highContrast);
  root.classList.toggle("reduce-motion", settings.reduceMotion);

  if (settings.easyFont) {
    void ensureEasyFontLoaded();
  }
}

export function useReadingSettings() {
  const [settings, setSettings] = useState<ReadingSettings>(getDefaultSettings);

  useEffect(() => {
    const loaded = readStoredSettings();
    setSettings(loaded);
    applySettingsToDocument(loaded);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => applySettingsToDocument(settings);
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<ReadingSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      applySettingsToDocument(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignora errores de almacenamiento privado
      }
      return next;
    });
  }, []);

  const resetSettings = useCallback(() => {
    const defaults = getDefaultSettings();
    setSettings(defaults);
    applySettingsToDocument(defaults);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignora errores de almacenamiento privado
    }
  }, []);

  return { settings, updateSettings, resetSettings };
}
