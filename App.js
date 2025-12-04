import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import HomeScreen from './src/screens/HomeScreen';
import LocationSelectScreen from './src/screens/LocationSelectScreen';
import PrayerTimesScreen from './src/screens/PrayerTimesScreen';
import RadioScreen from './src/screens/RadioScreen';
import FoodMenuScreen from './src/screens/FoodMenuScreen';
import WeatherScreen from './src/screens/WeatherScreen';
import QuranScreen from './src/screens/QuranScreen';
import QiblaScreen from './src/screens/QiblaScreen';
import PlaceholderScreen from './src/screens/PlaceholderScreen';
import { StorageService } from './src/utils/storage';
import { Colors } from './src/constants/colors';

const Stack = createNativeStackNavigator();

const App = () => {
  const [initialRoute, setInitialRoute] = useState(null);

  useEffect(() => {
    checkLocation();
  }, []);

  const checkLocation = async () => {
    const location = await StorageService.getLocation();
    if (location) {
      setInitialRoute('Home');
    } else {
      setInitialRoute('LocationSelect');
    }
  };

  // Başlangıç rotası belirlenene kadar loading göster
  if (!initialRoute) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator 
        initialRouteName={initialRoute}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#121223' }
        }}
      >
        <Stack.Screen name="LocationSelect" component={LocationSelectScreen} />
        <Stack.Screen name="Home" component={HomeScreen} />
        
        {/* Menü Ekranları */}
        <Stack.Screen name="Qibla" component={QiblaScreen} options={{ headerShown: true, title: 'Kıble Bul', headerTintColor: '#fff', headerStyle: { backgroundColor: '#121223' } }} />
        <Stack.Screen name="DailyDua" component={PlaceholderScreen} options={{ headerShown: true, title: 'Günün Duası', headerTintColor: '#fff', headerStyle: { backgroundColor: '#121223' } }} />
        <Stack.Screen name="FoodMenu" component={FoodMenuScreen} options={{ headerShown: true, title: 'Yemek Menüsü', headerTintColor: '#fff', headerStyle: { backgroundColor: '#121223' } }} />
        <Stack.Screen name="Radio" component={RadioScreen} options={{ headerShown: true, title: 'Diyanet Radyo', headerTintColor: '#fff', headerStyle: { backgroundColor: '#121223' } }} />
        <Stack.Screen name="Quran" component={QuranScreen} options={{ headerShown: true, title: 'Kuran-ı Kerim', headerTintColor: '#fff', headerStyle: { backgroundColor: '#121223' } }} />
        <Stack.Screen name="PrayerTimes" component={PrayerTimesScreen} options={{ headerShown: true, title: 'Namaz Vakitleri', headerTintColor: '#fff', headerStyle: { backgroundColor: '#121223' } }} />
        <Stack.Screen name="Weather" component={WeatherScreen} options={{ headerShown: true, title: 'Hava Durumu', headerTintColor: '#fff', headerStyle: { backgroundColor: '#121223' } }} />
        {/* <Stack.Screen name="More" component={PlaceholderScreen} options={{ headerShown: true, title: 'Diğer', headerTintColor: '#fff', headerStyle: { backgroundColor: '#121223' } }} /> */}

      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default App;
