import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  Animated,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import CompassHeading from 'react-native-compass-heading';
import { Colors } from '../constants/colors';
import { StorageService } from '../utils/storage';
import { calculateQiblaAngle } from '../utils/qibla';

const { width } = Dimensions.get('window');
const COMPASS_SIZE = width * 0.8;

const QiblaScreen = () => {
  const [loading, setLoading] = useState(true);
  const [qiblaAngle, setQiblaAngle] = useState(0);
  const [heading, setHeading] = useState(0);
  const [location, setLocation] = useState(null);
  
  // Animasyon değerleri
  const compassRotate = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    loadData();
    
    const degree_update_rate = 3; // Her 3 derece değişimde güncelle
    
    // Pusula dinlemeye başla
    CompassHeading.start(degree_update_rate, ({ heading: newHeading, accuracy }) => {
      setHeading(newHeading);
    });

    return () => {
      CompassHeading.stop();
    };
  }, []);

  const loadData = async () => {
    const loc = await StorageService.getLocation();
    if (loc) {
      setLocation(loc);
      // Koordinatlar varsa kıble açısını hesapla
      if (loc.district && loc.district.latitude && loc.district.longitude) {
        const angle = calculateQiblaAngle(loc.district.latitude, loc.district.longitude);
        setQiblaAngle(angle);
      } else if (loc.province && loc.province.latitude && loc.province.longitude) {
        // İlçe yoksa il koordinatlarını kullan
        const angle = calculateQiblaAngle(loc.province.latitude, loc.province.longitude);
        setQiblaAngle(angle);
      } else {
         // Varsayılan: İstanbul
         const angle = calculateQiblaAngle(41.0082, 28.9784);
         setQiblaAngle(angle);
      }
    }
    setLoading(false);
  };

  // Heading değişince animasyonu güncelle
  useEffect(() => {
    // Pusulayı kuzeye sabitlemek için tersine döndür (-heading)
    Animated.spring(compassRotate, {
      toValue: -heading,
      useNativeDriver: true,
      friction: 100,
      tension: 10,
    }).start();

  }, [heading]);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={Colors.accent} />
      </View>
    );
  }

  // Dönüşüm değerleri
  const compassSpin = compassRotate.interpolate({
    inputRange: [-360, 360],
    outputRange: ['-360deg', '360deg'],
  });
  
  // Kabe okunun yönü: QiblaAngle (sabit) - Heading (değişken)
  // Bu hesaplama, okun pusuladan bağımsız döndüğü senaryo içindir.
  // Ancak bizim tasarımımızda ok da pusula container'ın içinde mi yoksa dışında mı?
  // Tasarım: 
  // 1. Pusula Diski (N,S,E,W) -> compassSpin ile döner.
  // 2. Kabe Oku -> (QiblaAngle - Heading) ile dönerse ekrana göre sabit kalır.
  //    Eğer pusula diskinin içine koyarsak ve pusula diskiyle beraber dönerse, okun açısını sadece QiblaAngle yapmamız yeterli olur.
  //    Deneyelim: Ok, pusula diskinin içinde bir child değil, sibling.
  //    O yüzden: Ok'un dönüşü = (Kıble Açısı - Cihaz Yönü).
  
  const kaabaDirection = qiblaAngle - heading;
  
  return (
    <View style={styles.container}>
      <View style={styles.infoContainer}>
        <Text style={styles.locationText}>
          {location?.province?.name || 'Bilinmiyor'}, {location?.district?.name || ''}
        </Text>
        <Text style={styles.angleText}>Kıble Açısı: {qiblaAngle.toFixed(1)}°</Text>
      </View>

      <View style={styles.compassContainer}>
        {/* Pusula Zemini (Kuzeyi Gösterir) */}
        <Animated.View style={[styles.compassDisk, { transform: [{ rotate: compassSpin }] }]}>
            <Text style={[styles.directionText, styles.northText]}>N</Text>
            <Text style={[styles.directionText, styles.eastText]}>E</Text>
            <Text style={[styles.directionText, styles.southText]}>S</Text>
            <Text style={[styles.directionText, styles.westText]}>W</Text>
        </Animated.View>

        {/* Kabe'yi Gösteren Ok (Bağımsız Katman) */}
        <View style={[styles.arrowContainer, { transform: [{ rotate: `${kaabaDirection}deg` }] }]}>
           <Text style={{fontSize: 40}}>🕌</Text> 
           <View style={styles.pointerLine} />
        </View>
        
        {/* Merkez Nokta */}
        <View style={styles.centerPoint} />
      </View>

      <Text style={styles.helpText}>
        Telefonunuzu yere paralel tutun ve metal eşyalardan uzak durun.
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 50,
  },
  infoContainer: {
    alignItems: 'center',
  },
  locationText: {
    color: Colors.primary,
    fontSize: 20,
    fontWeight: 'bold',
  },
  angleText: {
    color: Colors.secondary,
    fontSize: 16,
    marginTop: 5,
  },
  compassContainer: {
    width: COMPASS_SIZE,
    height: COMPASS_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compassDisk: {
    width: '100%',
    height: '100%',
    borderRadius: COMPASS_SIZE / 2,
    borderWidth: 2,
    borderColor: Colors.secondary,
    backgroundColor: Colors.buttonBg,
    position: 'absolute',
    alignItems: 'center',
    justifyContent: 'center',
  },
  directionText: {
    position: 'absolute',
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.secondary,
  },
  northText: { top: 10, color: Colors.red }, // Kuzey kırmızı
  southText: { bottom: 10 },
  eastText: { right: 15 },
  westText: { left: 15 },
  
  arrowContainer: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 20, // İkonu merkezin yukarısına taşı
  },
  pointerLine: {
      width: 2,
      height: COMPASS_SIZE / 2 - 60, // Merkezden ikona kadar çizgi
      backgroundColor: Colors.accent,
      marginTop: 5,
  },
  centerPoint: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
    position: 'absolute',
  },
  helpText: {
    color: Colors.secondary,
    textAlign: 'center',
    paddingHorizontal: 40,
    fontSize: 14,
  },
});

export default QiblaScreen;
