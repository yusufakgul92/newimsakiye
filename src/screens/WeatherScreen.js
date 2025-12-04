import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Colors } from '../constants/colors';
import { StorageService } from '../utils/storage';
import { WeatherService } from '../api/apiClient';

// WMO Weather Codes interpretation
const getWeatherStatus = (code) => {
  if (code === 0) return { label: 'Açık', icon: '☀️' };
  if (code === 1) return { label: 'Az Bulutlu', icon: '🌤️' };
  if (code === 2) return { label: 'Parçalı Bulutlu', icon: '⛅' };
  if (code === 3) return { label: 'Kapalı', icon: '☁️' };
  if ([45, 48].includes(code)) return { label: 'Sisli', icon: '🌫️' };
  if ([51, 53, 55].includes(code)) return { label: 'Çiseleme', icon: '🌦️' };
  if ([61, 63, 65].includes(code)) return { label: 'Yağmurlu', icon: '🌧️' };
  if ([71, 73, 75].includes(code)) return { label: 'Karlı', icon: '🌨️' };
  if ([95, 96, 99].includes(code)) return { label: 'Fırtına', icon: '⛈️' };
  return { label: 'Bilinmiyor', icon: '❓' };
};

const WeatherScreen = () => {
  const [loading, setLoading] = useState(true);
  const [weatherData, setWeatherData] = useState(null);
  const [locationName, setLocationName] = useState('');
  
  // Günlük ve Saatlik Veriler
  const [dailyForecast, setDailyForecast] = useState([]);
  const [hourlyData, setHourlyData] = useState({}); // { 'YYYY-MM-DD': [ ...hours ] }
  const [selectedDate, setSelectedDate] = useState(null); // Seçili günün tarihi (string)

  useEffect(() => {
    fetchWeather();
  }, []);

  const fetchWeather = async () => {
    try {
      const loc = await StorageService.getLocation();
      if (loc) {
        const city = loc.province?.name || 'Istanbul';
        const district = loc.district?.name || '';
        setLocationName(district ? `${city}, ${district}` : city);

        let lat = loc.district?.latitude;
        let lng = loc.district?.longitude;

        if (!lat || !lng) {
           lat = loc.province?.latitude;
           lng = loc.province?.longitude;
        }
        if (!lat || !lng) {
            lat = 41.0082;
            lng = 28.9784;
        }

        const data = await WeatherService.getForecast(lat, lng);
        setWeatherData(data);

        // 1. Günlük verileri işle
        if (data.daily) {
            const days = [];
            for (let i = 0; i < data.daily.time.length; i++) {
                days.push({
                    date: data.daily.time[i], // YYYY-MM-DD
                    maxTemp: data.daily.temperature_2m_max[i],
                    minTemp: data.daily.temperature_2m_min[i],
                    code: data.daily.weathercode[i]
                });
            }
            setDailyForecast(days);
            // Varsayılan olarak bugünü seç
            if (days.length > 0) {
                setSelectedDate(days[0].date);
            }
        }

        // 2. Saatlik verileri işle ve günlere göre grupla
        if (data.hourly) {
            const grouped = {};
            for (let i = 0; i < data.hourly.time.length; i++) {
                const fullTime = data.hourly.time[i]; // YYYY-MM-DDTHH:mm
                const datePart = fullTime.split('T')[0]; // YYYY-MM-DD

                if (!grouped[datePart]) {
                    grouped[datePart] = [];
                }

                grouped[datePart].push({
                    time: fullTime,
                    temp: data.hourly.temperature_2m[i],
                    humidity: data.hourly.relativehumidity_2m[i],
                    wind: data.hourly.wind_speed_10m[i],
                    code: data.hourly.weathercode[i]
                });
            }
            setHourlyData(grouped);
        }

      }
    } catch (error) {
      console.error('Hava durumu yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDayName = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    
    // Tarih karşılaştırması için string formatına çevir
    const isToday = date.toDateString() === today.toDateString();
    
    if (isToday) return 'Bugün';
    
    return date.toLocaleDateString('tr-TR', { weekday: 'long' });
  };

  const formatTime = (isoString) => {
    const date = new Date(isoString);
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  if (!weatherData) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.errorText}>Veri alınamadı.</Text>
      </View>
    );
  }

  // Seçili günün saatlik verileri
  const selectedHours = selectedDate ? (hourlyData[selectedDate] || []) : [];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.locationTitle}>{locationName}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        
        {/* Günlük Liste (Yatay) */}
        <Text style={styles.sectionTitle}>7 Günlük Tahmin</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.daysScroll}>
            {dailyForecast.map((day, index) => {
                const status = getWeatherStatus(day.code);
                const isSelected = selectedDate === day.date;
                
                return (
                    <TouchableOpacity 
                        key={index} 
                        style={[styles.dayCard, isSelected && styles.selectedDayCard]}
                        onPress={() => setSelectedDate(day.date)}
                    >
                        <Text style={[styles.dayName, isSelected && styles.selectedText]}>{formatDayName(day.date)}</Text>
                        <Text style={styles.dayIcon}>{status.icon}</Text>
                        <View style={styles.tempContainer}>
                            <Text style={[styles.maxTemp, isSelected && styles.selectedText]}>{Math.round(day.maxTemp)}°</Text>
                            <Text style={[styles.minTemp, isSelected && styles.selectedText]}>{Math.round(day.minTemp)}°</Text>
                        </View>
                        {isSelected && <View style={styles.indicator} />}
                    </TouchableOpacity>
                );
            })}
        </ScrollView>

        {/* Seçili Günün Detayları (Saatlik) */}
        {selectedDate && (
            <View style={styles.hourlySection}>
                <Text style={styles.sectionTitle}>
                    {formatDayName(selectedDate)} - Saatlik Detay
                </Text>
                
                <View style={styles.hourlyList}>
                    {selectedHours.map((item, index) => {
                        const itemStatus = getWeatherStatus(item.code);
                        return (
                            <View key={index} style={styles.hourlyItem}>
                                <Text style={styles.hourText}>{formatTime(item.time)}</Text>
                                <Text style={styles.hourIcon}>{itemStatus.icon}</Text>
                                <Text style={styles.hourTemp}>{Math.round(item.temp)}°</Text>
                                <Text style={styles.hourHumidity}>💧%{item.humidity}</Text>
                                <Text style={styles.hourWind}>💨 {item.wind} km/s</Text>
                            </View>
                        );
                    })}
                    {selectedHours.length === 0 && (
                        <Text style={styles.noDataText}>Bu gün için saatlik veri bulunamadı.</Text>
                    )}
                </View>
            </View>
        )}

        <Text style={styles.sourceText}>Veriler Open-Meteo tarafından sağlanmaktadır.</Text>
      </ScrollView>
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
  header: {
    padding: 20,
    paddingBottom: 10,
  },
  locationTitle: {
    color: Colors.primary,
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  content: {
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.secondary,
    marginLeft: 20,
    marginBottom: 10,
    marginTop: 10,
  },
  daysScroll: {
    paddingLeft: 20,
    marginBottom: 20,
  },
  dayCard: {
    backgroundColor: Colors.buttonBg,
    borderRadius: 16,
    padding: 15,
    marginRight: 12,
    alignItems: 'center',
    width: 100,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  selectedDayCard: {
    backgroundColor: Colors.blue,
    borderColor: Colors.blue,
  },
  dayName: {
    color: Colors.secondary,
    fontSize: 14,
    marginBottom: 8,
  },
  dayIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  tempContainer: {
    flexDirection: 'row',
    gap: 5,
  },
  maxTemp: {
    color: Colors.primary,
    fontWeight: 'bold',
    fontSize: 16,
  },
  minTemp: {
    color: Colors.secondary,
    fontSize: 16,
  },
  selectedText: {
    color: '#FFFFFF',
  },
  indicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFFFFF',
    marginTop: 8,
  },
  hourlySection: {
    marginTop: 10,
    paddingHorizontal: 20,
  },
  hourlyList: {
    backgroundColor: Colors.buttonBg,
    borderRadius: 16,
    padding: 10,
  },
  hourlyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
  },
  hourText: {
    color: Colors.primary,
    fontSize: 16,
    width: 50,
  },
  hourIcon: {
    fontSize: 20,
    width: 30,
    textAlign: 'center',
  },
  hourTemp: {
    color: Colors.accent,
    fontSize: 16,
    fontWeight: 'bold',
    width: 40,
    textAlign: 'center',
  },
  hourHumidity: {
    color: Colors.blue,
    fontSize: 14,
    width: 60,
    textAlign: 'right',
  },
  hourWind: {
    color: Colors.secondary,
    fontSize: 12,
    width: 70,
    textAlign: 'right',
  },
  noDataText: {
    color: Colors.secondary,
    textAlign: 'center',
    padding: 20,
  },
  errorText: {
    color: Colors.red,
    fontSize: 16,
  },
  sourceText: {
    color: Colors.secondary,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 30,
    opacity: 0.6,
  },
});

export default WeatherScreen;
