/**
 * Thin JS facade over the NativeCounterModule TurboModule.
 *
 * Falls back gracefully to null when the native module is not registered
 * (e.g. in Jest or on a platform where it hasn't been compiled), so the
 * JS-only useCounter hook remains usable without native code.
 */
import {NativeEventEmitter} from 'react-native';
import NativeCounterModuleSpec from '../specs/NativeCounterModule';

export const NativeCounterModule = NativeCounterModuleSpec ?? null;

// Event emitter — only create when the module is available
export const nativeCounterEmitter =
  NativeCounterModule
    ? new NativeEventEmitter(NativeCounterModule as any)
    : null;

/** Name of the event the native module emits on every state change */
export const COUNTER_CHANGE_EVENT = 'onCounterChange';

export interface CounterChangePayload {
  value: number;
}
