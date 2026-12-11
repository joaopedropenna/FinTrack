import React, { useMemo, useState } from 'react';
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
import NotificacaoItem from '../components/NotificacaoItem';
import {
  converterValorDigitado,
  formatarDataHora,
  formatarMoeda,
  limparValorDigitado,
  rotuloDia
} from '../utils/formatadores';

const SUGESTOES_LIMITE = [20, 30, 50, 100];

const FILTROS_PAIS = [
  { id: 'todas', rotulo: 'Todas' },
  { id: 'nao-lidas', rotulo: 'Não lidas' },
  { id: 'aula', rotulo: 'Quizzes e Estudos' },
  { id: 'despesa', rotulo: 'Despesas' },
  { id: 'recompensa', rotulo: 'Recompensas' }
];

export default function PainelPaisScreen({ onBackToChild }) {
  const {
    limiteDiario,
    setLimiteDiario,
    aprovacoesPendentes,
    aprovarDespesa,
    negarDespesa,
    adicionarNotificacao,
    notificacoesPais,
    notificacoesPaisNaoLidas,
    marcarNotificacaoPaisLida,
    marcarNotificacoesPaisLidas,
    limparNotificacoesPaisLidas,
    mostrarToast
  } = useFinance();

  const [sheetAberto, setSheetAberto] = useState(false);
  const [novoLimite, setNovoLimite] = useState('');

  // Central de Notificações do Responsável (dropdown rápido + histórico completo)
  const [painelNotifAberto, setPainelNotifAberto] = useState(false);
  const [todasNotifAberto, setTodasNotifAberto] = useState(false);
  const [filtroNotif, setFiltroNotif] = useState('todas');

  const totalPendente = aprovacoesPendentes.reduce((acc, curr) => acc + curr.valor, 0);

  const recentesPais = useMemo(
    () => [...notificacoesPais].sort((a, b) => b.data - a.data).slice(0, 4),
    [notificacoesPais]
  );

  const notificacoesFiltradas = useMemo(() => {
    const ordenadas = [...notificacoesPais].sort((a, b) => b.data - a.data);
    if (filtroNotif === 'todas') return ordenadas;
    if (filtroNotif === 'nao-lidas') return ordenadas.filter(item => !item.lida);
    return ordenadas.filter(item => item.tipo === filtroNotif);
  }, [notificacoesPais, filtroNotif]);

  const gruposNotificacoes = useMemo(() => {
    const resultado = [];
    notificacoesFiltradas.forEach(item => {
      const rotulo = rotuloDia(item.data);
      const ultimo = resultado[resultado.length - 1];
      if (ultimo && ultimo.rotulo === rotulo) {
        ultimo.itens.push(item);
      } else {
        resultado.push({ rotulo, itens: [item] });
      }
    });
    return resultado;
  }, [notificacoesFiltradas]);

  const abrirItemNotificacaoPais = (item) => {
    marcarNotificacaoPaisLida(item.id);
  };

  const handleLimparLidasPais = () => {
    const qtd = notificacoesPais.filter(item => item.lida).length;
    if (qtd === 0) {
      mostrarToast('Não há notificações lidas para limpar.', 'erro');
      return;
    }
    limparNotificacoesPaisLidas();
    mostrarToast(`${qtd} notificações lidas removidas.`);
  };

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

        {/* HEADER COM BOTÃO DE VOLTAR E SINO DA CENTRAL DE NOTIFICAÇÕES DO RESPONSÁVEL */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={onBackToChild}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={20} color="#004590" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Painel do Responsável</Text>
          </View>

          <TouchableOpacity
            style={styles.bellButton}
            onPress={() => setPainelNotifAberto(prev => !prev)}
            activeOpacity={0.8}
            accessibilityLabel="Abrir central de notificações do responsável"
          >
            <Ionicons name="notifications-outline" size={21} color="#004590" />
            {notificacoesPaisNaoLidas > 0 ? (
              <View style={styles.notifBadge}>
                <Text style={styles.notifBadgeText}>
                  {notificacoesPaisNaoLidas > 9 ? '9+' : notificacoesPaisNaoLidas}
                </Text>
              </View>
            ) : null}
          </TouchableOpacity>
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

        {/* RESUMO DE ATIVIDADES E QUIZZES DO DEPENDENTE */}
        <View style={styles.estudosHeader}>
          <View style={styles.estudosTituloRow}>
            <Text style={styles.estudosTitle}>Atividades e Quizzes</Text>
            {notificacoesPaisNaoLidas > 0 ? (
              <View style={styles.estudosBadge}>
                <Text style={styles.estudosBadgeText}>{notificacoesPaisNaoLidas}</Text>
              </View>
            ) : null}
          </View>
          <TouchableOpacity
            onPress={() => setTodasNotifAberto(true)}
            activeOpacity={0.8}
          >
            <Text style={styles.marcarVistasText}>Ver central</Text>
          </TouchableOpacity>
        </View>

        {notificacoesPais.length === 0 ? (
          <View style={styles.estudosEmpty}>
            <Ionicons name="school-outline" size={26} color="#004590" />
            <Text style={styles.estudosEmptyText}>
              Quando o dependente responder ao mini-quiz de uma aula, o resultado aparecerá aqui e no sino de notificações acima.
            </Text>
          </View>
        ) : (
          recentesPais.map((aviso) => (
            <TouchableOpacity
              key={aviso.id}
              style={[styles.estudoCard, !aviso.lida && styles.estudoCardNaoLido]}
              onPress={() => marcarNotificacaoPaisLida(aviso.id)}
              activeOpacity={0.85}
            >
              <View
                style={[
                  styles.estudoIcone,
                  {
                    backgroundColor:
                      aviso.tipo === 'recompensa'
                        ? '#efe7ff'
                        : aviso.tipo === 'despesa'
                        ? '#fff1e3'
                        : '#e4f8ed'
                  }
                ]}
              >
                <Ionicons
                  name={
                    aviso.tipo === 'recompensa'
                      ? 'gift-outline'
                      : aviso.tipo === 'despesa'
                      ? 'cash-outline'
                      : 'school-outline'
                  }
                  size={20}
                  color={
                    aviso.tipo === 'recompensa'
                      ? '#7b3fe4'
                      : aviso.tipo === 'despesa'
                      ? '#f99032'
                      : '#2e9e6b'
                  }
                />
              </View>
              <View style={styles.estudoBody}>
                <View style={styles.estudoTopo}>
                  <Text style={styles.estudoTitulo}>{aviso.titulo}</Text>
                  {!aviso.lida ? (
                    <View style={styles.novoTag}>
                      <Text style={styles.novoTagText}>Novo</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.estudoMensagem}>{aviso.mensagem}</Text>
                <Text style={styles.estudoData}>{formatarDataHora(aviso.data)}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}

      </ScrollView>

      {/* CENTRAL DE NOTIFICAÇÕES DO RESPONSÁVEL (DROPDOWN RÁPIDO NO SINO) */}
      {painelNotifAberto ? (
        <View style={styles.overlay}>
          <TouchableOpacity
            style={styles.overlayBackdrop}
            activeOpacity={1}
            onPress={() => setPainelNotifAberto(false)}
          />
          <View style={styles.painel}>
            <View style={styles.painelHeader}>
              <Text style={styles.painelTitulo}>Notificações do Responsável</Text>
              {notificacoesPaisNaoLidas > 0 ? (
                <TouchableOpacity onPress={marcarNotificacoesPaisLidas}>
                  <Text style={styles.painelAcao}>Marcar como lidas</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {recentesPais.length === 0 ? (
              <Text style={styles.painelVazio}>
                Nenhuma notificação ainda. Assim que Léo responder um quiz ou enviar um pedido, aparecerá aqui.
              </Text>
            ) : (
              recentesPais.map(item => (
                <NotificacaoItem
                  key={item.id}
                  item={item}
                  compacto
                  onPress={(clicado) => {
                    abrirItemNotificacaoPais(clicado);
                  }}
                />
              ))
            )}

            <TouchableOpacity
              style={styles.painelVerTodas}
              onPress={() => {
                setPainelNotifAberto(false);
                setTodasNotifAberto(true);
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.painelVerTodasTexto}>Ver todas as notificações</Text>
              <Ionicons name="chevron-forward" size={16} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>
      ) : null}

      {/* TELA COMPLETA DA CENTRAL DE NOTIFICAÇÕES DO RESPONSÁVEL */}
      <Sheet
        visivel={todasNotifAberto}
        onClose={() => setTodasNotifAberto(false)}
        titulo="Central de Notificações"
        semBarra
      >
        <View style={styles.centralAcoes}>
          <TouchableOpacity
            style={[
              styles.centralAcaoBtn,
              notificacoesPaisNaoLidas === 0 && styles.centralAcaoDesativada
            ]}
            onPress={marcarNotificacoesPaisLidas}
            disabled={notificacoesPaisNaoLidas === 0}
            activeOpacity={0.8}
          >
            <Ionicons name="checkmark-done" size={15} color="#004590" />
            <Text style={styles.centralAcaoTexto}>Marcar todas como lidas</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.centralAcaoBtn}
            onPress={handleLimparLidasPais}
            activeOpacity={0.8}
          >
            <Ionicons name="trash-outline" size={15} color="#004590" />
            <Text style={styles.centralAcaoTexto}>Limpar lidas</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.centralFiltros}
          contentContainerStyle={{ paddingRight: 10 }}
        >
          {FILTROS_PAIS.map(f => (
            <TouchableOpacity
              key={f.id}
              style={[
                styles.centralChip,
                filtroNotif === f.id && styles.centralChipAtivo
              ]}
              onPress={() => setFiltroNotif(f.id)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.centralChipTexto,
                  filtroNotif === f.id && styles.centralChipTextoAtivo
                ]}
              >
                {f.rotulo}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {gruposNotificacoes.length === 0 ? (
          <View style={styles.centralVazio}>
            <Ionicons name="notifications-off-outline" size={38} color="#b4d6ef" />
            <Text style={styles.centralVazioTexto}>
              Nenhuma notificação encontrada neste filtro.
            </Text>
          </View>
        ) : (
          gruposNotificacoes.map(grupo => (
            <View key={grupo.rotulo} style={styles.centralGrupo}>
              <Text style={styles.centralGrupoTitulo}>{grupo.rotulo}</Text>
              {grupo.itens.map(item => (
                <NotificacaoItem
                  key={item.id}
                  item={item}
                  onPress={abrirItemNotificacaoPais}
                />
              ))}
            </View>
          ))
        )}
      </Sheet>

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
    justifyContent: 'space-between',
    marginBottom: 20
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 10
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#ceedff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#0c121a',
    flexShrink: 1
  },
  bellButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#ceedff',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative'
  },
  notifBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: '#f99032',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 1.5,
    borderColor: '#ffffff'
  },
  notifBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold'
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
  },
  estudosHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 12
  },
  estudosTituloRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  estudosTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  estudosBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#f99032',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginLeft: 8
  },
  estudosBadgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold'
  },
  marcarVistasText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#004590'
  },
  estudosEmpty: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f2faff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 20,
    padding: 16
  },
  estudosEmptyText: {
    flex: 1,
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 18,
    marginLeft: 12
  },
  estudoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#f8fcff',
    borderWidth: 1,
    borderColor: '#d8eaf8',
    borderRadius: 20,
    padding: 14,
    marginBottom: 10
  },
  estudoCardNaoLido: {
    backgroundColor: '#eef8ff',
    borderColor: '#9ed5fd'
  },
  estudoIcone: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  estudoBody: {
    flex: 1
  },
  estudoTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 3
  },
  estudoTitulo: {
    flex: 1,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a',
    marginRight: 8
  },
  novoTag: {
    backgroundColor: '#2e9e6b',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10
  },
  novoTagText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold'
  },
  estudoMensagem: {
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 18
  },
  estudoData: {
    fontSize: 11,
    color: '#6b7788',
    marginTop: 5
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 40
  },
  overlayBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(12, 18, 26, 0.45)'
  },
  painel: {
    position: 'absolute',
    top: 66,
    left: 14,
    right: 14,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    padding: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10
  },
  painelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 4
  },
  painelTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  painelAcao: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#004590'
  },
  painelVazio: {
    fontSize: 13,
    color: '#3e4858',
    textAlign: 'center',
    paddingVertical: 16,
    lineHeight: 19
  },
  painelVerTodas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#004590',
    height: 44,
    borderRadius: 22,
    marginTop: 4
  },
  painelVerTodasTexto: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    marginRight: 4
  },
  centralAcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 10
  },
  centralAcaoBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ceedff',
    paddingHorizontal: 11,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 6
  },
  centralAcaoDesativada: {
    opacity: 0.45
  },
  centralAcaoTexto: {
    color: '#004590',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 5
  },
  centralFiltros: {
    flexGrow: 0,
    marginBottom: 14
  },
  centralChip: {
    paddingHorizontal: 13,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#b4d6ef',
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    marginRight: 8
  },
  centralChipAtivo: {
    backgroundColor: '#004590',
    borderColor: '#004590'
  },
  centralChipTexto: {
    color: '#3e4858',
    fontSize: 12,
    fontWeight: '600'
  },
  centralChipTextoAtivo: {
    color: '#ffffff'
  },
  centralVazio: {
    alignItems: 'center',
    paddingVertical: 28
  },
  centralVazioTexto: {
    marginTop: 8,
    fontSize: 13,
    color: '#3e4858'
  },
  centralGrupo: {
    marginBottom: 6
  },
  centralGrupoTitulo: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#6b7788',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 8
  }
});
