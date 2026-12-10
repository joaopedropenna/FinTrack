import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Switch
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '../context/FinanceContext';
import ScreenHeader from '../components/ScreenHeader';
import NotificacaoItem, { TIPOS_NOTIFICACAO } from '../components/NotificacaoItem';
import { rotuloDia } from '../utils/formatadores';

const FILTROS = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'nao-lidas', rotulo: 'Não lidas' },
  { id: 'despesa', rotulo: 'Despesas' },
  { id: 'meta', rotulo: 'Metas' },
  { id: 'aula', rotulo: 'Aprender' },
  { id: 'ofensiva', rotulo: 'Ofensiva' }
];

export default function NotificacoesScreen({ onNavigate, onBack }) {
  const {
    notificacoes,
    notificacoesNaoLidas,
    marcarNotificacaoLida,
    marcarTodasNotificacoesLidas,
    limparNotificacoesLidas,
    preferenciasNotificacao,
    atualizarPreferenciaNotificacao,
    mostrarToast
  } = useFinance();

  const [filtro, setFiltro] = useState('todas');

  const ordenadas = useMemo(
    () => [...notificacoes].sort((a, b) => b.data - a.data),
    [notificacoes]
  );

  const filtradas = useMemo(() => {
    if (filtro === 'todas') return ordenadas;
    if (filtro === 'nao-lidas') return ordenadas.filter(item => !item.lida);
    return ordenadas.filter(item => item.tipo === filtro);
  }, [ordenadas, filtro]);

  // Agrupa por dia (Hoje, Ontem ou data) mantendo a ordem cronológica.
  const grupos = useMemo(() => {
    const resultado = [];

    filtradas.forEach(item => {
      const rotulo = rotuloDia(item.data);
      const ultimo = resultado[resultado.length - 1];

      if (ultimo && ultimo.rotulo === rotulo) {
        ultimo.itens.push(item);
      } else {
        resultado.push({ rotulo, itens: [item] });
      }
    });

    return resultado;
  }, [filtradas]);

  const abrirNotificacao = (item) => {
    marcarNotificacaoLida(item.id);

    if (item.destino) {
      onNavigate(item.destino);
    }
  };

  const limpar = () => {
    const quantidade = notificacoes.filter(item => item.lida).length;

    if (quantidade === 0) {
      mostrarToast('Não há notificações lidas para limpar.', 'erro');
      return;
    }

    limparNotificacoesLidas();
    mostrarToast(`${quantidade} notificações lidas removidas.`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        <ScreenHeader
          titulo="Notificações"
          subtitulo={
            notificacoesNaoLidas > 0
              ? `Você tem ${notificacoesNaoLidas} ${notificacoesNaoLidas === 1 ? 'notificação não lida' : 'notificações não lidas'}.`
              : 'Você está em dia com tudo.'
          }
          onBack={onBack}
        />

        {/* AÇÕES */}
        <View style={styles.acoes}>
          <TouchableOpacity
            style={[styles.acaoBotao, notificacoesNaoLidas === 0 && styles.acaoDesativada]}
            onPress={marcarTodasNotificacoesLidas}
            disabled={notificacoesNaoLidas === 0}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-done" size={16} color="#004590" />
            <Text style={styles.acaoTexto}>Marcar todas como lidas</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.acaoBotao} onPress={limpar} activeOpacity={0.8}>
            <Ionicons name="trash-outline" size={16} color="#004590" />
            <Text style={styles.acaoTexto}>Limpar lidas</Text>
          </TouchableOpacity>
        </View>

        {/* FILTROS */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtros}
          contentContainerStyle={styles.filtrosConteudo}
        >
          {FILTROS.map(item => (
            <TouchableOpacity
              key={item.id}
              style={[styles.chip, filtro === item.id && styles.chipAtivo]}
              onPress={() => setFiltro(item.id)}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipTexto, filtro === item.id && styles.chipTextoAtivo]}>
                {item.rotulo}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* LISTA AGRUPADA POR DATA */}
        {grupos.length === 0 ? (
          <View style={styles.vazio}>
            <Ionicons name="notifications-off-outline" size={40} color="#b4d6ef" />
            <Text style={styles.vazioTexto}>Nenhuma notificação neste filtro.</Text>
          </View>
        ) : (
          grupos.map(grupo => (
            <View key={grupo.rotulo} style={styles.grupo}>
              <Text style={styles.grupoTitulo}>{grupo.rotulo}</Text>
              {grupo.itens.map(item => (
                <NotificacaoItem key={item.id} item={item} onPress={abrirNotificacao} />
              ))}
            </View>
          ))
        )}

        {/* PREFERÊNCIAS */}
        <View style={styles.preferencias}>
          <Text style={styles.preferenciasTitulo}>Quais avisos você quer receber?</Text>
          {Object.keys(TIPOS_NOTIFICACAO).map(tipo => {
            const info = TIPOS_NOTIFICACAO[tipo];

            return (
              <View key={tipo} style={styles.preferenciaLinha}>
                <View style={[styles.preferenciaIcone, { backgroundColor: info.fundo }]}>
                  <Ionicons name={info.icone} size={18} color={info.cor} />
                </View>
                <Text style={styles.preferenciaTexto}>{info.rotulo}</Text>
                <Switch
                  value={preferenciasNotificacao[tipo] !== false}
                  onValueChange={(valor) => atualizarPreferenciaNotificacao(tipo, valor)}
                  trackColor={{ false: '#d5dde6', true: '#9ed5fd' }}
                  thumbColor={preferenciasNotificacao[tipo] !== false ? '#004590' : '#f4f6f8'}
                />
              </View>
            );
          })}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff'
  },
  container: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 110
  },
  acoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 12
  },
  acaoBotao: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ceedff',
    paddingHorizontal: 12,
    height: 34,
    borderRadius: 17,
    marginRight: 8,
    marginBottom: 6
  },
  acaoDesativada: {
    opacity: 0.45
  },
  acaoTexto: {
    color: '#004590',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 6
  },
  filtros: {
    marginBottom: 14,
    flexGrow: 0
  },
  filtrosConteudo: {
    paddingRight: 10
  },
  chip: {
    paddingHorizontal: 14,
    height: 34,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: '#b4d6ef',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    marginRight: 8
  },
  chipAtivo: {
    backgroundColor: '#004590',
    borderColor: '#004590'
  },
  chipTexto: {
    color: '#3e4858',
    fontSize: 13,
    fontWeight: '600'
  },
  chipTextoAtivo: {
    color: '#ffffff'
  },
  grupo: {
    marginBottom: 6
  },
  grupoTitulo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#6b7788',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8
  },
  vazio: {
    alignItems: 'center',
    paddingVertical: 36
  },
  vazioTexto: {
    marginTop: 10,
    fontSize: 14,
    color: '#3e4858'
  },
  preferencias: {
    marginTop: 18,
    backgroundColor: '#f2faff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 24,
    padding: 16
  },
  preferenciasTitulo: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0c121a',
    marginBottom: 10
  },
  preferenciaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6
  },
  preferenciaIcone: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  preferenciaTexto: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#0c121a'
  }
});
