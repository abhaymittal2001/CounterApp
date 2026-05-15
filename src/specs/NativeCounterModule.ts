/**
 * Codegen spec for the NativeCounterModule TurboModule.
 *
 * Codegen reads this file and generates:
 *   - iOS:     CounterAppSpecs/NativeCounterModuleSpec.h (.mm stub)
 *   - Android: NativeCounterModuleSpec.java / .kt
 *
 * The native side must conform to the generated protocol/interface and
 * implement every method declared here.
 */
import type {TurboModule} from 'react-native';
import {TurboModuleRegistry} from 'react-native';

export interface Spec extends TurboModule {
  // Returns the new counter value after the operation
  increment(): number;
  decrement(): number;
  getValue(): number;
  reset(): void;

  // Required by RCTEventEmitter so the module can fire JS events
  addListener(eventName: string): void;
  removeListeners(count: number): void;
}

export default TurboModuleRegistry.get<Spec>('NativeCounterModule');
