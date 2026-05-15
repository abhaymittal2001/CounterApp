import React, { memo, useCallback, useRef } from 'react';
import {
  GestureResponderEvent,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

interface Props {
  onIncrement: () => void;
  onDecrement: () => void;
  onReset: () => void;
  disabled?: boolean;
}

// Long-press fires onAction repeatedly every LONG_PRESS_REPEAT_MS
const LONG_PRESS_REPEAT_MS = 150;

function CounterButtons({
  onIncrement,
  onDecrement,
  onReset,
  disabled,
}: Props) {
  const longPressTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  const startLongPress = useCallback(
    (action: () => void) => {
      if (disabled) return;
      longPressTimer.current = setInterval(action, LONG_PRESS_REPEAT_MS);
    },
    [disabled],
  );

  const stopLongPress = useCallback(() => {
    if (longPressTimer.current) {
      clearInterval(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const handlePress = useCallback(
    (action: () => void) => (_e: GestureResponderEvent) => {
      if (!disabled) action();
    },
    [disabled],
  );

  return (
    <View style={styles.row}>
      {/* Decrement — long-press supported */}
      <Pressable
        style={({ pressed }) => [
          styles.btn,
          styles.decBtn,
          pressed && styles.pressed,
          disabled && styles.disabledBtn,
        ]}
        onPress={handlePress(onDecrement)}
        onLongPress={() => startLongPress(onDecrement)}
        onPressOut={stopLongPress}
        delayLongPress={300}
        accessibilityLabel="Decrement"
        accessibilityRole="button"
      >
        <Text style={[styles.btnText, styles.decText]}>−</Text>
      </Pressable>

      {/* Reset */}
      <Pressable
        style={({ pressed }) => [
          styles.btn,
          styles.resetBtn,
          pressed && styles.pressed,
        ]}
        onPress={handlePress(onReset)}
        accessibilityLabel="Reset"
        accessibilityRole="button"
      >
        <Text style={[styles.btnText, styles.resetText]}>Reset</Text>
      </Pressable>

      {/* Increment — long-press supported */}
      <Pressable
        style={({ pressed }) => [
          styles.btn,
          styles.incBtn,
          pressed && styles.pressed,
        ]}
        onPress={handlePress(onIncrement)}
        onLongPress={() => startLongPress(onIncrement)}
        onPressOut={stopLongPress}
        delayLongPress={300}
        accessibilityLabel="Increment"
        accessibilityRole="button"
      >
        <Text style={[styles.btnText, styles.incText]}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 16,
    alignItems: 'center',
  },
  btn: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  incBtn: {
    backgroundColor: '#2a9d8f',
  },
  decBtn: {
    backgroundColor: '#e9c46a',
  },
  resetBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#f4f4f4',
    borderWidth: 1.5,
    borderColor: '#ddd',
  },
  pressed: {
    opacity: 0.7,
    transform: [{ scale: 0.96 }],
  },
  disabledBtn: {
    opacity: 0.45,
  },
  btnText: {
    fontSize: 28,
    fontWeight: '700',
  },
  incText: {
    color: '#fff',
  },
  decText: {
    color: '#1a1a2e',
  },
  resetText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
  },
});

export default memo(CounterButtons);
