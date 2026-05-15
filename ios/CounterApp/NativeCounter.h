#pragma once

#import <React/RCTEventEmitter.h>

/**
 * NativeCounter — iOS TurboModule that owns the counter state in C++.
 *
 * It extends RCTEventEmitter so it can push `onCounterChange` events to JS
 * whenever the state changes.  The generated protocol (NativeCounterModuleSpec)
 * is imported in the .mm translation unit after codegen has run.
 */
NS_ASSUME_NONNULL_BEGIN

@interface NativeCounter : RCTEventEmitter

@end

NS_ASSUME_NONNULL_END
