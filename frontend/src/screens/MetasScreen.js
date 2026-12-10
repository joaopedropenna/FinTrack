import React, { useEffect, useState } from 'react';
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
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import Sheet from '../components/Sheet';
import {
  converterValorDigitado,
  formatarMoeda,
  limparValorDigitado
} from '../utils/formatadores';

const ICONES = ['gamepad', 'bicycle', 'mobile-alt', 'headphones', 'tshirt', 'gift', 'plane', 'graduation-cap'];
const CORES = ['#004590', '#2b88c0', '#f99032', '#2e9e6b', '#7b3fe4'];
const VALORES_RAPIDOS = [5, 10, 20];
const VALOR_SEMANAL_EXEMPLO = 10;

export default function MetasScreen({ onNavigate, params }) {
  const {
    metas,
    saldo,
    criarMeta,
    guardarNaMeta,
    removerMeta,
    mostrarToast
  } = useFinance();

  // Nova meta
  const [novaAberta, setNovaAberta] = useState(false);
  const [titulo, setTitulo] = useState('');
  const [valorTotal, setValorTotal] = useState('');
  const [icone, setIcone] = useState(ICONES[0]);
  const [cor, setCor] = useState(CORES[0]);
  const [erroNova, setErroNova] = useState('');

  // Guardar dinheiro
  const [metaGuardar, setMetaGuardar] = useState(null);
  const [valorGuardar, setValorGuardar] = useState('');
  const [erroGuardar, setErroGuardar] = useState('');

  // Excluir
  const [metaExcluir, setMetaExcluir] = useState(null);

  useEffect(() => {
    if (params && params.abrirNovaMeta) {
      setNovaAberta(true);
    }
  }, [params]);

  const totalGuardado = metas.reduce((soma, meta) => soma + meta.valorAtual, 0);
  const totalObjetivos = metas.reduce((soma, meta) => soma + meta.valorTotal, 0);
  const progressoGeral = totalObjetivos > 0 ? Math.round((totalGuardado / totalObjetivos) * 100) : 0;
  const concluidas = metas.filter(meta => meta.valorAtual >= meta.valorTotal).length;

  const fecharNova = () => {
    setNovaAberta(false);
    setErroNova('');
  };

  const salvarNova = () => {
    const nome = titulo.trim();
    const valor = converterValorDigitado(valorTotal);

    if (nome.length < 3) {
      setErroNova('Dê um nome para a meta com pelo menos 3 letras.');
      return;
    }

    if (!Number.isFinite(valor) || valor <= 0) {
      setErroNova('Informe quanto a meta custa (maior que zero).');
      return;
    }

    if (valor > 99999) {
      setErroNova('O valor máximo de uma meta é R$ 99.999,00.');
      return;
    }

    criarMeta({ titulo: nome, valorTotal: valor, icone, cor });
    setTitulo('');
    setValorTotal('');
    setIcone(ICONES[0]);
    setCor(CORES[0]);
    setErroNova('');
    setNovaAberta(false);
    mostrarToast(`Meta "${nome}" criada!`);
  };

  const abrirGuardar = (meta) => {
    setMetaGuardar(meta);
    setValorGuardar('');
    setErroGuardar('');
  };

  const fecharGuardar = () => {
    setMetaGuardar(null);
    setValorGuardar('');
    setErroGuardar('');
  };

  const confirmarGuardar = () => {
    const resultado = guardarNaMeta(metaGuardar.id, converterValorDigitado(valorGuardar));

    if (!resultado.ok) {
      setErroGuardar(resultado.erro);
      return;
    }

    const titulo = metaGuardar.titulo;
    fecharGuardar();

    if (resultado.concluida) {
      mostrarToast(`Meta "${titulo}" conquistada! +50 pontos.`);
    } else {
      mostrarToast(`${formatarMoeda(resultado.guardado)} guardados em "${titulo}".`);
    }
  };

  const confirmarExcluir = () => {
    const removida = removerMeta(metaExcluir.id);
    setMetaExcluir(null);

    if (removida) {
      mostrarToast(
        removida.valorAtual > 0
          ? `Meta excluída. ${formatarMoeda(removida.valorAtual)} voltaram para o seu saldo.`
          : 'Meta excluída.'
      );
    }
  };

  const faltaGuardar = metaGuardar ? Math.max(0, metaGuardar.valorTotal - metaGuardar.valorAtual) : 0;
  const maximoGuardar = Math.min(faltaGuardar, saldo);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* HEADER */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Minhas Metas</Text>
          <TouchableOpacity
            style={styles.newGoalButton}
            onPress={() => setNovaAberta(true)}
            activeOpacity={0.8}
          >
            <Ionicons name="add" size={16} color="#002a67" />
            <Text style={styles.newGoalText}>Nova meta</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.subtitle}>
          Acompanhe o progresso das suas conquistas e aprenda a poupar para o que você realmente quer!
        </Text>

        {/* RESUMO GERAL */}
        {metas.length > 0 ? (
          <View style={styles.resumoCard}>
            <View style={styles.resumoTopo}>
              <View>
                <Text style={styles.resumoRotulo}>Total guardado</Text>
                <Text style={styles.resumoValor}>{formatarMoeda(totalGuardado)}</Text>
                <Text style={styles.resumoSub}>de {formatarMoeda(totalObjetivos)} em objetivos</Text>
              </View>
              <View style={styles.resumoSelo}>
                <Text style={styles.resumoSeloNumero}>{concluidas}/{metas.length}</Text>
                <Text style={styles.resumoSeloTexto}>concluídas</Text>
              </View>
            </View>
            <View style={styles.resumoTrilha}>
              <View style={[styles.resumoPreenchido, { width: `${progressoGeral}%` }]} />
            </View>
          </View>
        ) : null}

        {/* LISTA DE METAS */}
        {metas.length === 0 ? (
          <View style={styles.vazio}>
            <FontAwesome5 name="piggy-bank" size={36} color="#b4d6ef" />
            <Text style={styles.vazioTitulo}>Nenhuma meta por aqui</Text>
            <Text style={styles.vazioTexto}>
              Crie sua primeira meta e comece a guardar dinheiro para o seu sonho.
            </Text>
          </View>
        ) : null}

        {metas.map((meta) => {
          const falta = Math.max(0, meta.valorTotal - meta.valorAtual);
          const concluida = falta <= 0;
          const semanas = Math.ceil(falta / VALOR_SEMANAL_EXEMPLO);

          return (
            <View key={meta.id} style={[styles.goalCard, concluida && styles.goalCardConcluida]}>
              <View style={styles.goalRow}>
                <View style={[styles.goalIconContainer, { backgroundColor: meta.cor }]}>
                  <FontAwesome5 name={meta.icone || 'bullseye'} size={20} color="#ffffff" />
                </View>
                <View style={styles.goalInfo}>
                  <Text style={styles.goalTitle}>{meta.titulo}</Text>
                  <Text style={styles.goalValues}>
                    {formatarMoeda(meta.valorAtual)} de {formatarMoeda(meta.valorTotal)}
                  </Text>
                </View>
                <Text style={[styles.goalPercent, { color: meta.cor }]}>
                  {meta.porcentagem}%
                </Text>
              </View>

              {/* Barra de Progresso */}
              <View style={styles.progressBarTrack}>
                <View
                  style={[
                    styles.progressBarFill,
                    { width: `${meta.porcentagem}%`, backgroundColor: meta.cor }
                  ]}
                />
              </View>

              {concluida ? (
                <View style={styles.concluidaLinha}>
                  <Ionicons name="trophy" size={18} color="#2e9e6b" />
                  <Text style={styles.concluidaTexto}>Meta conquistada! Parabéns!</Text>
                </View>
              ) : (
                <Text style={styles.previsao}>
                  Faltam {formatarMoeda(falta)}. Guardando {formatarMoeda(VALOR_SEMANAL_EXEMPLO)} por semana,
                  você chega lá em {semanas} {semanas === 1 ? 'semana' : 'semanas'}.
                </Text>
              )}

              <View style={styles.acoesLinha}>
                {!concluida ? (
                  <TouchableOpacity
                    style={[styles.guardarBotao, { backgroundColor: meta.cor }]}
                    onPress={() => abrirGuardar(meta)}
                    activeOpacity={0.85}
                  >
                    <FontAwesome5 name="piggy-bank" size={14} color="#ffffff" />
                    <Text style={styles.guardarTexto}>Guardar dinheiro</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={{ flex: 1 }} />
                )}
                <TouchableOpacity
                  style={styles.excluirBotao}
                  onPress={() => setMetaExcluir(meta)}
                  activeOpacity={0.85}
                  accessibilityLabel={`Excluir meta ${meta.titulo}`}
                >
                  <Ionicons name="trash-outline" size={18} color="#c0392b" />
                </TouchableOpacity>
              </View>
            </View>
          );
        })}

        {/* CARD INFORMATIVO */}
        <View style={styles.tipCard}>
          <Ionicons name="bulb-outline" size={24} color="#004590" />
          <View style={styles.tipContent}>
            <Text style={styles.tipTitle}>Como atingir sua meta mais rápido?</Text>
            <Text style={styles.tipText}>
              Evite gastos por impulso em lanches ou jogos e reserve sua mesada toda semana!
              Ao completar uma meta você ganha 50 pontos.
            </Text>
          </View>
        </View>

      </ScrollView>

      {/* NOVA META */}
      <Sheet visivel={novaAberta} onClose={fecharNova} titulo="Nova meta">
        <Text style={styles.rotuloCampo}>Qual é o seu objetivo?</Text>
        <TextInput
          style={styles.campo}
          value={titulo}
          onChangeText={setTitulo}
          placeholder="Ex.: Tênis novo"
          placeholderTextColor="#8a97a8"
          maxLength={40}
        />

        <Text style={styles.rotuloCampo}>Quanto custa? (R$)</Text>
        <TextInput
          style={styles.campo}
          value={valorTotal}
          onChangeText={(texto) => setValorTotal(limparValorDigitado(texto))}
          placeholder="0,00"
          placeholderTextColor="#8a97a8"
          keyboardType="decimal-pad"
        />

        <Text style={styles.rotuloCampo}>Escolha um ícone</Text>
        <View style={styles.opcoesLinha}>
          {ICONES.map(nome => (
            <TouchableOpacity
              key={nome}
              style={[styles.iconeOpcao, icone === nome && { borderColor: cor, backgroundColor: '#ceedff' }]}
              onPress={() => setIcone(nome)}
              activeOpacity={0.8}
            >
              <FontAwesome5 name={nome} size={18} color={icone === nome ? cor : '#6b7788'} />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.rotuloCampo}>Escolha uma cor</Text>
        <View style={styles.opcoesLinha}>
          {CORES.map(valor => (
            <TouchableOpacity
              key={valor}
              style={[styles.corOpcao, { backgroundColor: valor }, cor === valor && styles.corSelecionada]}
              onPress={() => setCor(valor)}
              activeOpacity={0.8}
            >
              {cor === valor ? <Ionicons name="checkmark" size={18} color="#ffffff" /> : null}
            </TouchableOpacity>
          ))}
        </View>

        {/* Pré-visualização */}
        <View style={styles.previa}>
          <View style={[styles.previaIcone, { backgroundColor: cor }]}>
            <FontAwesome5 name={icone} size={16} color="#ffffff" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.previaTitulo} numberOfLines={1}>
              {titulo.trim() || 'Nome da meta'}
            </Text>
            <Text style={styles.previaValor}>
              {formatarMoeda(converterValorDigitado(valorTotal) || 0)}
            </Text>
          </View>
        </View>

        {erroNova ? <Text style={styles.erro}>{erroNova}</Text> : null}

        <TouchableOpacity style={styles.botaoPrimario} onPress={salvarNova} activeOpacity={0.85}>
          <Text style={styles.botaoPrimarioTexto}>Criar meta</Text>
        </TouchableOpacity>
      </Sheet>

      {/* GUARDAR DINHEIRO */}
      <Sheet
        visivel={!!metaGuardar}
        onClose={fecharGuardar}
        titulo={metaGuardar ? `Guardar em "${metaGuardar.titulo}"` : ''}
      >
        {metaGuardar ? (
          <>
            <View style={styles.infoLinha}>
              <Text style={styles.infoRotulo}>Seu saldo disponível</Text>
              <Text style={styles.infoValor}>{formatarMoeda(saldo)}</Text>
            </View>
            <View style={styles.infoLinha}>
              <Text style={styles.infoRotulo}>Falta para completar a meta</Text>
              <Text style={styles.infoValor}>{formatarMoeda(faltaGuardar)}</Text>
            </View>

            <Text style={styles.rotuloCampo}>Quanto você quer guardar? (R$)</Text>
            <TextInput
              style={styles.campo}
              value={valorGuardar}
              onChangeText={(texto) => {
                setValorGuardar(limparValorDigitado(texto));
                setErroGuardar('');
              }}
              placeholder="0,00"
              placeholderTextColor="#8a97a8"
              keyboardType="decimal-pad"
            />

            <View style={styles.opcoesLinha}>
              {VALORES_RAPIDOS.map(valor => (
                <TouchableOpacity
                  key={valor}
                  style={styles.chipValor}
                  onPress={() => {
                    setValorGuardar(String(valor));
                    setErroGuardar('');
                  }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.chipValorTexto}>R$ {valor}</Text>
                </TouchableOpacity>
              ))}
              <TouchableOpacity
                style={styles.chipValor}
                onPress={() => {
                  setValorGuardar(maximoGuardar.toFixed(2).replace('.', ','));
                  setErroGuardar('');
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.chipValorTexto}>Máximo</Text>
              </TouchableOpacity>
            </View>

            {erroGuardar ? <Text style={styles.erro}>{erroGuardar}</Text> : null}

            <TouchableOpacity style={styles.botaoPrimario} onPress={confirmarGuardar} activeOpacity={0.85}>
              <Text style={styles.botaoPrimarioTexto}>Guardar</Text>
            </TouchableOpacity>
          </>
        ) : null}
      </Sheet>

      {/* EXCLUIR META */}
      <Sheet
        visivel={!!metaExcluir}
        onClose={() => setMetaExcluir(null)}
        titulo="Excluir meta?"
      >
        {metaExcluir ? (
          <>
            <Text style={styles.confirmaTexto}>
              Você vai excluir a meta "{metaExcluir.titulo}".
              {metaExcluir.valorAtual > 0
                ? ` Os ${formatarMoeda(metaExcluir.valorAtual)} já guardados voltam para o seu saldo.`
                : ''}
            </Text>
            <View style={styles.confirmaLinha}>
              <TouchableOpacity
                style={styles.botaoSecundario}
                onPress={() => setMetaExcluir(null)}
                activeOpacity={0.85}
              >
                <Text style={styles.botaoSecundarioTexto}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.botaoPerigo}
                onPress={confirmarExcluir}
                activeOpacity={0.85}
              >
                <Text style={styles.botaoPrimarioTexto}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </>
        ) : null}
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
    paddingTop: 20,
    paddingBottom: 110
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  newGoalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#bee4ff',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20
  },
  newGoalText: {
    color: '#002a67',
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 4
  },
  subtitle: {
    fontSize: 14,
    color: '#3e4858',
    lineHeight: 20,
    marginBottom: 18
  },
  resumoCard: {
    backgroundColor: '#004590',
    borderRadius: 26,
    padding: 18,
    marginBottom: 18
  },
  resumoTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14
  },
  resumoRotulo: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: 'bold'
  },
  resumoValor: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: 'bold',
    marginVertical: 2
  },
  resumoSub: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12
  },
  resumoSelo: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8
  },
  resumoSeloNumero: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: 'bold'
  },
  resumoSeloTexto: {
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 11
  },
  resumoTrilha: {
    height: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 5,
    overflow: 'hidden'
  },
  resumoPreenchido: {
    height: '100%',
    backgroundColor: '#9ed5fd',
    borderRadius: 5
  },
  vazio: {
    alignItems: 'center',
    paddingVertical: 30
  },
  vazioTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0c121a',
    marginTop: 12
  },
  vazioTexto: {
    fontSize: 13,
    color: '#3e4858',
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 18
  },
  goalCard: {
    backgroundColor: '#ceedff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 24,
    padding: 16,
    marginBottom: 14
  },
  goalCardConcluida: {
    backgroundColor: '#e4f6ec',
    borderColor: '#b5dec7'
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14
  },
  goalIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center'
  },
  goalInfo: {
    flex: 1,
    marginLeft: 12
  },
  goalTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  goalValues: {
    fontSize: 13,
    color: '#3e4858',
    marginTop: 2
  },
  goalPercent: {
    fontSize: 17,
    fontWeight: 'bold'
  },
  progressBarTrack: {
    height: 10,
    backgroundColor: '#ddf2ff',
    borderRadius: 5,
    overflow: 'hidden'
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5
  },
  previsao: {
    fontSize: 12,
    color: '#3e4858',
    lineHeight: 17,
    marginTop: 10
  },
  concluidaLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10
  },
  concluidaTexto: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2e9e6b',
    marginLeft: 8
  },
  acoesLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12
  },
  guardarBotao: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 42,
    borderRadius: 21
  },
  guardarTexto: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8
  },
  excluirBotao: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#f0c4bf',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10
  },
  tipCard: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 20,
    padding: 16,
    marginTop: 10
  },
  tipContent: {
    marginLeft: 12,
    flex: 1
  },
  tipTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#004590'
  },
  tipText: {
    fontSize: 13,
    color: '#3e4858',
    marginTop: 4,
    lineHeight: 18
  },
  rotuloCampo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0c121a',
    marginBottom: 6,
    marginTop: 10
  },
  campo: {
    height: 48,
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#0c121a',
    backgroundColor: '#f8fcff'
  },
  opcoesLinha: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4
  },
  iconeOpcao: {
    width: 46,
    height: 46,
    borderRadius: 23,
    borderWidth: 2,
    borderColor: '#e1ebf3',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginBottom: 8
  },
  corOpcao: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginBottom: 8
  },
  corSelecionada: {
    borderWidth: 3,
    borderColor: '#0c121a'
  },
  previa: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ceedff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 18,
    padding: 12,
    marginTop: 12
  },
  previaIcone: {
    width: 38,
    height: 38,
    borderRadius: 19,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  previaTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  previaValor: {
    fontSize: 12,
    color: '#3e4858',
    marginTop: 2
  },
  erro: {
    color: '#c0392b',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 12
  },
  botaoPrimario: {
    height: 52,
    borderRadius: 26,
    backgroundColor: '#004590',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16
  },
  botaoPrimarioTexto: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  infoLinha: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e8f4fd'
  },
  infoRotulo: {
    fontSize: 13,
    color: '#3e4858'
  },
  infoValor: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  chipValor: {
    paddingHorizontal: 14,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#ceedff',
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 8
  },
  chipValorTexto: {
    color: '#004590',
    fontSize: 13,
    fontWeight: 'bold'
  },
  confirmaTexto: {
    fontSize: 14,
    color: '#3e4858',
    lineHeight: 20
  },
  confirmaLinha: {
    flexDirection: 'row',
    marginTop: 18
  },
  botaoSecundario: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#ceedff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10
  },
  botaoSecundarioTexto: {
    color: '#004590',
    fontSize: 15,
    fontWeight: 'bold'
  },
  botaoPerigo: {
    flex: 1,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#c0392b',
    justifyContent: 'center',
    alignItems: 'center'
  }
});
