import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export default function ScreenHeader({ titulo, subtitulo, onBack, direita }) {
  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        {onBack ? (
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBack}
            activeOpacity={0.8}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
          >
            <Ionicons name="arrow-back" size={20} color="#004590" />
          </TouchableOpacity>
        ) : null}
        <Text style={styles.title} numberOfLines={1}>{titulo}</Text>
        {direita ? <View style={styles.right}>{direita}</View> : null}
      </View>
      {subtitulo ? <Text style={styles.subtitle}>{subtitulo}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 18
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ceedff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14
  },
  title: {
    flex: 1,
    fontSize: 21,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  right: {
    marginLeft: 10
  },
  subtitle: {
    fontSize: 14,
    color: '#3e4858',
    lineHeight: 20,
    marginTop: 8
  }
});
