import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/colors';

const GreetingSection = ({ prayerTimes }) => {
  const [statusText, setStatusText] = useState('Vakitler yükleniyor...');

  useEffect(() => {
    if (!prayerTimes) return;

    const timer = setInterval(() => {
      calculateTimeLeft();
    }, 1000);

    calculateTimeLeft();

    return () => clearInterval(timer);
  }, [prayerTimes]);

  const calculateTimeLeft = () => {
    if (!prayerTimes) return;

    const now = new Date();
    const imsakTime = parseTime(prayerTimes.Fajr);
    const iftarTime = parseTime(prayerTimes.Maghrib);

    let targetTime;
    let messagePrefix;

    if (now < imsakTime) {
      targetTime = imsakTime;
      messagePrefix = 'İmsak vaktine';
    } else if (now >= imsakTime && now < iftarTime) {
      targetTime = iftarTime;
      messagePrefix = 'İftara';
    } else {
      targetTime = new Date(imsakTime.getTime() + 24 * 60 * 60 * 1000);
      messagePrefix = 'İmsak vaktine';
    }

    const diff = targetTime - now;

    if (diff > 0) {
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);

      setStatusText(
        `${messagePrefix} ${hours} saat ${minutes} dakika ${seconds} saniye kaldı`,
      );
    } else {
      setStatusText('Vakit girdi...');
    }
  };

  const parseTime = (timeStr) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date;
  };

  return (
    <View style={styles.greetingSection}>
      <Text style={styles.iftarTime}>
        {prayerTimes ? statusText : 'Vakitler yükleniyor...'}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  greetingSection: {
    marginBottom: 20,
  },
  iftarTime: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.primary,
  },
});

export default GreetingSection;
