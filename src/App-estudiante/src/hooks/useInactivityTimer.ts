import { useCallback, useEffect, useRef, useState } from "react";

export const INACTIVITY_WARN_MS = 28 * 60 * 1000; // 28 minutos
export const INACTIVITY_CLOSE_MS = 30 * 60 * 1000; // 30 minutos

interface UseInactivityTimerOptions {
  enabled: boolean;
  onTimeout: () => void;
  warnMs?: number;
  closeMs?: number;
}

export function useInactivityTimer({
  enabled,
  onTimeout,
  warnMs = INACTIVITY_WARN_MS,
  closeMs = INACTIVITY_CLOSE_MS,
}: UseInactivityTimerOptions) {
  const [showWarning, setShowWarning] = useState(false);
  const warningRef = useRef(false);
  const warnTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onTimeoutRef = useRef(onTimeout);
  onTimeoutRef.current = onTimeout;

  const clearTimers = useCallback(() => {
    if (warnTimerRef.current) {
      clearTimeout(warnTimerRef.current);
      warnTimerRef.current = null;
    }
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const resetActivity = useCallback(() => {
    clearTimers();
    warningRef.current = false;
    setShowWarning(false);
    if (!enabled) return;

    warnTimerRef.current = setTimeout(() => {
      warningRef.current = true;
      setShowWarning(true);
    }, warnMs);

    closeTimerRef.current = setTimeout(() => {
      setShowWarning(false);
      onTimeoutRef.current();
    }, closeMs);
  }, [clearTimers, enabled, warnMs, closeMs]);

  useEffect(() => {
    if (!enabled) {
      clearTimers();
      setShowWarning(false);
      return;
    }

    resetActivity();

    const handleActivity = (event: Event) => {
      // No reinicia silenciosamente si ya está abierto el diálogo de advertencia
      if (warningRef.current) return;
      if (!(event.target instanceof Element) || !event.target.closest("#ecos-main-chat")) return;
      resetActivity();
    };

    const opts: AddEventListenerOptions = { passive: true };
    window.addEventListener("pointerdown", handleActivity, opts);
    window.addEventListener("keydown", handleActivity, opts);
    window.addEventListener("touchstart", handleActivity, opts);
    window.addEventListener("input", handleActivity, opts);

    return () => {
      clearTimers();
      window.removeEventListener("pointerdown", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
      window.removeEventListener("input", handleActivity);
    };
  }, [enabled, clearTimers, resetActivity]);

  return {
    showWarning,
    confirmStillHere: resetActivity,
  };
}