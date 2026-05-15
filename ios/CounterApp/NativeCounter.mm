/**
 * NativeCounter.mm
 *
 * Implements the NativeCounterModule TurboModule.  All business logic lives in
 * C++ atomics so calls from any thread are safe.  JS only handles UI; every
 * mutation fires an `onCounterChange` event so React state stays in sync.
 *
 * Counter rules (mirrors the JS hook):
 *   - Every 5th increment adds +5 instead of +1.
 *   - Decrement floors at 0.
 *   - Reset is instant on the native side (gradual reset is a JS-only effect).
 */

#import "NativeCounter.h"
#import <CounterAppSpecs/CounterAppSpecs.h>
#import <atomic>

@interface NativeCounter () <NativeCounterModuleSpec>
@end

@implementation NativeCounter {
  std::atomic<int> _value;
  std::atomic<int> _incrementCount;
}

// ── TurboModule registration ─────────────────────────────────────────────────

RCT_EXPORT_MODULE(NativeCounterModule)

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params {
  return std::make_shared<facebook::react::NativeCounterModuleSpecJSI>(params);
}

// ── RCTEventEmitter ──────────────────────────────────────────────────────────

- (NSArray<NSString *> *)supportedEvents {
  return @[@"onCounterChange"];
}

+ (BOOL)requiresMainQueueSetup {
  return NO;
}

// Silence the "no listeners attached" dev warning that fires when the module
// is loaded but the JS hook hasn't subscribed yet.
- (void)startObserving {}
- (void)stopObserving {}

// ── NativeCounterModuleSpec methods ──────────────────────────────────────────
// Return types must be NSNumber * to match the codegen-generated protocol.

- (NSNumber *)increment {
  int count = ++_incrementCount;
  int delta = (count % 5 == 0) ? 5 : 1;
  int newValue = (_value += delta);
  [self emitChange:newValue];
  return @(newValue);
}

- (NSNumber *)decrement {
  // Atomically clamp to 0
  int expected = _value.load();
  int desired;
  do {
    desired = (expected > 0) ? expected - 1 : 0;
  } while (!_value.compare_exchange_weak(expected, desired));

  [self emitChange:desired];
  return @(desired);
}

- (NSNumber *)getValue {
  return @(_value.load());
}

- (void)reset {
  _value = 0;
  _incrementCount = 0;
  [self emitChange:0];
}

// ── private ──────────────────────────────────────────────────────────────────

- (void)emitChange:(int)newValue {
  [self sendEventWithName:@"onCounterChange"
                    body:@{@"value": @(newValue)}];
}

@end
