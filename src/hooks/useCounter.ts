import {useState, useRef, useCallback, useEffect} from 'react';

// ─── tuneable constants ───────────────────────────────────────────────────────
const HISTORY_MAX = 10;
const FIFTH_BONUS = 5;          // extra added on every 5th increment
const INACTIVITY_DELAY = 3000;  // ms before auto-decrement kicks in
const AUTO_DEC_INTERVAL = 800;  // ms between each auto-decrement tick
const RESET_STEP_MS = 80;       // ms between each gradual-reset step

// ─── public types ─────────────────────────────────────────────────────────────
export interface CounterState {
  value: number;
  history: number[];
  isResetting: boolean;
  isAutoDecrementing: boolean;
}

export interface CounterActions {
  increment: () => void;
  decrement: () => void;
  reset: () => void;
}

// ─── hook ─────────────────────────────────────────────────────────────────────
export function useCounter(): CounterState & CounterActions {
  const [value, setValue] = useState(0);
  const [history, setHistory] = useState<number[]>([0]);
  const [isResetting, setIsResetting] = useState(false);
  const [isAutoDecrementing, setIsAutoDecrementing] = useState(false);

  // Refs so callbacks always read current state without triggering re-renders
  const incrementCountRef = useRef(0);
  const isResettingRef = useRef(false);

  const inactivityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const autoDecIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resetIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // ── helpers ──────────────────────────────────────────────────────────────

  const pushHistory = useCallback((v: number) => {
    setHistory(prev => [v, ...prev].slice(0, HISTORY_MAX));
  }, []);

  const stopAutoDecrement = useCallback(() => {
    if (autoDecIntervalRef.current) {
      clearInterval(autoDecIntervalRef.current);
      autoDecIntervalRef.current = null;
    }
    setIsAutoDecrementing(false);
  }, []);

  const stopReset = useCallback(() => {
    if (resetIntervalRef.current) {
      clearInterval(resetIntervalRef.current);
      resetIntervalRef.current = null;
    }
    isResettingRef.current = false;
    setIsResetting(false);
  }, []);

  // Restart the 3-second inactivity window; call after every user interaction
  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    stopAutoDecrement();

    if (isResettingRef.current) return; // don't start while gradual reset runs

    inactivityTimerRef.current = setTimeout(() => {
      if (isResettingRef.current) return;
      setIsAutoDecrementing(true);

      autoDecIntervalRef.current = setInterval(() => {
        setValue(prev => {
          if (prev <= 0) {
            stopAutoDecrement();
            return 0;
          }
          const next = prev - 1;
          pushHistory(next);
          return next;
        });
      }, AUTO_DEC_INTERVAL);
    }, INACTIVITY_DELAY);
  }, [stopAutoDecrement, pushHistory]);

  // ── public actions ────────────────────────────────────────────────────────

  // Behavior 1: every 5th call adds FIFTH_BONUS instead of 1
  const increment = useCallback(() => {
    if (isResettingRef.current) stopReset();
    resetInactivityTimer();

    incrementCountRef.current += 1;
    const delta =
      incrementCountRef.current % 5 === 0 ? FIFTH_BONUS : 1;

    setValue(prev => {
      const next = prev + delta;
      pushHistory(next);
      return next;
    });
  }, [stopReset, resetInactivityTimer, pushHistory]);

  // Behavior 2: floor at 0 — never goes negative
  const decrement = useCallback(() => {
    if (isResettingRef.current) stopReset();
    resetInactivityTimer();

    setValue(prev => {
      if (prev <= 0) return 0;
      const next = prev - 1;
      pushHistory(next);
      return next;
    });
  }, [stopReset, resetInactivityTimer, pushHistory]);

  // Behavior 4: gradual reset — steps down by 1 every RESET_STEP_MS
  const reset = useCallback(() => {
    stopReset();
    stopAutoDecrement();
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);

    incrementCountRef.current = 0;
    isResettingRef.current = true;
    setIsResetting(true);

    resetIntervalRef.current = setInterval(() => {
      setValue(prev => {
        if (prev <= 0) {
          stopReset();
          return 0;
        }
        const next = prev - 1;
        pushHistory(next);
        return next;
      });
    }, RESET_STEP_MS);
  }, [stopReset, stopAutoDecrement, pushHistory]);

  // ── cleanup on unmount ────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      if (autoDecIntervalRef.current) clearInterval(autoDecIntervalRef.current);
      if (resetIntervalRef.current) clearInterval(resetIntervalRef.current);
    };
  }, []);

  return {
    value,
    history,
    isResetting,
    isAutoDecrementing,
    increment,
    decrement,
    reset,
  };
}
