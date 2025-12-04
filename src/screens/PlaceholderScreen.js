import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

const PlaceholderScreen = ({ route }) => (
  <View style={styles.container}>
    <Text style={styles.text}>{route.name} Ekranı</Text>
    <Text style={styles.subText}>Yapım aşamasında...</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
  text: {
    color: Colors.primary,
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  subText: {
    color: Colors.secondary,
    fontSize: 16,
  },
});

export default PlaceholderScreen;

