import React from 'react';
import { StyleSheet, View } from 'react-native';

import CounterButtons from '../components/CounterButtons';
import CounterDisplay from '../components/CounterDisplay';
import HistoryList from '../components/HistoryList';
import { useCounter } from '../hooks/useCounter';

export default function CounterScreen() {
  const {
    value,
    history,
    isResetting,
    isAutoDecrementing,
    increment,
    decrement,
    reset,
  } = useCounter();

  return (
    <View style={styles.container}>
      {/* Counter + buttons always stay vertically centred */}
      <View style={styles.center}>
        <CounterDisplay
          value={value}
          isResetting={isResetting}
          isAutoDecrementing={isAutoDecrementing}
        />
        <CounterButtons
          onIncrement={increment}
          onDecrement={decrement}
          onReset={reset}
        />
      </View>

      {/* History is pinned to the bottom — never shifts the layout above */}
      <View style={styles.historyContainer}>
        <HistoryList history={history} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  historyContainer: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
});
