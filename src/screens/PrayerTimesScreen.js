import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Colors } from '../constants/colors';
import { StorageService } from '../utils/storage';
import { PrayerTimesService } from '../api/apiClient';

const PrayerTimesScreen = () => {
  const [loading, setLoading] = useState(true);
  const [times, setTimes] = useState(null);
  const [dateInfo, setDateInfo] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  useEffect(() => {
    fetchTimes();
  }, [selectedDate]);

  // Tarihi DD-MM-YYYY formatına çevir
  const formatDateForAPI = (date) => {
    const d = new Date(date);
    let month = '' + (d.getMonth() + 1);
    let day = '' + d.getDate();
    const year = d.getFullYear();

    if (month.length < 2) month = '0' + month;
    if (day.length < 2) day = '0' + day;

    return [day, month, year].join('-');
  };

  // Türkçe Tarih Gösterimi
  const formatDateDisplay = (date) => {
    return new Intl.DateTimeFormat('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    }).format(date);
  };

  const changeDate = (days) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + days);
    setSelectedDate(newDate);
    setLoading(true);
  };

  const onDateChange = (event, date) => {
    setShowDatePicker(false);
    if (date) {
      setSelectedDate(date);
      setLoading(true);
    }
  };

  const fetchTimes = async () => {
    try {
      const loc = await StorageService.getLocation();
      
      const city = loc?.province?.name || 'Istanbul';
      const country = 'Turkey';

      const displayTitle = loc?.district?.name 
        ? `${city}, ${loc.district.name}` 
        : `${city}, ${country}`;

      setLocationName(displayTitle);

      // API'ye tarih parametresi gönder
      const apiDate = formatDateForAPI(selectedDate);
      const data = await PrayerTimesService.getTimesByCity(city, country, apiDate);
      
      if (data && data.timings) {
        setTimes(data.timings);
        setDateInfo(data.date);
      }
    } catch (error) {
      console.error('Namaz vakitleri yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const hicriMonthsTR = [
    'Muharrem', 'Safer', 'Rebiülevvel', 'Rebiülahir', 
    'Cemaziyelevvel', 'Cemaziyelahir', 'Recep', 'Şaban', 
    'Ramazan', 'Şevval', 'Zilkade', 'Zilhicce'
  ];

  const getHicriDateTR = () => {
    if (!dateInfo?.hijri) return '';
    const day = dateInfo.hijri.day;
    const monthIndex = dateInfo.hijri.month.number - 1;
    const year = dateInfo.hijri.year;
    const monthName = hicriMonthsTR[monthIndex] || dateInfo.hijri.month.en;
    
    return `${day} ${monthName} ${year}`;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  if (!times) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Vakitler alınamadı.</Text>
      </View>
    );
  }

  const timeMap = [
    { key: 'Fajr', label: 'İmsak', icon: '🌌' },
    { key: 'Sunrise', label: 'Güneş', icon: '🌅' },
    { key: 'Dhuhr', label: 'Öğle', icon: '☀️' },
    { key: 'Asr', label: 'İkindi', icon: '🌤️' },
    { key: 'Maghrib', label: 'Akşam', icon: '🌆' },
    { key: 'Isha', label: 'Yatsı', icon: 'night' },
  ];

  const getIcon = (key) => {
    if (key === 'Isha') return '🌃';
    return timeMap.find(t => t.key === key)?.icon;
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Tarih Seçici ve Lokasyon */}
        <View style={styles.headerCard}>
          <Text style={styles.locationTitle}>{locationName}</Text>
          
          <View style={styles.dateNavigation}>
            <TouchableOpacity onPress={() => changeDate(-1)} style={styles.navButton}>
              <Text style={styles.navButtonText}>{'<'}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity onPress={() => setShowDatePicker(true)} style={styles.dateContainer}>
              <Text style={styles.dateTextMain}>{formatDateDisplay(selectedDate)}</Text>
              <Text style={styles.dateTextHijri}>{getHicriDateTR()}</Text>
              <Text style={styles.tapHint}>(Değiştirmek için dokun)</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => changeDate(1)} style={styles.navButton}>
              <Text style={styles.navButtonText}>{'>'}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Vakitler Listesi */}
        <View style={styles.timesContainer}>
          {timeMap.map((item, index) => (
            <View key={index} style={styles.timeRow}>
              <View style={styles.timeLeft}>
                <Text style={styles.timeIcon}>{getIcon(item.key)}</Text>
                <Text style={styles.timeLabel}>{item.label}</Text>
              </View>
              <Text style={styles.timeValue}>{times[item.key]}</Text>
            </View>
          ))}
        </View>
        
        <Text style={styles.sourceText}>Veriler Diyanet İşleri Başkanlığı takvimine göre hesaplanmıştır.</Text>
      </ScrollView>

      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={onDateChange}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 20,
  },
  errorText: {
    color: Colors.red,
    fontSize: 16,
  },
  headerCard: {
    backgroundColor: Colors.buttonBg,
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    alignItems: 'center',
  },
  locationTitle: {
    color: Colors.primary,
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  dateNavigation: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
  },
  navButton: {
    padding: 10,
    backgroundColor: '#ffffff10',
    borderRadius: 8,
  },
  navButtonText: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  dateContainer: {
    alignItems: 'center',
    padding: 5, // Dokunmatik alanı genişletmek için
  },
  dateTextMain: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  dateTextHijri: {
    color: Colors.secondary,
    fontSize: 14,
  },
  tapHint: {
    color: Colors.secondary,
    fontSize: 10,
    marginTop: 2,
    opacity: 0.7,
  },
  timesContainer: {
    backgroundColor: Colors.buttonBg,
    borderRadius: 16,
    padding: 15,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
  },
  timeLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    fontSize: 20,
    marginRight: 15,
    width: 30,
    textAlign: 'center',
  },
  timeLabel: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: '500',
  },
  timeValue: {
    color: Colors.accent,
    fontSize: 20,
    fontWeight: 'bold',
  },
  sourceText: {
    color: Colors.secondary,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 20,
    opacity: 0.6,
  },
});

export default PrayerTimesScreen;
