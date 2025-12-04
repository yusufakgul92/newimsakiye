import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

const StreakCard = () => (
  <View style={styles.streakContainer}>
    <View style={styles.streakLeft}>
      <Text style={styles.streakIcon}>⚡</Text>
      <Text style={styles.streakText}>Teravihi 5 gündür aksatmadın.</Text>
    </View>
    <TouchableOpacity>
      <Text style={styles.streakDetailsText}>Zincir: Detayları Gör</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  streakContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: Colors.buttonBg,
    borderRadius: 12,
    marginTop: 15,
  },
  streakLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  streakIcon: {
    fontSize: 22,
    marginRight: 10,
  },
  streakText: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '500',
  },
  streakDetailsText: {
    color: Colors.secondary,
    fontSize: 12,
    textDecorationLine: 'underline',
  },
});

export default StreakCard;

