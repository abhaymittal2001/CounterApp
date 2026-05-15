import React, {memo} from 'react';
import {FlatList, StyleSheet, Text, View} from 'react-native';

interface Props {
  history: number[];
}

function HistoryList({history}: Props) {
  if (history.length <= 1) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Recent values</Text>
      <FlatList
        data={history}
        horizontal
        keyExtractor={(_, i) => String(i)}
        showsHorizontalScrollIndicator={false}
        renderItem={({item, index}) => (
          <View style={[styles.chip, index === 0 && styles.chipCurrent]}>
            <Text style={[styles.chipText, index === 0 && styles.chipTextCurrent]}>
              {item}
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 40,
    alignItems: 'center',
  },
  title: {
    fontSize: 12,
    color: '#aaa',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    marginBottom: 10,
  },
  chip: {
    backgroundColor: '#f0f0f0',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginHorizontal: 4,
    minWidth: 36,
    alignItems: 'center',
  },
  chipCurrent: {
    backgroundColor: '#2a9d8f',
  },
  chipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
  },
  chipTextCurrent: {
    color: '#fff',
    fontWeight: '700',
  },
});

export default memo(HistoryList);
