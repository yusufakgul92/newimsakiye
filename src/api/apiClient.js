// Türkiye API Base URL
const TURKIYE_API_BASE_URL = 'https://turkiyeapi.dev/api/v1';
// Namaz Vakitleri Base URL (Aladhan)
const PRAYER_API_BASE_URL = 'https://api.aladhan.com/v1';
// Hava Durumu Base URL (Open-Meteo)
const OPEN_METEO_BASE_URL = 'https://api.open-meteo.com/v1';
// Kuran API Base URL
const QURAN_API_BASE_URL = 'https://api.acikkuran.com';
// Yemek Menüsü Webhook URL
const MEAL_WEBHOOK_URL =
  'https://n8n.yusufakgul.net/webhook/58f4a84d-474d-40ab-82f5-85f68d72936d';

export const apiClient = {
  get: async (endpoint) => {
    try {
      // Eğer endpoint http ile başlıyorsa direkt oraya istek at
      const url = endpoint.startsWith('http') ? endpoint : `${TURKIYE_API_BASE_URL}${endpoint}`;
      
      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });
      const json = await response.json();
      return json;
    } catch (error) {
      console.error(`API GET Error (${endpoint}):`, error);
      throw error;
    }
  },
};

export const LocationService = {
  getProvinces: async () => {
    const response = await apiClient.get('/provinces');
    return response.data || response; 
  },
  getProvinceDetails: async (provinceId) => {
    const response = await apiClient.get(`/provinces/${provinceId}`);
    return response.data || response;
  },
};

export const PrayerTimesService = {
  getTimesByCoordinates: async (latitude, longitude) => {
    const endpoint = `${PRAYER_API_BASE_URL}/timings?latitude=${latitude}&longitude=${longitude}&method=13`;
    const response = await apiClient.get(endpoint);
    return response.data;
  },
  getTimesByCity: async (city, country = 'Turkey', date = null) => {
    let endpoint;
    if (date) {
        endpoint = `${PRAYER_API_BASE_URL}/timingsByCity/${date}?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=13`;
    } else {
        endpoint = `${PRAYER_API_BASE_URL}/timingsByCity?city=${encodeURIComponent(city)}&country=${encodeURIComponent(country)}&method=13`;
    }
    const response = await apiClient.get(endpoint);
    return response.data;
  }
};

export const WeatherService = {
  getForecast: async (latitude, longitude) => {
    const endpoint = `${OPEN_METEO_BASE_URL}/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,relativehumidity_2m,weathercode,wind_speed_10m&daily=weathercode,temperature_2m_max,temperature_2m_min&current_weather=true&timezone=auto`;
    const response = await apiClient.get(endpoint);
    return response;
  }
};

export const QuranService = {
  // Tüm sureleri listele
  getSurahs: async () => {
    const response = await apiClient.get(`${QURAN_API_BASE_URL}/surahs`);
    return response.data; 
  },
  
  // Tek bir ayet getir (Home Screen için)
  getVerse: async (surahId, verseNumber) => {
    const endpoint = `${QURAN_API_BASE_URL}/surah/${surahId}/verse/${verseNumber}?author=105`;
    const response = await apiClient.get(endpoint);
    return response.data;
  },

  // Bir surenin tamamını getir (Arapça + Türkçe)
  // author=105: Ali Bulaç (Türkçe)
  getSurahDetail: async (surahId) => {
    const endpoint = `${QURAN_API_BASE_URL}/surah/${surahId}?author=105`;
    const response = await apiClient.get(endpoint);
    return response.data;
  }
};

// Yemek Menüsü Servisi
export const MealService = {
  getMenu: async (mode) => {
    try {
      const headers = {
        'Content-Type': 'application/json',
        Authorization: 'Basic bjhuX2ltc2FraXllOmNyeXNpc185Mg==',
      };

      const body = JSON.stringify({ mode });

      const response = await fetch(MEAL_WEBHOOK_URL, {
        method: 'POST',
        headers,
        body,
      });

      const text = await response.text();

      // Dıştaki dizi yapısını ve içteki JSON stringini parse et
      const outer = JSON.parse(text);
      const innerText =
        outer?.[0]?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';

      const menu = JSON.parse(innerText);
      return menu;
    } catch (error) {
      console.error('MealService getMenu error:', error);
      throw error;
    }
  },
};
