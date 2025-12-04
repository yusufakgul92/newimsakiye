import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  FlatList,
  TouchableOpacity,
  Modal,
} from 'react-native';
import Video from 'react-native-video';
import { Colors } from '../constants/colors';
import { QuranService } from '../api/apiClient';

const QuranScreen = () => {
  const [loading, setLoading] = useState(true);
  const [surahs, setSurahs] = useState([]);
  const [selectedSurah, setSelectedSurah] = useState(null);
  const [surahDetail, setSurahDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [audioState, setAudioState] = useState({
    type: null, // 'arabic' | 'turkish'
    url: null,
    playing: false,
  });

  useEffect(() => {
    fetchSurahs();
  }, []);

  const fetchSurahs = async () => {
    try {
      const data = await QuranService.getSurahs();
      setSurahs(data);
    } catch (error) {
      console.error('Sureler yüklenirken hata:', error);
    } finally {
      setLoading(false);
    }
  };

  const openSurah = async (surah) => {
    setSelectedSurah(surah);
    setDetailLoading(true);
    setSurahDetail(null); // Önceki detayı temizle
    try {
      const data = await QuranService.getSurahDetail(surah.id);
      // Gelen veriyi kontrol et ve state'e at
      setSurahDetail(data);
    } catch (error) {
      console.error('Sure detayı yüklenirken hata:', error);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    setSelectedSurah(null);
    setSurahDetail(null);
    setAudioState({ type: null, url: null, playing: false });
  };

  const getArabicAudioUrl = (surahId) => {
    // Yaygın kullanılan bir kıraat kaynağı (Mishary Al Afasy murattal)
    // Sure numarası 3 haneli olacak şekilde pad'lenir: 001.mp3, 002.mp3 ...
    const id = String(surahId).padStart(3, '0');
    return `https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/${id}.mp3`;
  };

  const getTurkishAudioUrl = (surahId) => {
    // Buraya tercih ettiğiniz Türkçe meal ses kaynağının URL pattern'ini koyabilirsiniz.
    // Şimdilik örnek (kullanıcı kendi servisini eklemeli):
    const id = String(surahId).padStart(3, '0');
    return `https://example.com/turkish_quran/${id}.mp3`;
  };

  const toggleArabicAudio = () => {
    if (!selectedSurah) return;
    setAudioState((prev) => {
      if (prev.type === 'arabic' && prev.playing) {
        return { type: null, url: null, playing: false };
      }
      return {
        type: 'arabic',
        url: getArabicAudioUrl(selectedSurah.id),
        playing: true,
      };
    });
  };

  const toggleTurkishAudio = () => {
    if (!selectedSurah) return;
    setAudioState((prev) => {
      if (prev.type === 'turkish' && prev.playing) {
        return { type: null, url: null, playing: false };
      }
      return {
        type: 'turkish',
        url: getTurkishAudioUrl(selectedSurah.id),
        playing: true,
      };
    });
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
      <FlatList
        data={surahs}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={styles.surahItem} 
            onPress={() => openSurah(item)}
          >
            <View style={styles.numberContainer}>
                <Text style={styles.surahNumber}>{item.id}</Text>
            </View>
            <View style={styles.surahInfo}>
                <Text style={styles.surahName}>{item.name}</Text>
                <Text style={styles.surahMeta}>{item.verse_count} Ayet</Text>
            </View>
            <Text style={styles.surahArabic}>{item.name_original}</Text>
          </TouchableOpacity>
        )}
      />

      {/* Sure Detay Modalı */}
      <Modal
        visible={!!selectedSurah}
        animationType="slide"
        onRequestClose={closeDetail}
      >
        <SafeAreaView style={styles.modalContainer}>
            <View style={styles.modalHeader}>
                <TouchableOpacity onPress={closeDetail} style={styles.closeButton}>
                    <Text style={styles.closeButtonText}>{'< Geri'}</Text>
                </TouchableOpacity>
                <Text style={styles.modalTitle}>{selectedSurah?.name}</Text>
                <View style={{ width: 40 }} /> 
            </View>

            {/* Ses Kontrolleri */}
            {selectedSurah && (
              <View style={styles.audioRow}>
                <TouchableOpacity
                  style={[
                    styles.audioButton,
                    audioState.type === 'arabic' && audioState.playing && styles.audioButtonActive,
                  ]}
                  onPress={toggleArabicAudio}
                >
                  <Text style={styles.audioButtonText}>
                    {audioState.type === 'arabic' && audioState.playing
                      ? 'Arapça Durdur'
                      : 'Arapça Oku'}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.audioButton,
                    audioState.type === 'turkish' && audioState.playing && styles.audioButtonActive,
                  ]}
                  onPress={toggleTurkishAudio}
                >
                  <Text style={styles.audioButtonText}>
                    {audioState.type === 'turkish' && audioState.playing
                      ? 'Türkçe Durdur'
                      : 'Türkçe Oku'}
                  </Text>
                </TouchableOpacity>
              </View>
            )}

            {detailLoading ? (
                <View style={styles.loadingContainer}>
                    <ActivityIndicator size="large" color={Colors.accent} />
                </View>
            ) : (
                <FlatList
                    data={surahDetail?.verses || []}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.versesList}
                    renderItem={({ item }) => (
                        <View style={styles.verseItem}>
                            <View style={styles.verseHeader}>
                                <Text style={styles.verseNumber}>{item.verse_number}. Ayet</Text>
                            </View>
                            {/* Arapça Metin (Farklı alan isimlerini kontrol et) */}
                            <Text style={styles.arabicText}>
                                {item.text || item.verse || item.content_original || ''}
                            </Text>
                            
                            {/* Türkçe Meal */}
                            <Text style={styles.translationText}>
                                {item.translation?.text || item.translation || ''}
                            </Text>
                        </View>
                    )}
                    ListHeaderComponent={() => (
                         // Besmele (Fatiha ve Tevbe hariç)
                         (selectedSurah?.id !== 1 && selectedSurah?.id !== 9) && (
                             <View style={styles.basmalaContainer}>
                                 <Text style={styles.basmalaText}>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</Text>
                             </View>
                         )
                    )}
                />
            )}

            {/* Gizli ses oynatıcı */}
            {audioState.url && (
              <Video
                source={{ uri: audioState.url }}
                paused={!audioState.playing}
                audioOnly
                playInBackground
                playWhenInactive
                onError={(e) => {
                  if (__DEV__) {
                    console.warn('Quran audio error:', e);
                  }
                  setAudioState({ type: null, url: null, playing: false });
                }}
                onEnd={() =>
                  setAudioState((prev) => ({ ...prev, playing: false }))
                }
                style={styles.hiddenAudio}
              />
            )}
        </SafeAreaView>
      </Modal>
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
  listContent: {
    padding: 15,
  },
  surahItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.buttonBg,
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
  },
  numberContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ffffff10',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  surahNumber: {
    color: Colors.secondary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  surahInfo: {
    flex: 1,
  },
  surahName: {
    color: Colors.primary,
    fontSize: 16,
    fontWeight: 'bold',
  },
  surahMeta: {
    color: Colors.secondary,
    fontSize: 12,
  },
  surahArabic: {
    color: Colors.accent,
    fontSize: 20,
  },
  
  // Modal Stilleri
  modalContainer: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
  },
  closeButton: {
    padding: 10,
  },
  closeButtonText: {
    color: Colors.secondary,
    fontSize: 16,
  },
  modalTitle: {
    color: Colors.primary,
    fontSize: 18,
    fontWeight: 'bold',
  },
  versesList: {
    padding: 20,
    paddingBottom: 40,
  },
  verseItem: {
    marginBottom: 30,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
    paddingBottom: 20,
  },
  verseHeader: {
    marginBottom: 15,
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
  verseNumber: {
    color: Colors.secondary,
    fontSize: 12,
    opacity: 0.8,
    backgroundColor: '#ffffff10',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  arabicText: {
    color: Colors.primary,
    fontSize: 28, // Daha büyük font
    textAlign: 'right',
    lineHeight: 48, // Satır aralığı artırıldı
    marginBottom: 20,
    writingDirection: 'rtl', // Sağdan sola yazım
  },
  translationText: {
    color: Colors.secondary,
    fontSize: 16,
    lineHeight: 26,
  },
  basmalaContainer: {
    alignItems: 'center',
    marginBottom: 30,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
  },
  basmalaText: {
    color: Colors.primary,
    fontSize: 28,
  },
  audioRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ffffff10',
  },
  audioButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#ffffff10',
  },
  audioButtonActive: {
    backgroundColor: Colors.blue,
  },
  audioButtonText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  hiddenAudio: {
    height: 0,
    width: 0,
  },
});

export default QuranScreen;
