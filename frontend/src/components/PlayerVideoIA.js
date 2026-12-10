import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  Linking
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

// Player nativo de vídeo (.mp4) exclusivo da seção "Aprender Finanças" (tela inicial).
export default function PlayerVideoIA({ video, onConcluir }) {
  if (!video?.arquivoVideo) {
    return null;
  }

  if (Platform.OS === 'web') {
    return (
      <View style={styles.videoRealBox}>
        {React.createElement('video', {
          key: `${video.id}-${video.arquivoVideo}`,
          src: video.arquivoVideo,
          poster: video.poster || undefined,
          controls: true,
          autoPlay: true,
          playsInline: true,
          preload: 'auto',
          onEnded: () => onConcluir && onConcluir(),
          style: {
            width: '100%',
            borderRadius: 18,
            backgroundColor: '#061c3e',
            display: 'block',
            maxHeight: 245,
            outline: 'none'
          }
        })}
      </View>
    );
  }

  return (
    <TouchableOpacity
      style={styles.abrirExterno}
      onPress={() => Linking.openURL(video.arquivoVideo).catch(() => {})}
      activeOpacity={0.85}
    >
      <Ionicons name="play-circle" size={32} color="#ffffff" />
      <Text style={styles.abrirExternoTexto}>Reproduzir vídeo ({video.duracao})</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  videoRealBox: {
    borderRadius: 18,
    overflow: 'hidden',
    backgroundColor: '#061c3e',
    marginBottom: 8
  },
  abrirExterno: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#004590',
    height: 64,
    borderRadius: 18,
    marginBottom: 8
  },
  abrirExternoTexto: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 10
  }
});
