import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
  RefreshControl,
} from 'react-native';
import { Colors } from '../constants/colors';
import { FinanceService } from '../api/apiClient';

const ITEMS_TO_SHOW = [
  { key: 'USD', label: 'Dolar', icon: '$', type: 'currency' },
  { key: 'EUR', label: 'Euro', icon: '€', type: 'currency' },
  { key: 'GBP', label: 'Sterlin', icon: '£', type: 'currency' },
  { key: 'gram-altin', label: 'Gram Altın', icon: '🥇', type: 'gold' },
  { key: 'ceyrek-altin', label: 'Çeyrek Altın', icon: '🟡', type: 'gold' },
  { key: 'gumus', label: 'Gümüş', icon: '🥈', type: 'metal' },
];

const FinanceScreen = () => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [marketData, setMarketData] = useState({});
  const [lastUpdate, setLastUpdate] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const data = await FinanceService.getMarketData();
      console.log('Finans Verisi:', data);
      // API'den gelen veri yapısı: { USD: {...}, EUR: {...}, Update_Date: "..." }
      setMarketData(data);
      if (data.Update_Date) {
        setLastUpdate(data.Update_Date);
      }
    } catch (error) {
      console.error('Finans verileri çekilemedi:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  // Değişim oranına göre renk belirleme
  const getChangeColor = (rate) => {
    if (!rate) return Colors.secondary;
    if (rate.startsWith('%-')) return Colors.red; // Düşüş
    if (rate.startsWith('%') || rate > 0) return Colors.green; // Yükseliş
    return Colors.secondary;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView 
        contentContainerStyle={styles.content}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />
        }
      >
        <View style={styles.headerContainer}>
            <Text style={styles.lastUpdate}>Son Güncelleme: {lastUpdate}</Text>
        </View>

        <View style={styles.grid}>
          {ITEMS_TO_SHOW.map((item) => {
            const data = marketData[item.key];
            
            // Veri yoksa gösterme veya placeholder göster
            if (!data) return null;

            // Değişim Oranı (API'den "Change" veya "Değişim" olarak gelebilir, Truncgil "Change" döner: "%0,23")
            const changeRate = data.Change || data.Degisim || '0';
            const changeColor = getChangeColor(changeRate);

            return (
              <View key={item.key} style={styles.card}>
                <View style={styles.cardHeader}>
                    <View style={styles.iconContainer}>
                        <Text style={styles.icon}>{item.icon}</Text>
                    </View>
                    <Text style={styles.changeRate} style={{ color: changeColor }}>
                        {changeRate}
                    </Text>
                </View>
                
                <Text style={styles.label}>{item.label}</Text>
                
                <View style={styles.priceContainer}>
                    <Text style={styles.priceLabel}>Satış:</Text>
                    <Text style={styles.priceValue}>{data.Selling || data.Satis}</Text>
                </View>
                
                <View style={styles.priceContainer}>
                    <Text style={styles.priceLabel}>Alış:</Text>
                    <Text style={styles.priceSubValue}>{data.Buying || data.Alis}</Text>
                </View>
              </View>
            );
          })}
        </View>
        
        <Text style={styles.sourceText}>Veriler anlık piyasa koşullarına göre gecikmeli olabilir.</Text>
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
  content: {
    padding: 20,
  },
  headerContainer: {
    marginBottom: 20,
    alignItems: 'center',
  },
  lastUpdate: {
    color: Colors.secondary,
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  card: {
    width: '48%', // İki sütun
    backgroundColor: Colors.buttonBg,
    borderRadius: 16,
    padding: 15,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#ffffff10',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ffffff10',
    justifyContent: 'center',
    alignItems: 'center',
  },
  icon: {
    fontSize: 20,
  },
  changeRate: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  label: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  priceContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    marginTop: 4,
  },
  priceLabel: {
    color: Colors.secondary,
    fontSize: 12,
  },
  priceValue: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  priceSubValue: {
    color: Colors.secondary,
    fontSize: 14,
    fontWeight: '500',
  },
  sourceText: {
    color: Colors.secondary,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 20,
    opacity: 0.6,
  },
});

export default FinanceScreen;

