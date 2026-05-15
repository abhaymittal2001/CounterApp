import React, {memo} from 'react';
import {StyleSheet, Text, View} from 'react-native';

interface Props {
  value: number;
  isResetting: boolean;
  isAutoDecrementing: boolean;
}

function CounterDisplay({value, isResetting, isAutoDecrementing}: Props) {
  const statusText = isResetting
    ? 'Resetting…'
    : isAutoDecrementing
    ? 'Auto-decrementing…'
    : '';

  return (
    <View style={styles.container}>
      <Text style={styles.label}>Counter</Text>
      <Text style={[styles.value, value === 0 && styles.zero]}>{value}</Text>
      {statusText ? (
        <Text style={styles.status}>{statusText}</Text>
      ) : (
        <Text style={styles.statusPlaceholder}> </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginBottom: 48,
  },
  label: {
    fontSize: 18,
    fontWeight: '500',
    color: '#888',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  value: {
    fontSize: 96,
    fontWeight: '700',
    color: '#1a1a2e',
    lineHeight: 110,
  },
  zero: {
    color: '#aaa',
  },
  status: {
    fontSize: 13,
    color: '#e76f51',
    marginTop: 4,
    fontStyle: 'italic',
  },
  statusPlaceholder: {
    fontSize: 13,
    marginTop: 4,
  },
});

export default memo(CounterDisplay);
