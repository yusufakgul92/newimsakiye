import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

const InfoCard = ({ text, source }) => (
  <View style={styles.infoCard}>
    <Text style={styles.infoMoon}>🌙</Text>
    <Text style={styles.infoCardText}>
      {text} {source && `– ${source}`}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.buttonBg,
    padding: 15,
    borderRadius: 12,
    marginVertical: 15,
  },
  infoMoon: {
    fontSize: 20,
    marginRight: 8,
  },
  infoCardText: {
    flex: 1,
    color: Colors.secondary,
    fontSize: 14,
    lineHeight: 20,
  },
});

export default InfoCard;

