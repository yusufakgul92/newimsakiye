import React from 'react';
import { TouchableOpacity, Text, StyleSheet, Dimensions } from 'react-native';
import { Colors } from '../constants/colors';

const { width } = Dimensions.get('window');
const ITEM_WIDTH = (width - 60) / 4;

const MoodButton = ({ label, emoji }) => (
  <TouchableOpacity style={[styles.moodButton, { backgroundColor: Colors.buttonBg }]}>
    <Text style={{ fontSize: 24 }}>{emoji}</Text>
    <Text style={styles.moodLabel}>{label}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  moodButton: {
    width: ITEM_WIDTH,
    height: ITEM_WIDTH,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodLabel: {
    color: Colors.primary,
    fontSize: 12,
    marginTop: 5,
  },
});

export default MoodButton;

