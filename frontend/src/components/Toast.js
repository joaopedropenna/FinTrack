import React, { useEffect, useRef, useState } from 'react';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '../context/FinanceContext';

const usarDriverNativo = Platform.OS !== 'web';

// Aviso rápido de confirmação ou erro, exibido acima da barra inferior.
export default function Toast() {
  const { toast } = useFinance();
  const opacidade = useRef(new Animated.Value(0)).current;
  const [exibido, setExibido] = useState(null);

  useEffect(() => {
    if (toast) {
      setExibido(toast);
      Animated.timing(opacidade, {
        toValue: 1,
        duration: 180,
        useNativeDriver: usarDriverNativo
      }).start();
    } else {
      Animated.timing(opacidade, {
        toValue: 0,
        duration: 180,
        useNativeDriver: usarDriverNativo
      }).start(() => setExibido(null));
    }
  }, [toast, opacidade]);

  if (!exibido) {
    return null;
  }

  const erro = exibido.tipo === 'erro';

  return (
    <Animated.View
      pointerEvents="none"
      style={[styles.container, { opacity: opacidade }]}
    >
      <View style={[styles.toast, erro ? styles.toastErro : styles.toastSucesso]}>
        <Ionicons
          name={erro ? 'alert-circle' : 'checkmark-circle'}
          size={20}
          color="#ffffff"
        />
        <Text style={styles.texto}>{exibido.mensagem}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 84,
    zIndex: 100,
    alignItems: 'center'
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 18,
    maxWidth: '100%'
  },
  toastSucesso: {
    backgroundColor: '#004590'
  },
  toastErro: {
    backgroundColor: '#c0392b'
  },
  texto: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 10,
    flexShrink: 1
  }
});
