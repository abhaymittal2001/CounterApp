import React from 'react';
import {StyleSheet, View} from 'react-native';

import CounterButtons from '../components/CounterButtons';
import CounterDisplay from '../components/CounterDisplay';
import HistoryList from '../components/HistoryList';
import {useCounter} from '../hooks/useCounter';

export default function CounterScreen() {
  const {value, history, isResetting, isAutoDecrementing, increment, decrement, reset} =
    useCounter();

  return (
    <View style={styles.container}>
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
      <HistoryList history={history} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    backgroundColor: '#f8f9fa',
  },
});
