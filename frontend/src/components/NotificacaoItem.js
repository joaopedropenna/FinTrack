import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { formatarDataHora, tempoRelativo } from '../utils/formatadores';

export const TIPOS_NOTIFICACAO = {
  despesa: { icone: 'cash-outline', cor: '#f99032', fundo: '#fff1e3', rotulo: 'Despesas' },
  meta: { icone: 'flag-outline', cor: '#004590', fundo: '#ceedff', rotulo: 'Metas' },
  aula: { icone: 'play-circle-outline', cor: '#2b88c0', fundo: '#ddf2ff', rotulo: 'Aprender' },
  ofensiva: { icone: 'flame-outline', cor: '#e8590c', fundo: '#ffe8d6', rotulo: 'Ofensiva' },
  recompensa: { icone: 'gift-outline', cor: '#7b3fe4', fundo: '#efe7ff', rotulo: 'Recompensas' },
  sistema: { icone: 'information-circle-outline', cor: '#3e4858', fundo: '#eef1f5', rotulo: 'Sistema' }
};

export default function NotificacaoItem({ item, onPress, compacto = false }) {
  const tipo = TIPOS_NOTIFICACAO[item.tipo] || TIPOS_NOTIFICACAO.sistema;

  return (
    <TouchableOpacity
      style={[styles.item, !item.lida && styles.itemNaoLido, compacto && styles.itemCompacto]}
      onPress={() => onPress && onPress(item)}
      activeOpacity={0.8}
    >
      <View style={[styles.icone, { backgroundColor: tipo.fundo }]}>
        <Ionicons name={tipo.icone} size={20} color={tipo.cor} />
      </View>
      <View style={styles.conteudo}>
        <View style={styles.linhaTitulo}>
          <Text style={styles.titulo} numberOfLines={1}>{item.titulo}</Text>
          {!item.lida ? <View style={styles.ponto} /> : null}
        </View>
        <Text style={styles.mensagem} numberOfLines={compacto ? 2 : 4}>{item.mensagem}</Text>
        <Text style={styles.data}>
          {compacto ? tempoRelativo(item.data) : formatarDataHora(item.data)}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  item: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e8f4fd',
    borderRadius: 18,
    padding: 12,
    marginBottom: 10
  },
  itemNaoLido: {
    backgroundColor: '#f2faff',
    borderColor: '#b4d6ef'
  },
  itemCompacto: {
    marginBottom: 8
  },
  icone: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  conteudo: {
    flex: 1
  },
  linhaTitulo: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  titulo: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  ponto: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#f99032',
    marginLeft: 8
  },
  mensagem: {
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 18,
    marginTop: 2
  },
  data: {
    fontSize: 11,
    color: '#6b7788',
    marginTop: 6
  }
});
