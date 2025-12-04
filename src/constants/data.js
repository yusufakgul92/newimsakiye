import { Colors } from './colors';

export const moodData = [
  { label: 'Huzurlu', emoji: '😊', color: Colors.green },
  { label: 'Yorgun', emoji: '😔', color: Colors.yellow },
  { label: 'Gergin', emoji: '😟', color: Colors.red },
  { label: 'Aç', emoji: '🤤', color: Colors.blue },
];

export const menuData = [
  { title: 'Kıble Bul',       icon: '🧭', color: Colors.blue, screen: 'Qibla' },
  // { title: 'Günün Duası',    icon: '📖', color: Colors.green, screen: 'DailyDua' }, // Kaldırıldı
  { title: 'Yemek Menüsü',   icon: '🍽️', color: Colors.red, screen: 'FoodMenu' },
  // { title: 'Su Takibi',      icon: '💧', color: Colors.blue, screen: 'WaterTracking' },
  { title: 'Diyanet Radyosu',icon: '📻', color: Colors.purple, screen: 'Radio' },
  { title: 'Kur\'an-ı Kerim',icon: '🤲', color: Colors.yellow, screen: 'Quran' },
  // { title: 'Çocuk Modu',     icon: '🎮', color: Colors.purple, screen: 'KidsMode' },
  { title: 'Namaz Vakitleri',    icon: '🕌', color: Colors.blue, screen: 'PrayerTimes' },
  { title: 'Hava Durumu',    icon: '🌧️', color: Colors.blue, screen: 'Weather' },
  // { title: 'Diğer',          icon: '⋯',  color: Colors.secondary, screen: 'More' }, // Şimdilik kaldırıldı
];
