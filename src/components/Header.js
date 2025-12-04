import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

const Header = ({ location, onLocationPress }) => (
  <View style={styles.header}>
    <View>
      <Text style={styles.appName}>Ramazan Asistanı</Text>
      {location && location.province && location.district && (
        <TouchableOpacity onPress={onLocationPress} style={styles.locationContainer}>
          <Text style={styles.locationIcon}>📍</Text>
          <Text style={styles.locationText}>
            {location.province?.name}, {location.district?.name}
          </Text>
        </TouchableOpacity>
      )}
    </View>
    {/* Arama ikonu şimdilik kullanılmadığı için kaldırıldı */}
  </View>
);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  appName: {
    fontSize: 14,
    color: Colors.secondary,
    fontWeight: '400',
    marginBottom: 2,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  locationIcon: {
    fontSize: 14,
    marginRight: 4,
    color: Colors.accent,
  },
  locationText: {
    fontSize: 18,
    color: Colors.primary,
    fontWeight: '600',
  },
  searchIcon: {
    fontSize: 22,
    color: Colors.primary,
  },
});

export default Header;
