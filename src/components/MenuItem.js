import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet, Dimensions } from 'react-native';
import { Colors } from '../constants/colors';

const { width } = Dimensions.get('window');
// 3 sütunlu grid için genişlik hesabı
const ITEM_WIDTH = (width - 60) / 3;

const MenuItem = ({ title, icon, color, onPress }) => (
  <TouchableOpacity style={styles.menuItem} onPress={onPress}>
    <View style={[styles.menuIconContainer, { backgroundColor: color + '30' }]}>
      <Text style={styles.menuIconEmoji}>{icon}</Text>
    </View>
    <Text style={styles.menuItemTitle}>{title}</Text>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  menuItem: {
    width: ITEM_WIDTH,
    alignItems: 'center',
    marginVertical: 10,
  },
  menuIconContainer: {
    width: ITEM_WIDTH * 0.7,
    height: ITEM_WIDTH * 0.7,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  menuIconEmoji: {
    fontSize: 24,
  },
  menuItemTitle: {
    color: Colors.primary,
    fontSize: 11,
    textAlign: 'center',
  },
});

export default MenuItem;
