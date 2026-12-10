import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  TextInput
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { Ionicons } from '@expo/vector-icons';
import Sheet from '../components/Sheet';
import {
  converterValorDigitado,
  formatarMoeda,
  limparValorDigitado
} from '../utils/formatadores';

const SUGESTOES_LIMITE = [20, 30, 50, 100];

export default function PainelPaisScreen({ onBackToChild }) {
  const {
    limiteDiario,
    setLimiteDiario,
    aprovacoesPendentes,
    aprovarDespesa,
    negarDespesa,
    adicionarNotificacao,
    mostrarToast
  } = useFinance();

  const [sheetAberto, setSheetAberto] = useState(false);
  const [novoLimite, setNovoLimite] = useState('');

  const totalPendente = aprovacoesPendentes.reduce((acc, curr) => acc + curr.valor, 0);

  const handleAjustarLimites = () => {
    setNovoLimite(limiteDiario.toFixed(2).replace('.', ','));
    setSheetAberto(true);
  };

  const salvarLimite = () => {
    const val = converterValorDigitado(novoLimite);

    if (!Number.isFinite(val) || val < 0) {
      mostrarToast('Informe um valor válido para o limite diário.', 'erro');
      return;
    }

    setLimiteDiario(val);
    setSheetAberto(false);
    adicionarNotificacao({
      tipo: 'sistema',
      titulo: 'Limite diário atualizado',
      mensagem: `Seus responsáveis ajustaram seu limite diário para ${formatarMoeda(val)}.`
    });
    mostrarToast(`Limite diário atualizado para ${formatarMoeda(val)}.`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* HEADER COM BOTÃO DE VOLTAR AO APP DO FILHO */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={onBackToChild}
            activeOpacity={0.8}
          >
            <Ionicons name="arrow-back" size={20} color="#004590" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Painel do Responsável</Text>
        </View>

        {/* CARD VALOR TOTAL PENDENTE */}
        <View style={styles.valueCard}>
          <Text style={styles.valueLabel}>Valor</Text>
          <Text style={styles.valueAmount}>
            R$ {totalPendente.toFixed(2).replace('.', ',')}
          </Text>
          <Text style={styles.limitLabel}>
            Limite diário: R$ {limiteDiario.toFixed(2).replace('.', ',')}
          </Text>
        </View>

        {/* TÍTULO DA SEÇÃO */}
        <Text style={styles.sectionTitle}>Aprovações Pendentes</Text>

        {aprovacoesPendentes.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="checkmark-circle-outline" size={44} color="#33bc55" />
            <Text style={styles.emptyText}>Todas as despesas foram avaliadas!</Text>
          </View>
        ) : (
          aprovacoesPendentes.map((item) => (
            <View key={item.id} style={styles.itemWrapper}>
              
              {/* CARD PÍLULA AZUL CLARA DO GASTO */}
              <View style={styles.itemPill}>
                <Text style={styles.itemText}>
                  {item.icone || '🏷️'} {item.descricao} - R${' '}
                  {item.valor.toFixed(2).replace('.', ',')}
                </Text>
              </View>

              {/* BOTÕES LADO A LADO: APROVAR E NEGAR */}
              <View style={styles.actionsRow}>
                <TouchableOpacity
                  style={styles.approveButton}
                  onPress={() => aprovarDespesa(item.id)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.buttonText}>Aprovar</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.denyButton}
                  onPress={() => negarDespesa(item.id)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.buttonText}>Negar</Text>
                </TouchableOpacity>
              </View>

            </View>
          ))
        )}

        {/* BOTÃO AJUSTAR LIMITES */}
        <TouchableOpacity
          style={styles.adjustButton}
          onPress={handleAjustarLimites}
          activeOpacity={0.85}
        >
          <Text style={styles.adjustButtonText}>Ajustar Limites</Text>
        </TouchableOpacity>

      </ScrollView>

      <Sheet
        visivel={sheetAberto}
        onClose={() => setSheetAberto(false)}
        titulo="Ajustar limite diário"
        semBarra
      >
        <Text style={styles.sheetInfo}>
          Defina o valor máximo diário sugerido para os gastos do dependente (R$).
        </Text>
        <TextInput
          style={styles.sheetInput}
          value={novoLimite}
          onChangeText={(t) => setNovoLimite(limparValorDigitado(t))}
          placeholder="0,00"
          placeholderTextColor="#8a97a8"
          keyboardType="decimal-pad"
        />
        <View style={styles.chipsLinha}>
          {SUGESTOES_LIMITE.map(v => (
            <TouchableOpacity
              key={v}
              style={styles.chip}
              onPress={() => setNovoLimite(v.toFixed(2).replace('.', ','))}
              activeOpacity={0.8}
            >
              <Text style={styles.chipTexto}>R$ {v}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity style={styles.adjustButton} onPress={salvarLimite} activeOpacity={0.85}>
          <Text style={styles.adjustButtonText}>Salvar limite</Text>
        </TouchableOpacity>
      </Sheet>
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
    paddingTop: 16,
    paddingBottom: 60
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ceedff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  valueCard: {
    backgroundColor: '#004590',
    borderRadius: 36,
    paddingVertical: 24,
    alignItems: 'center',
    marginBottom: 24
  },
  valueLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 13,
    fontWeight: 'bold'
  },
  valueAmount: {
    color: '#ffffff',
    fontSize: 36,
    fontWeight: 'bold',
    marginVertical: 4,
    letterSpacing: -0.5
  },
  limitLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0c121a',
    textAlign: 'center',
    marginBottom: 18
  },
  emptyContainer: {
    backgroundColor: '#ceedff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20
  },
  emptyText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#004590',
    marginTop: 8
  },
  itemWrapper: {
    marginBottom: 22
  },
  itemPill: {
    backgroundColor: '#ceedff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 28,
    height: 54,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10
  },
  itemText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between'
  },
  approveButton: {
    width: '48%',
    height: 54,
    backgroundColor: '#33bc55',
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center'
  },
  denyButton: {
    width: '48%',
    height: 54,
    backgroundColor: '#d92f32',
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center'
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  adjustButton: {
    backgroundColor: '#004590',
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 10
  },
  adjustButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  sheetInfo: {
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 19,
    marginBottom: 12
  },
  sheetInput: {
    height: 48,
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 16,
    color: '#0c121a',
    backgroundColor: '#f8fcff'
  },
  chipsLinha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 10,
    marginBottom: 8
  },
  chip: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ceedff',
    justifyContent: 'center',
    marginRight: 8,
    marginBottom: 6
  },
  chipTexto: {
    color: '#004590',
    fontSize: 13,
    fontWeight: 'bold'
  }
});
