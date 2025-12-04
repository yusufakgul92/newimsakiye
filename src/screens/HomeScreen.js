import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Colors } from '../constants/colors';
import { menuData } from '../constants/data'; // moodData kaldırıldı
import { StorageService } from '../utils/storage';
import { PrayerTimesService, QuranService } from '../api/apiClient';
import Header from '../components/Header';
import GreetingSection from '../components/GreetingSection';
// MoodButton kaldırıldı
import MenuItem from '../components/MenuItem';
import InfoCard from '../components/InfoCard';
// StreakCard kaldırıldı

const HomeScreen = () => {
  const navigation = useNavigation();
  const [location, setLocation] = useState(null);
  const [prayerTimes, setPrayerTimes] = useState(null);
  
  const [dailyVerse, setDailyVerse] = useState({ 
    text: 'Yükleniyor...', 
    source: '' 
  });

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  useEffect(() => {
    fetchRandomVerse();
  }, []);

  const loadData = async () => {
    const loc = await StorageService.getLocation();
    if (loc) {
      setLocation(loc);
      fetchPrayerTimes(loc);
    }
  };

  const fetchPrayerTimes = async (loc) => {
    try {
      const city = loc?.province?.name || 'Istanbul';
      const country = 'Turkey';
      
      const data = await PrayerTimesService.getTimesByCity(city, country);
      if (data && data.timings) {
        setPrayerTimes(data.timings);
      }
    } catch (error) {
      console.error('Home prayer fetch error:', error);
    }
  };

  const fetchRandomVerse = async () => {
    try {
      const surahs = await QuranService.getSurahs();
      
      if (surahs && surahs.length > 0) {
        const randomSurah = surahs[Math.floor(Math.random() * surahs.length)];
        const randomVerseNumber = Math.floor(Math.random() * randomSurah.verse_count) + 1;
        const verseData = await QuranService.getVerse(randomSurah.id, randomVerseNumber);
        
        if (verseData && verseData.translation) {
             setDailyVerse({
                text: verseData.translation.text,
                source: `${randomSurah.name} Suresi, ${randomVerseNumber}. Ayet`
             });
        }
      }
    } catch (error) {
      console.error('Ayet çekme hatası:', error);
      setDailyVerse({
        text: "Rabbinizden size bir rahmet ve şifa geldi.",
        source: "Yunus Suresi 57. Ayet"
      });
    }
  };

  const handleLocationPress = () => {
    navigation.navigate('LocationSelect');
  };

  const prayerTimeMap = [
    { key: 'Fajr', label: 'İmsak' },
    { key: 'Sunrise', label: 'Güneş' },
    { key: 'Dhuhr', label: 'Öğle' },
    { key: 'Asr', label: 'İkindi' },
    { key: 'Maghrib', label: 'Akşam' },
    { key: 'Isha', label: 'Yatsı' },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Header location={location} onLocationPress={handleLocationPress} />
        
        <GreetingSection prayerTimes={prayerTimes} />

        {/* Moods Bölümü Kaldırıldı */}

        <View style={styles.divider} />

        {/* Ayet Kartı */}
        <InfoCard 
          text={dailyVerse.text}
          source={dailyVerse.source}
        />

        <View style={styles.divider} />

        {/* Bugünün Vakitleri */}
        <Text style={styles.sectionTitle}>Bugünün Vakitleri</Text>
        {prayerTimes && (
          <View style={styles.prayerCard}>
            {prayerTimeMap.map((item) => (
              <View key={item.key} style={styles.prayerRow}>
                <Text style={styles.prayerLabel}>{item.label}</Text>
                <Text style={styles.prayerValue}>{prayerTimes[item.key]}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Menü Grid */}
        <View style={styles.menuGrid}>
          {menuData.map((item, index) => (
            <MenuItem
              key={index}
              title={item.title}
              icon={item.icon}
              color={item.color}
              onPress={() => {
                if (item.screen) {
                  navigation.navigate(item.screen);
                }
              }}
            />
          ))}
        </View>

        {/* Zincir Kartı (Teravih) Kaldırıldı */}
        
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.primary,
    marginTop: 12,
    marginBottom: 8,
  },
  // Bugünün vakitleri kartı
  prayerCard: {
    backgroundColor: Colors.buttonBg,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  prayerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  prayerLabel: {
    color: Colors.secondary,
    fontSize: 14,
  },
  prayerValue: {
    color: Colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  menuGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 4,
    marginBottom: 4,
  },
  divider: {
    height: 1,
    backgroundColor: '#ffffff15',
    marginVertical: 12,
  },
});

export default HomeScreen;
