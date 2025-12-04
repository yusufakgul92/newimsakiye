import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { Colors } from '../constants/colors';
import { LocationService } from '../api/apiClient';
import { StorageService } from '../utils/storage';

const LocationSelectScreen = ({ navigation }) => {
  // State
  const [step, setStep] = useState(1); // 1: İl, 2: İlçe
  const [loading, setLoading] = useState(false);
  const [listData, setListData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [searchText, setSearchText] = useState('');
  
  // Seçimler
  const [selectedProvince, setSelectedProvince] = useState(null);

  // İlk açılışta illeri getir
  useEffect(() => {
    loadProvinces();
  }, []);

  // Arama filtresi
  useEffect(() => {
    if (searchText === '') {
      setFilteredData(listData);
    } else {
      const lowerText = searchText.toLowerCase();
      const filtered = listData.filter(item => 
        item.name.toLowerCase().includes(lowerText)
      );
      setFilteredData(filtered);
    }
  }, [searchText, listData]);

  const loadProvinces = async () => {
    setLoading(true);
    try {
      const provinces = await LocationService.getProvinces();
      // API verisine göre sıralama
      const sortedProvinces = provinces.sort((a, b) => a.name.localeCompare(b.name));
      setListData(sortedProvinces);
      setFilteredData(sortedProvinces);
    } catch (err) {
      console.error(err);
      // Hata durumunda kullanıcıya bilgi verilebilir
    } finally {
      setLoading(false);
    }
  };

  const loadDistricts = async (provinceId) => {
    setLoading(true);
    try {
      // İlin detaylarını çekerek ilçelere ulaşmayı deniyoruz
      const provinceDetail = await LocationService.getProvinceDetails(provinceId);
      
      // API yapısı: provinceDetail.districts şeklinde bekliyoruz
      if (provinceDetail && provinceDetail.districts) {
        const sortedDistricts = provinceDetail.districts.sort((a, b) => a.name.localeCompare(b.name));
        setListData(sortedDistricts);
        setFilteredData(sortedDistricts);
        setStep(2);
        setSearchText(''); // Aramayı sıfırla
      } else {
        console.error('İlçeler bulunamadı');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelect = async (item) => {
    if (step === 1) {
      // İl seçildi
      setSelectedProvince(item);
      loadDistricts(item.id);
    } else if (step === 2) {
      // İlçe seçildi -> Kaydet ve bitir
      
      // Kaydedilecek veri objesi
      const locationData = {
        province: {
          id: selectedProvince.id,
          name: selectedProvince.name,
          latitude: selectedProvince.latitude, // Varsa
          longitude: selectedProvince.longitude, // Varsa
        },
        district: {
          id: item.id,
          name: item.name,
          latitude: item.latitude, // Varsa
          longitude: item.longitude, // Varsa
        }
      };
      
      await StorageService.saveLocation(locationData);
      
      // Ana sayfaya git ve geçmişi sıfırla
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    }
  };

  const getTitle = () => {
    if (step === 1) return 'İl Seçiniz';
    if (step === 2) return 'İlçe Seçiniz';
    return '';
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{getTitle()}</Text>
        {step > 1 && (
          <TouchableOpacity 
            onPress={() => {
              if (step === 2) {
                setStep(1);
                setSearchText('');
                loadProvinces();
              }
            }}
            style={styles.backButton}
          >
            <Text style={styles.backButtonText}>{'< Geri'}</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Ara..."
          placeholderTextColor={Colors.secondary}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 50 }} />
      ) : (
        <FlatList
          data={filteredData}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <TouchableOpacity 
              style={styles.item} 
              onPress={() => handleSelect(item)}
            >
              <Text style={styles.itemText}>{item.name}</Text>
              <Text style={styles.arrow}>›</Text>
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={() => (
            <Text style={{ color: Colors.secondary, textAlign: 'center', marginTop: 20 }}>
              Sonuç bulunamadı.
            </Text>
          )}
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
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff20',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  backButton: {
    padding: 5,
  },
  backButtonText: {
    color: Colors.secondary,
    fontSize: 16,
  },
  searchContainer: {
    padding: 15,
    paddingBottom: 5,
  },
  searchInput: {
    backgroundColor: Colors.buttonBg,
    borderRadius: 10,
    padding: 12,
    color: Colors.primary,
    fontSize: 16,
  },
  listContent: {
    padding: 20,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
  },
  itemText: {
    fontSize: 18,
    color: Colors.primary,
  },
  arrow: {
    fontSize: 20,
    color: Colors.secondary,
  },
});

export default LocationSelectScreen;
