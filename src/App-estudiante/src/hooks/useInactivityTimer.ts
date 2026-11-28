import { useCallback, useEffect, useRef, useState } from "react";

export const INACTIVITY_WARN_MS = 13 * 60 * 1000; // 13 minutos
export const INACTIVITY_CLOSE_MS = 15 * 60 * 1000; // 15 minutos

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
    setShowWarning(false);
    if (!enabled) return;

    warnTimerRef.current = setTimeout(() => {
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

    let lastBump = Date.now();
    const handleActivity = () => {
      // No reinicia silenciosamente si ya está abierto el diálogo de advertencia
      if (showWarning) return;
      const now = Date.now();
      if (now - lastBump > 2000) {
        lastBump = now;
        resetActivity();
      }
    };

    const opts: AddEventListenerOptions = { passive: true };
    window.addEventListener("pointerdown", handleActivity, opts);
    window.addEventListener("keydown", handleActivity, opts);
    window.addEventListener("touchstart", handleActivity, opts);

    return () => {
      clearTimers();
      window.removeEventListener("pointerdown", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
    };
  }, [enabled, clearTimers, resetActivity, showWarning]);

  return {
    showWarning,
    confirmStillHere: resetActivity,
  };
}