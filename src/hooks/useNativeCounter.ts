/**
 * useNativeCounter — same interface as useCounter but driven by the C++
 * TurboModule.  If the module isn't available it returns null so the caller
 * can fall back to the pure-JS hook.
 */
import {useCallback, useEffect, useRef, useState} from 'react';
import {
  COUNTER_CHANGE_EVENT,
  CounterChangePayload,
  NativeCounterModule,
  nativeCounterEmitter,
} from '../native/NativeCounter';
import type {CounterActions, CounterState} from './useCounter';

const HISTORY_MAX = 10;

export function useNativeCounter(): (CounterState & CounterActions) | null {
  // If the native module wasn't registered, signal unavailability
  if (!NativeCounterModule || !nativeCounterEmitter) return null;

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [value, setValue] = useState<number>(() => NativeCounterModule!.getValue());
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [history, setHistory] = useState<number[]>([value]);

  const pushHistory = (v: number) =>
    setHistory(prev => [v, ...prev].slice(0, HISTORY_MAX));

  // Subscribe to native state changes
  // eslint-disable-next-line react-hooks/rules-of-hooks
  useEffect(() => {
    const sub = nativeCounterEmitter!.addListener(
      COUNTER_CHANGE_EVENT,
      (payload: CounterChangePayload) => {
        setValue(payload.value);
        pushHistory(payload.value);
      },
    );
    return () => sub.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const increment = useCallback(() => {
    NativeCounterModule!.increment();
  }, []);

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const decrement = useCallback(() => {
    NativeCounterModule!.decrement();
  }, []);

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const reset = useCallback(() => {
    NativeCounterModule!.reset();
  }, []);

  return {
    value,
    history,
    isResetting: false,      // native side resets instantly
    isAutoDecrementing: false,
    increment,
    decrement,
    reset,
  };
}
