# CounterApp

A React Native (TypeScript) counter demonstrating non-trivial state management, custom hooks, and an advanced C++ TurboModule (JSI).

---

## Running the app

```bash
# Install JS dependencies (already done by the RN CLI)
npm install

# iOS — install CocoaPods (runs codegen automatically)
cd ios
bundle install          # first time only
bundle exec pod install
cd ..

npx react-native run-ios
```

---

## Logic structure

### JavaScript implementation (`src/hooks/useCounter.ts`)

All counter logic lives in the `useCounter` custom hook. The screen (`CounterScreen`) consumes the hook and passes callbacks down to pure, memoised UI components. This keeps the UI components stateless and side-effect-free.

**Non-trivial behaviours**

| # | Behaviour | Implementation |
|---|-----------|----------------|
| 1 | Every 5th `increment()` adds **+5** instead of +1. | Tracked with a `useRef` counter so the check never causes re-renders. |
| 2 | `decrement()` is **floored at 0** — never goes negative. | Guard inside the `setValue` functional updater. |
| 3 | After **3 seconds of inactivity** the counter auto-decrements every 800 ms. | `setTimeout` → `setInterval` pair, cleared on every user interaction. |
| 4 | `reset()` **gradually steps to 0** at 80 ms per step instead of jumping. | A `setInterval` that calls `setValue(prev => prev - 1)` until 0. |

**Optional improvements**

- **History strip** — the last 10 values are displayed as a horizontal chip list below the buttons (`HistoryList.tsx`). Stored as plain React state.
- **Long-press for rapid fire** — holding `+` or `−` repeats the action every 150 ms via a `setInterval` started in `onLongPress` and cleared in `onPressOut` (`CounterButtons.tsx`).

### Where state lives and why

State (`value`, `history`, status booleans) lives inside the `useCounter` hook using `useState`. Timers and counters that don't need to trigger re-renders use `useRef`. This split avoids extra renders while keeping React fully in control of what is displayed.

Mutable refs (`isResettingRef`, `incrementCountRef`) act as synchronous side-channels so that `setInterval` callbacks can read current state without closing over stale values — a common React pitfall when timers and state updates interact.

### Edge cases handled

- **Rapid clicking during reset** — tapping `+` or `−` calls `stopReset()` first, cancelling the gradual-reset interval before applying the delta.
- **Decrement while auto-decrementing** — user interaction clears the auto-decrement interval immediately.
- **Reset while auto-decrementing** — `reset()` calls `stopAutoDecrement()` before starting its own interval.
- **Value already 0** — `decrement()` and the auto-decrement callback both guard with `prev <= 0`.

---

## TurboModule implementation (Advanced)

### Architecture

```
JS Thread (React)          JSI (synchronous)          C++ / Objective-C++
─────────────────          ─────────────────          ────────────────────
useNativeCounter hook  ──► NativeCounterModule  ──►  NativeCounter.mm
                           TurboModuleRegistry         std::atomic<int> _value
                                                       std::atomic<int> _incrementCount
         ▲                                                      │
         │                                                      │ sendEventWithName
         └──────────── NativeEventEmitter ◄────────────────────┘
                       "onCounterChange"
```

### Files

| File | Purpose |
|------|---------|
| `src/specs/NativeCounterModule.ts` | Codegen spec — defines the JS-visible API; drives header generation for iOS (and Android). |
| `src/native/NativeCounter.ts` | Thin JS facade that retrieves the module via `TurboModuleRegistry` and wraps the `NativeEventEmitter`. |
| `src/hooks/useNativeCounter.ts` | Drop-in replacement for `useCounter` that delegates all mutations to native. Falls back to `null` if the module is unavailable. |
| `ios/CounterApp/NativeCounter.h` | Objective-C header. |
| `ios/CounterApp/NativeCounter.mm` | Objective-C++ implementation: holds two `std::atomic<int>` values, implements all four methods, fires events. |

### How data flows

1. **JS → Native** (synchronous via JSI):  
   `useNativeCounter` calls `NativeCounterModule.increment()` etc. JSI resolves the call directly into the Objective-C++ method — no bridge serialisation, no async round-trip.

2. **Native → JS** (async event):  
   After each mutation the native method calls `[self sendEventWithName:@"onCounterChange" body:…]`. This enqueues an event on the JS queue. `useNativeCounter` subscribes via `NativeEventEmitter.addListener` and calls `setValue` on receipt.

### Key differences vs. the JS implementation

| Concern | JS hook | TurboModule |
|---------|---------|-------------|
| State storage | `useState` (JS heap) | `std::atomic<int>` (C++ heap) |
| Thread safety | Single-threaded JS event loop | Lock-free atomics; safe from any thread |
| Gradual reset | `setInterval` in JS | Not implemented natively (JS hook preferred for animation) |
| Auto-decrement | JS timers | Not implemented natively |
| 5th-increment bonus | `incrementCountRef` | `std::atomic<int> _incrementCount` |
| Floor at 0 | Functional updater guard | `compare_exchange_weak` CAS loop |
| JS call overhead | None (in-process) | Synchronous JSI call (sub-µs) |
| UI update path | Direct `setState` | Async event → `setState` |

The TurboModule shines when mutations originate outside JS (hardware events, background threads). For a purely UI-driven counter, the pure-JS hook is simpler and equally correct; the native module here illustrates the full JSI + EventEmitter pattern.

---

## Tradeoffs

- **Gradual reset in native** would require an `NSTimer`; keeping it in JS avoids the complexity and produces the same visual result.
- **Auto-decrement in native** would mean native drives JS re-renders via events — feasible but adds event latency vs. a JS `setInterval`.
- **`std::atomic` vs. locks** — atomics are sufficient for a single integer. Multiple correlated fields would need a mutex.
- **`useRef` for timer counters** — mutable refs keep interval callbacks lean. Using `useState` here would either go stale inside the closure or force the interval to be recreated on every render.
