import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Colors } from '../constants/colors';
import { MealService } from '../api/apiClient';
import { StorageService } from '../utils/storage';

const FoodMenuScreen = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [fastingMenu, setFastingMenu] = useState(null);
  const [regularMenu, setRegularMenu] = useState(null);

  useEffect(() => {
    loadMenus();
  }, []);

  const loadMenus = async () => {
    setLoading(true);
    setError(null);
    try {
      const [fasting, regular] = await Promise.all([
        loadMenuByMode('fasting'),
        loadMenuByMode('regular'),
      ]);

      setFastingMenu(fasting);
      setRegularMenu(regular);
    } catch (e) {
      console.error('Yemek menüsü hatası:', e);
      setError('Yemek menüsü alınırken bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  };

  const loadMenuByMode = async (mode) => {
    // Önce günlük cache'e bak
    const cached = await StorageService.getMealMenu(mode);
    if (cached) {
      return cached;
    }

    // Yoksa API'den çek ve kaydet
    const menu = await MealService.getMenu(mode);
    await StorageService.saveMealMenu(mode, menu);
    return menu;
  };

  const renderList = (items = []) => {
    return items.map((item, index) => (
      <View key={index} style={styles.bulletItem}>
        <Text style={styles.bulletIcon}>•</Text>
        <Text style={styles.bulletText}>{item}</Text>
      </View>
    ));
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadMenus}>
            <Text style={styles.retryText}>Tekrar Dene</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Oruç Modu */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Oruçlu Gün (İftar & Sahur)</Text>
          <Text style={styles.cardSubtitle}>
            Hafif, dengeli ve sahurda tok tutacak öneriler.
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>İftar</Text>
            {renderList(fastingMenu?.iftar)}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sahur</Text>
            {renderList(fastingMenu?.sahur)}
          </View>
        </View>

        {/* Normal Gün Modu */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Normal Gün (3 Öğün)</Text>
          <Text style={styles.cardSubtitle}>
            Günlük dengeli beslenme için önerilen menü.
          </Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Kahvaltı</Text>
            {renderList(regularMenu?.kahvalti)}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Öğle</Text>
            {renderList(regularMenu?.ogle)}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Akşam</Text>
            {renderList(regularMenu?.aksam)}
          </View>
        </View>

        <Text style={styles.infoText}>
          Not: Bu menüler genel öneri niteliğindedir. Özel bir sağlık durumunuz
          varsa lütfen doktorunuza veya beslenme uzmanınıza danışın.
        </Text>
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
  errorText: {
    color: Colors.red,
    fontSize: 16,
    marginBottom: 10,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: Colors.blue,
  },
  retryText: {
    color: Colors.primary,
    fontWeight: '600',
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: Colors.buttonBg,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
  },
  cardTitle: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 6,
  },
  cardSubtitle: {
    color: Colors.secondary,
    fontSize: 13,
    marginBottom: 12,
  },
  section: {
    marginTop: 10,
  },
  sectionTitle: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 6,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  bulletIcon: {
    color: Colors.accent,
    fontSize: 14,
    marginRight: 6,
    marginTop: 2,
  },
  bulletText: {
    color: Colors.secondary,
    fontSize: 14,
    flex: 1,
  },
  infoText: {
    color: Colors.secondary,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 10,
    opacity: 0.7,
  },
});

export default FoodMenuScreen;


