import { act, cleanup, fireEvent, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useInactivityTimer } from "@/hooks/useInactivityTimer";

describe("Student inactivity", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  it("warns at twenty-eight minutes and closes at thirty, not thirty after the warning", () => {
    const close = vi.fn();
    const { result } = renderHook(() => useInactivityTimer({ enabled: true, onTimeout: close }));
    act(() => vi.advanceTimersByTime(28 * 60_000 - 1));
    expect(result.current.showWarning).toBe(false);
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.showWarning).toBe(true);
    expect(close).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(2 * 60_000));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("Sigo aquí restarts the full thirty minutes", () => {
    const close = vi.fn();
    const { result } = renderHook(() => useInactivityTimer({ enabled: true, onTimeout: close }));
    act(() => vi.advanceTimersByTime(28 * 60_000));
    act(() => result.current.confirmStillHere());
    expect(result.current.showWarning).toBe(false);
    act(() => vi.advanceTimersByTime(30 * 60_000 - 1));
    expect(close).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(1));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("typing inside the chat restarts inactivity, but outside clicks do not", () => {
    const main = document.createElement("main");
    main.id = "ecos-main-chat";
    const input = document.createElement("textarea");
    main.append(input);
    document.body.append(main);
    const close = vi.fn();
    renderHook(() => useInactivityTimer({ enabled: true, onTimeout: close }));
    act(() => vi.advanceTimersByTime(27 * 60_000));
    fireEvent.input(input);
    act(() => vi.advanceTimersByTime(27 * 60_000));
    fireEvent.pointerDown(document.body);
    act(() => vi.advanceTimersByTime(3 * 60_000));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("removes deadlines when the chat unmounts", () => {
    const close = vi.fn();
    const { unmount } = renderHook(() => useInactivityTimer({ enabled: true, onTimeout: close }));
    unmount();
    act(() => vi.advanceTimersByTime(30 * 60_000));
    expect(close).not.toHaveBeenCalled();
  });
});
