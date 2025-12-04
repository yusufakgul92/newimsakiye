import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import Video from 'react-native-video';
import { Colors } from '../constants/colors';

const { width } = Dimensions.get('window');

const CHANNELS = [
  {
    id: 1,
    name: 'Diyanet Radyo',
    url: 'https://yayin.diyanet.gov.tr:8030/', // Radyo stream URL
    image: 'https://diyanetradyo.com/images/logo.png', // Temsili logo
    icon: '🎙️',
    description: 'Diyanet İşleri Başkanlığı Radyosu'
  },
  {
    id: 2,
    name: 'Diyanet Kur\'an',
    url: 'https://yayin.diyanet.gov.tr:8002/',
    image: '',
    icon: '📖',
    description: '24 Saat Kur\'an-ı Kerim Tilaveti'
  },
  {
    id: 3,
    name: 'Diyanet Risalet',
    url: 'https://yayin.diyanet.gov.tr:8040/',
    image: '',
    icon: '🌹',
    description: 'Siyer ve İslam Tarihi'
  }
];

const RadioScreen = () => {
  const [selectedChannel, setSelectedChannel] = useState(CHANNELS[0]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [error, setError] = useState(null);

  // Player referansı
  const playerRef = useRef(null);

  const togglePlay = () => {
    setIsPlaying(!isPlaying);
  };

  const changeChannel = (channel) => {
    if (channel.id === selectedChannel.id) return;
    setIsPlaying(false); // Kanal değişirken durdur
    setIsBuffering(true);
    setError(null);
    setSelectedChannel(channel);
    setTimeout(() => setIsPlaying(true), 500); // Biraz bekle ve oynat
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        
        {/* Radyo Görseli / Logo */}
        <View style={styles.playerContainer}>
            <View style={styles.logoContainer}>
                 <Text style={styles.channelIcon}>{selectedChannel.icon}</Text>
            </View>
            <Text style={styles.channelName}>{selectedChannel.name}</Text>
            <Text style={styles.channelDesc}>{selectedChannel.description}</Text>
            
            {/* Durum Bilgisi */}
            {isBuffering && isPlaying ? (
                <Text style={styles.statusText}>Yükleniyor...</Text>
            ) : error ? (
                <Text style={styles.errorText}>Yayın hatası!</Text>
            ) : isPlaying ? (
                <View style={styles.liveIndicator}>
                    <View style={styles.redDot} />
                    <Text style={styles.liveText}>CANLI YAYIN</Text>
                </View>
            ) : (
                <Text style={styles.statusText}>Yayın Durduruldu</Text>
            )}
        </View>

        {/* Kontroller */}
        <View style={styles.controlsContainer}>
             <TouchableOpacity 
                style={styles.playButton} 
                onPress={togglePlay}
                disabled={!!error && !isPlaying} // Hata varsa ve çalmıyorsa disable etme, yeniden denesin
             >
                {isBuffering && isPlaying ? (
                    <ActivityIndicator size="large" color="#FFF" />
                ) : (
                    <Text style={styles.playIcon}>{isPlaying ? '⏸' : '▶'}</Text>
                )}
             </TouchableOpacity>
        </View>

        {/* Kanal Listesi */}
        <View style={styles.channelListContainer}>
            <Text style={styles.sectionTitle}>Kanallar</Text>
            {CHANNELS.map((item) => (
                <TouchableOpacity 
                    key={item.id} 
                    style={[
                        styles.channelItem, 
                        selectedChannel.id === item.id && styles.selectedChannel
                    ]}
                    onPress={() => changeChannel(item)}
                >
                    <Text style={styles.itemIcon}>{item.icon}</Text>
                    <View style={styles.itemInfo}>
                        <Text style={[styles.itemName, selectedChannel.id === item.id && styles.selectedText]}>
                            {item.name}
                        </Text>
                        <Text style={[styles.itemDesc, selectedChannel.id === item.id && styles.selectedText]}>
                            {item.description}
                        </Text>
                    </View>
                    {selectedChannel.id === item.id && isPlaying && (
                        <Text style={styles.playingIcon}>📶</Text>
                    )}
                </TouchableOpacity>
            ))}
        </View>

        {/* Gizli Video Player (Ses için) */}
        <Video
            source={{ uri: selectedChannel.url }}
            ref={playerRef}
            paused={!isPlaying}
            playInBackground={true}
            playWhenInactive={true}
            onBuffer={({ isBuffering }) => setIsBuffering(isBuffering)}
            onError={(e) => {
                console.log("Video Error:", e);
                setError(e);
                setIsBuffering(false);
                setIsPlaying(false);
            }}
            onLoad={() => {
                setIsBuffering(false);
                setError(null);
            }}
            style={styles.backgroundVideo}
        />

      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  playerContainer: {
    alignItems: 'center',
    marginTop: 30,
    marginBottom: 40,
    width: '100%',
  },
  logoContainer: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: Colors.buttonBg,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 4,
    borderColor: '#ffffff10',
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 10,
  },
  channelIcon: {
    fontSize: 60,
  },
  channelName: {
    color: Colors.primary,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  channelDesc: {
    color: Colors.secondary,
    fontSize: 16,
    marginBottom: 20,
  },
  statusText: {
    color: Colors.secondary,
    fontSize: 14,
    opacity: 0.8,
  },
  errorText: {
    color: Colors.red,
    fontSize: 14,
    fontWeight: 'bold',
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E04D4D30',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  redDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.red,
    marginRight: 6,
  },
  liveText: {
    color: Colors.red,
    fontSize: 12,
    fontWeight: 'bold',
  },
  controlsContainer: {
    marginBottom: 50,
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.purple,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.purple,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 10,
  },
  playIcon: {
    fontSize: 40,
    color: '#FFF',
    marginLeft: 5, // Play ikonu görsel olarak ortalamak için
  },
  channelListContainer: {
    width: '100%',
    flex: 1,
  },
  sectionTitle: {
    color: Colors.secondary,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 15,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  channelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.buttonBg,
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  selectedChannel: {
    backgroundColor: Colors.purple,
    borderColor: Colors.purple,
  },
  itemIcon: {
    fontSize: 24,
    marginRight: 15,
    width: 30,
    textAlign: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: '600',
  },
  itemDesc: {
    color: Colors.secondary,
    fontSize: 12,
  },
  selectedText: {
    color: '#FFF',
  },
  playingIcon: {
    fontSize: 16,
    color: '#FFF',
  },
  backgroundVideo: {
    height: 0,
    width: 0,
  },
});

export default RadioScreen;

