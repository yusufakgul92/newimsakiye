import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  LOCATION: 'user_location',
  MEAL_FASTING: 'meal_fasting',
  MEAL_REGULAR: 'meal_regular',
};

export const StorageService = {
  // Konum kaydet
  saveLocation: async (locationData) => {
    try {
      await AsyncStorage.setItem(KEYS.LOCATION, JSON.stringify(locationData));
      return true;
    } catch (error) {
      console.error('Storage Save Error:', error);
      return false;
    }
  },

  // Kayıtlı konumu getir
  getLocation: async () => {
    try {
      const data = await AsyncStorage.getItem(KEYS.LOCATION);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Storage Get Error:', error);
      return null;
    }
  },

  // Konumu sil (Örn: Konum değiştirme isteği)
  clearLocation: async () => {
    try {
      await AsyncStorage.removeItem(KEYS.LOCATION);
      return true;
    } catch (error) {
      console.error('Storage Clear Error:', error);
      return false;
    }
  },

  // Günlük yemek menüsünü kaydet (mode: 'fasting' | 'regular')
  saveMealMenu: async (mode, menuData) => {
    try {
      const key = mode === 'fasting' ? KEYS.MEAL_FASTING : KEYS.MEAL_REGULAR;
      const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
      const payload = { date: today, data: menuData };
      await AsyncStorage.setItem(key, JSON.stringify(payload));
      return true;
    } catch (error) {
      console.error('Storage Save Meal Error:', error);
      return false;
    }
  },

  // Günlük yemek menüsünü getir
  getMealMenu: async (mode) => {
    try {
      const key = mode === 'fasting' ? KEYS.MEAL_FASTING : KEYS.MEAL_REGULAR;
      const data = await AsyncStorage.getItem(key);
      if (!data) return null;
      const parsed = JSON.parse(data);
      const today = new Date().toISOString().slice(0, 10);
      if (parsed.date === today) {
        return parsed.data;
      }
      return null;
    } catch (error) {
      console.error('Storage Get Meal Error:', error);
      return null;
    }
  },
};

