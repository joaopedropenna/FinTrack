import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Platform,
  Linking
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { Ionicons } from '@expo/vector-icons';
import Sheet from '../components/Sheet';
import ScreenHeader from '../components/ScreenHeader';
import { AULAS, CATEGORIAS_AULA, RECOMPENSAS, obterNivel } from '../data/conteudo';
import { formatarDataHora } from '../utils/formatadores';

const LETRAS_OPCAO = ['A', 'B', 'C', 'D'];

export default function AprenderScreen({ onNavigate }) {
  const {
    pontos,
    aulasConcluidas,
    videosIniciados,
    registrarCliqueVideo,
    resultadosQuiz,
    registrarRespostaQuiz,
    resgates,
    resgatarRecompensa,
    mostrarToast
  } = useFinance();

  const [categoria, setCategoria] = useState('Todas');
  const [recompensasAbertas, setRecompensasAbertas] = useState(false);

  // Estado do fluxo Vídeo YouTube -> Mini-Quiz Obrigatório
  const [aulaSelecionada, setAulaSelecionada] = useState(null);
  const [etapaQuiz, setEtapaQuiz] = useState('inicio'); // 'inicio' | 'perguntas' | 'resultado'
  const [indicePergunta, setIndicePergunta] = useState(0);
  const [opcaoEscolhida, setOpcaoEscolhida] = useState(null);
  const [acertosParciais, setAcertosParciais] = useState(0);
  const [acertosQuiz, setAcertosQuiz] = useState(0);
  const [ganhouPontosQuiz, setGanhouPontosQuiz] = useState(false);

  const nivel = obterNivel(pontos);
  const aulasFiltradas = categoria === 'Todas'
    ? AULAS
    : AULAS.filter(aula => aula.categoria === categoria);
  const progressoAulas = Math.round((aulasConcluidas.length / AULAS.length) * 100);

  const obterPerguntasAula = (aula) => {
    if (!aula) return [];
    if (Array.isArray(aula.perguntas) && aula.perguntas.length > 0) {
      return aula.perguntas;
    }
    return aula.pergunta ? [aula.pergunta] : [];
  };

  const abrirDetalhesAula = (aula) => {
    setAulaSelecionada(aula);
    setEtapaQuiz('inicio');
    setIndicePergunta(0);
    setOpcaoEscolhida(null);
    setAcertosParciais(0);
    setAcertosQuiz(0);
    setGanhouPontosQuiz(false);
  };

  const fecharDetalhesAula = () => {
    setAulaSelecionada(null);
    setEtapaQuiz('inicio');
    setOpcaoEscolhida(null);
  };

  // Passo 1: Abre o vídeo do tema no YouTube e libera o botão "Concluir aula".
  const abrirNoYoutube = (aula) => {
    const url =
      aula.youtube ||
      `https://www.youtube.com/results?search_query=${encodeURIComponent(
        `${aula.titulo} educação financeira jovens`
      )}`;

    if (Platform.OS === 'web' && typeof window !== 'undefined') {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      Linking.openURL(url).catch(() => {
        mostrarToast('Não foi possível abrir o YouTube agora.', 'erro');
      });
    }

    registrarCliqueVideo(aula.id);
    mostrarToast('Vídeo aberto no YouTube! Ao voltar, toque em "Concluir aula" para fazer o quiz.');
  };

  // Passo 2: Inicia o mini-quiz obrigatório (somente após ter clicado para assistir ao vídeo).
  const iniciarQuiz = () => {
    if (!aulaSelecionada) return;

    const jaAbriu = videosIniciados.includes(aulaSelecionada.id);
    const jaConcluiu = aulasConcluidas.includes(aulaSelecionada.id);

    if (!jaAbriu && !jaConcluiu) {
      mostrarToast('Assista ao vídeo no YouTube primeiro para liberar o quiz!', 'erro');
      return;
    }

    setIndicePergunta(0);
    setOpcaoEscolhida(null);
    setAcertosParciais(0);
    setAcertosQuiz(0);
    setGanhouPontosQuiz(false);
    setEtapaQuiz('perguntas');
  };

  const selecionarOpcao = (indice) => {
    if (opcaoEscolhida !== null) return;
    setOpcaoEscolhida(indice);
  };

  // Passo 3 e 4: Avalia respostas, exige mínimo de 2/3 para pontuar e notifica o responsável.
  const avancarPergunta = () => {
    if (!aulaSelecionada || opcaoEscolhida === null) return;

    const perguntas = obterPerguntasAula(aulaSelecionada);
    const atual = perguntas[indicePergunta];
    const acertouEsta = opcaoEscolhida === atual.correta ? 1 : 0;
    const novoTotalAcertos = acertosParciais + acertouEsta;

    if (indicePergunta + 1 < perguntas.length) {
      setAcertosParciais(novoTotalAcertos);
      setIndicePergunta(prev => prev + 1);
      setOpcaoEscolhida(null);
      return;
    }

    // Finalizou a última pergunta: registra SEMPRE na central de notificações do responsável
    const minimoNecessario = Math.min(2, perguntas.length);
    setAcertosQuiz(novoTotalAcertos);

    const resultado = registrarRespostaQuiz(aulaSelecionada, {
      acertos: novoTotalAcertos,
      total: perguntas.length,
      minimo: minimoNecessario
    });

    setGanhouPontosQuiz(resultado.creditouPontos);

    if (resultado.aprovado) {
      if (resultado.creditouPontos) {
        mostrarToast(
          `Parabéns! +${aulaSelecionada.pontos} pontos adicionados e responsável notificado!`
        );
      } else {
        mostrarToast(
          `Muito bem! Você acertou ${novoTotalAcertos}/${perguntas.length} (registrado para o responsável).`
        );
      }
    } else {
      mostrarToast(
        `Você acertou ${novoTotalAcertos}/${perguntas.length}. Tente novamente após rever o vídeo!`,
        'erro'
      );
    }

    setEtapaQuiz('resultado');
  };

  const resgatar = (recompensa) => {
    const resultado = resgatarRecompensa(recompensa);

    if (!resultado.ok) {
      mostrarToast(resultado.erro, 'erro');
      return;
    }

    mostrarToast(`"${recompensa.titulo}" resgatada! Combine com seus responsáveis.`);
  };

  const perguntasAtuais = obterPerguntasAula(aulaSelecionada);
  const perguntaAtual = perguntasAtuais[indicePergunta] || null;
  const minimoAcertos = Math.min(2, Math.max(1, perguntasAtuais.length));
  const aulaJaConcluida = aulaSelecionada ? aulasConcluidas.includes(aulaSelecionada.id) : false;
  const videoJaAberto = aulaSelecionada
    ? videosIniciados.includes(aulaSelecionada.id) || aulaJaConcluida
    : false;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        <ScreenHeader
          titulo="Aprender & Recompensas"
          subtitulo="Assista aos vídeos no YouTube e responda ao mini-quiz para ganhar pontos."
          onBack={() => onNavigate('Home')}
        />

        {/* CARD PONTUAÇÃO */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Pontuação atual</Text>
          <View style={styles.scoreLinha}>
            <Ionicons name="star" size={28} color="#ffd166" />
            <Text style={styles.scoreAmount}>{pontos} pontos</Text>
          </View>
          <Text style={styles.scoreNivel}>Nível {nivel.numero} · {nivel.nome}</Text>
          <View style={styles.nivelTrilha}>
            <View style={[styles.nivelPreenchido, { width: `${nivel.progresso}%` }]} />
          </View>
          <Text style={styles.scoreSubtext}>
            {nivel.proximo
              ? `Faltam ${nivel.faltam} pontos para o nível ${nivel.proximo.nome}.`
              : 'Você chegou ao nível máximo!'}
          </Text>
          <TouchableOpacity
            style={styles.redeemButton}
            onPress={() => setRecompensasAbertas(true)}
            activeOpacity={0.85}
          >
            <Ionicons name="gift-outline" size={18} color="#004590" />
            <Text style={styles.redeemButtonText}>Resgatar recompensas</Text>
          </TouchableOpacity>
        </View>

        {/* PROGRESSO */}
        <View style={styles.progressoCard}>
          <View style={styles.progressoTopo}>
            <Text style={styles.progressoTitulo}>Aulas concluídas no quiz</Text>
            <Text style={styles.progressoValor}>
              {aulasConcluidas.length} de {AULAS.length}
            </Text>
          </View>
          <View style={styles.progressoTrilha}>
            <View style={[styles.progressoPreenchido, { width: `${progressoAulas}%` }]} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Vídeos no YouTube + Mini-Quiz</Text>

        {/* FILTRO POR TEMA */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtros}
          contentContainerStyle={styles.filtrosConteudo}
        >
          {CATEGORIAS_AULA.map(item => (
            <TouchableOpacity
              key={item}
              style={[styles.chip, categoria === item && styles.chipAtivo]}
              onPress={() => setCategoria(item)}
              activeOpacity={0.8}
            >
              <Text style={[styles.chipTexto, categoria === item && styles.chipTextoAtivo]}>
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* GRID DE TEMAS */}
        <View style={styles.lessonsGrid}>
          {aulasFiltradas.map((aula) => {
            const concluida = aulasConcluidas.includes(aula.id);
            const iniciouVideo = videosIniciados.includes(aula.id);
            const nota = resultadosQuiz[aula.id];

            return (
              <TouchableOpacity
                key={aula.id}
                style={styles.lessonCard}
                onPress={() => abrirDetalhesAula(aula)}
                activeOpacity={0.85}
              >
                <View style={[styles.lessonBanner, { backgroundColor: aula.cor }]}>
                  <Ionicons name={aula.icone} size={32} color="#ffffff" />
                  <View style={styles.ytPill}>
                    <Ionicons name="logo-youtube" size={12} color="#ff4d4f" />
                    <Text style={styles.ytPillText}>YouTube + Quiz</Text>
                  </View>
                  <View style={styles.timeTag}>
                    <Ionicons
                      name={
                        concluida
                          ? 'checkmark-circle'
                          : iniciouVideo
                          ? 'help-circle'
                          : 'play-circle-outline'
                      }
                      size={11}
                      color="#ffffff"
                    />
                    <Text style={styles.timeText}>
                      {concluida
                        ? nota
                          ? `Quiz ${nota.acertos}/${nota.total}`
                          : 'Concluída'
                        : iniciouVideo
                        ? 'Fazer quiz'
                        : aula.duracao}
                    </Text>
                  </View>
                </View>
                <View style={styles.lessonBody}>
                  <Text style={styles.lessonCategoria}>{aula.categoria}</Text>
                  <Text style={styles.lessonTitle} numberOfLines={3}>{aula.titulo}</Text>
                  <View style={styles.lessonFooter}>
                    <Text style={styles.lessonBonus}>
                      {concluida
                        ? 'Pontos recebidos'
                        : iniciouVideo
                        ? 'Responder quiz'
                        : `+${aula.pontos} pts`}
                    </Text>
                    <Ionicons
                      name={concluida ? 'checkmark-circle' : 'arrow-forward-circle'}
                      size={18}
                      color={concluida ? '#2e9e6b' : '#004590'}
                    />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

      </ScrollView>

      {/* FLUXO DA AULA: YOUTUBE + MINI-QUIZ OBRIGATÓRIO */}
      <Sheet
        visivel={Boolean(aulaSelecionada)}
        onClose={fecharDetalhesAula}
        titulo={aulaSelecionada ? aulaSelecionada.titulo : 'Aula'}
      >
        {aulaSelecionada && etapaQuiz === 'inicio' ? (
          <View>
            <View style={styles.aulaMetaRow}>
              <View style={[styles.aulaBadge, { backgroundColor: '#ceedff' }]}>
                <Text style={styles.aulaBadgeText}>{aulaSelecionada.categoria}</Text>
              </View>
              <View style={[styles.aulaBadge, { backgroundColor: '#fff4d6' }]}>
                <Ionicons name="star" size={13} color="#e09f00" />
                <Text style={[styles.aulaBadgeText, { color: '#8a5d00', marginLeft: 4 }]}>
                  +{aulaSelecionada.pontos} pontos
                </Text>
              </View>
            </View>

            <View style={styles.passosCard}>
              <Text style={styles.passosTitulo}>Como ganhar os pontos desta aula:</Text>
              <View style={styles.passoItem}>
                <View style={[styles.passoNumero, videoJaAberto && styles.passoNumeroOk]}>
                  <Text style={styles.passoNumeroTexto}>{videoJaAberto ? '✓' : '1'}</Text>
                </View>
                <Text style={styles.passoTexto}>
                  Toque em <Text style={styles.negrito}>Assistir no YouTube</Text> e veja o vídeo sobre o tema.
                </Text>
              </View>
              <View style={styles.passoItem}>
                <View style={[styles.passoNumero, aulaJaConcluida && styles.passoNumeroOk]}>
                  <Text style={styles.passoNumeroTexto}>{aulaJaConcluida ? '✓' : '2'}</Text>
                </View>
                <Text style={styles.passoTexto}>
                  Volte aqui, toque em <Text style={styles.negrito}>Concluir aula</Text> e acerte pelo menos{' '}
                  <Text style={styles.negrito}>
                    {minimoAcertos} de {perguntasAtuais.length} perguntas
                  </Text>{' '}
                  no mini-quiz. Seu responsável será avisado!
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={styles.youtubeActionBtn}
              onPress={() => abrirNoYoutube(aulaSelecionada)}
              activeOpacity={0.85}
            >
              <Ionicons name="logo-youtube" size={20} color="#ffffff" />
              <Text style={styles.youtubeActionText}>
                {videoJaAberto ? 'Assistir novamente no YouTube' : '1. Assistir vídeo no YouTube'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.concluirActionBtn,
                !videoJaAberto && styles.concluirActionBtnLocked
              ]}
              onPress={iniciarQuiz}
              activeOpacity={0.85}
            >
              <Ionicons
                name={
                  !videoJaAberto
                    ? 'lock-closed-outline'
                    : aulaJaConcluida
                    ? 'refresh-outline'
                    : 'checkmark-done-circle-outline'
                }
                size={20}
                color={!videoJaAberto ? '#6b7788' : '#ffffff'}
              />
              <Text
                style={[
                  styles.concluirActionText,
                  !videoJaAberto && styles.concluirActionTextLocked
                ]}
              >
                {!videoJaAberto
                  ? '2. Concluir aula (assista ao vídeo primeiro)'
                  : aulaJaConcluida
                  ? 'Refazer mini-quiz (pontos já recebidos)'
                  : `2. Concluir aula · Responder Quiz (${perguntasAtuais.length} perguntas)`}
              </Text>
            </TouchableOpacity>
          </View>
        ) : null}

        {aulaSelecionada && etapaQuiz === 'perguntas' && perguntaAtual ? (
          <View>
            <View style={styles.quizProgressoHeader}>
              <Text style={styles.quizEtapaTexto}>
                Pergunta {indicePergunta + 1} de {perguntasAtuais.length}
              </Text>
              <Text style={styles.quizMetaMinima}>
                Mínimo: {minimoAcertos}/{perguntasAtuais.length} acertos
              </Text>
            </View>

            <View style={styles.quizBarrasRow}>
              {perguntasAtuais.map((_, idx) => (
                <View
                  key={idx}
                  style={[
                    styles.quizBarraItem,
                    idx <= indicePergunta && styles.quizBarraAtiva
                  ]}
                />
              ))}
            </View>

            <Text style={styles.quizPerguntaTexto}>{perguntaAtual.texto}</Text>

            {perguntaAtual.opcoes.map((textoOpcao, idx) => {
              const respondido = opcaoEscolhida !== null;
              const selecionada = opcaoEscolhida === idx;
              const ehCorreta = idx === perguntaAtual.correta;

              let estiloOpcao = styles.quizOpcao;
              if (respondido) {
                if (ehCorreta) {
                  estiloOpcao = [styles.quizOpcao, styles.quizOpcaoCorreta];
                } else if (selecionada) {
                  estiloOpcao = [styles.quizOpcao, styles.quizOpcaoErrada];
                }
              }

              return (
                <TouchableOpacity
                  key={idx}
                  style={estiloOpcao}
                  onPress={() => selecionarOpcao(idx)}
                  disabled={respondido}
                  activeOpacity={0.8}
                >
                  <View
                    style={[
                      styles.quizLetraCirculo,
                      respondido && ehCorreta && { backgroundColor: '#2e9e6b' },
                      respondido && selecionada && !ehCorreta && { backgroundColor: '#d92f32' }
                    ]}
                  >
                    <Text
                      style={[
                        styles.quizLetraTexto,
                        respondido && (ehCorreta || selecionada) && { color: '#ffffff' }
                      ]}
                    >
                      {LETRAS_OPCAO[idx] || idx + 1}
                    </Text>
                  </View>
                  <Text style={styles.quizOpcaoTexto}>{textoOpcao}</Text>
                </TouchableOpacity>
              );
            })}

            {opcaoEscolhida !== null ? (
              <>
                <View
                  style={[
                    styles.explicacaoBox,
                    opcaoEscolhida === perguntaAtual.correta
                      ? styles.explicacaoCorreta
                      : styles.explicacaoErrada
                  ]}
                >
                  <Ionicons
                    name={
                      opcaoEscolhida === perguntaAtual.correta
                        ? 'checkmark-circle'
                        : 'information-circle'
                    }
                    size={18}
                    color={opcaoEscolhida === perguntaAtual.correta ? '#1e7e4f' : '#b83227'}
                  />
                  <Text style={styles.explicacaoTexto}>{perguntaAtual.explicacao}</Text>
                </View>

                <TouchableOpacity
                  style={styles.concluirActionBtn}
                  onPress={avancarPergunta}
                  activeOpacity={0.85}
                >
                  <Text style={styles.concluirActionText}>
                    {indicePergunta + 1 < perguntasAtuais.length
                      ? 'Próxima pergunta'
                      : 'Ver resultado do quiz'}
                  </Text>
                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color="#ffffff"
                    style={{ marginLeft: 6 }}
                  />
                </TouchableOpacity>
              </>
            ) : null}
          </View>
        ) : null}

        {aulaSelecionada && etapaQuiz === 'resultado' ? (
          <View style={styles.resultadoWrap}>
            {acertosQuiz >= minimoAcertos ? (
              <>
                <View style={[styles.resultadoIconeCirculo, { backgroundColor: '#e4f8ed' }]}>
                  <Ionicons name="trophy" size={38} color="#2e9e6b" />
                </View>
                <Text style={styles.resultadoTitulo}>
                  Você acertou {acertosQuiz} de {perguntasAtuais.length}!
                </Text>
                <Text style={styles.resultadoDescricao}>
                  {ganhouPontosQuiz
                    ? `Excelente! Você ganhou +${aulaSelecionada.pontos} pontos e seu responsável recebeu uma notificação confirmando sua conclusão com ${acertosQuiz}/${perguntasAtuais.length} acertos.`
                    : `Ótima revisão! Você acertou ${acertosQuiz}/${perguntasAtuais.length}. Os pontos desta aula já foram creditados anteriormente.`}
                </Text>
                <TouchableOpacity
                  style={[styles.concluirActionBtn, { alignSelf: 'stretch' }]}
                  onPress={fecharDetalhesAula}
                  activeOpacity={0.85}
                >
                  <Ionicons name="checkmark-circle-outline" size={20} color="#ffffff" />
                  <Text style={styles.concluirActionText}>Concluir e voltar às aulas</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <View style={[styles.resultadoIconeCirculo, { backgroundColor: '#fff1e6' }]}>
                  <Ionicons name="alert-circle" size={38} color="#f99032" />
                </View>
                <Text style={styles.resultadoTitulo}>
                  Você acertou {acertosQuiz} de {perguntasAtuais.length}
                </Text>
                <Text style={styles.resultadoDescricao}>
                  Para liberar os +{aulaSelecionada.pontos} pontos, você precisa acertar pelo menos{' '}
                  {minimoAcertos} de {perguntasAtuais.length} perguntas. Reveja o vídeo no YouTube com
                  atenção e tente novamente!
                </Text>
                <TouchableOpacity
                  style={[styles.youtubeActionBtn, { alignSelf: 'stretch' }]}
                  onPress={() => abrirNoYoutube(aulaSelecionada)}
                  activeOpacity={0.85}
                >
                  <Ionicons name="logo-youtube" size={20} color="#ffffff" />
                  <Text style={styles.youtubeActionText}>Rever vídeo no YouTube</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.concluirActionBtn, { alignSelf: 'stretch' }]}
                  onPress={iniciarQuiz}
                  activeOpacity={0.85}
                >
                  <Ionicons name="refresh" size={19} color="#ffffff" />
                  <Text style={styles.concluirActionText}>Tentar o quiz novamente</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        ) : null}
      </Sheet>

      {/* RECOMPENSAS */}
      <Sheet
        visivel={recompensasAbertas}
        onClose={() => setRecompensasAbertas(false)}
        titulo="Recompensas"
      >
        <Text style={styles.recompensaIntro}>
          Você tem {pontos} pontos. As recompensas são combinadas com seus responsáveis.
        </Text>

        {RECOMPENSAS.map(recompensa => {
          const podeResgatar = pontos >= recompensa.custo;

          return (
            <View key={recompensa.id} style={styles.recompensaCard}>
              <View style={styles.recompensaIcone}>
                <Ionicons name={recompensa.icone} size={22} color="#004590" />
              </View>
              <View style={styles.recompensaInfo}>
                <Text style={styles.recompensaTitulo}>{recompensa.titulo}</Text>
                <Text style={styles.recompensaDescricao}>{recompensa.descricao}</Text>
                <Text style={styles.recompensaCusto}>{recompensa.custo} pontos</Text>
              </View>
              <TouchableOpacity
                style={[styles.recompensaBotao, !podeResgatar && styles.recompensaBotaoDesativado]}
                onPress={() => resgatar(recompensa)}
                activeOpacity={0.85}
              >
                <Text style={[styles.recompensaBotaoTexto, !podeResgatar && styles.recompensaBotaoTextoDesativado]}>
                  {podeResgatar ? 'Resgatar' : `Faltam ${recompensa.custo - pontos}`}
                </Text>
              </TouchableOpacity>
            </View>
          );
        })}

        {resgates.length > 0 ? (
          <>
            <Text style={styles.blocoTitulo}>Meus pedidos</Text>
            {resgates.map(item => (
              <View key={item.id} style={styles.pedidoLinha}>
                <Ionicons name="time-outline" size={18} color="#f99032" />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={styles.pedidoTitulo}>{item.titulo}</Text>
                  <Text style={styles.pedidoSub}>
                    {item.status} · {formatarDataHora(item.data)}
                  </Text>
                </View>
              </View>
            ))}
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
    paddingTop: 16,
    paddingBottom: 110
  },
  scoreCard: {
    backgroundColor: '#004590',
    borderRadius: 28,
    paddingVertical: 20,
    paddingHorizontal: 18,
    alignItems: 'center',
    marginBottom: 14
  },
  scoreLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 13,
    fontWeight: 'bold'
  },
  scoreLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 4
  },
  scoreAmount: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: 'bold',
    marginLeft: 8
  },
  scoreNivel: {
    color: '#9ed5fd',
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 10
  },
  nivelTrilha: {
    alignSelf: 'stretch',
    height: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 4,
    overflow: 'hidden'
  },
  nivelPreenchido: {
    height: '100%',
    backgroundColor: '#ffd166',
    borderRadius: 4
  },
  scoreSubtext: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    marginTop: 8
  },
  redeemButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'stretch',
    backgroundColor: '#ffffff',
    height: 46,
    borderRadius: 23,
    marginTop: 16
  },
  redeemButtonText: {
    color: '#004590',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 8
  },
  progressoCard: {
    backgroundColor: '#f2faff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 20,
    padding: 14,
    marginBottom: 22
  },
  progressoTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8
  },
  progressoTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  progressoValor: {
    fontSize: 13,
    color: '#3e4858'
  },
  progressoTrilha: {
    height: 8,
    backgroundColor: '#ddf2ff',
    borderRadius: 4,
    overflow: 'hidden'
  },
  progressoPreenchido: {
    height: '100%',
    backgroundColor: '#2e9e6b',
    borderRadius: 4
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0c121a',
    marginBottom: 10
  },
  filtros: {
    flexGrow: 0,
    marginBottom: 14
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
  lessonsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  lessonCard: {
    width: '48%',
    backgroundColor: '#ceedff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 14
  },
  lessonBanner: {
    height: 92,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative'
  },
  ytPill: {
    position: 'absolute',
    top: 7,
    left: 7,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(12, 18, 26, 0.72)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10
  },
  ytPillText: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold',
    marginLeft: 4
  },
  timeTag: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 10
  },
  timeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold',
    marginLeft: 4
  },
  lessonBody: {
    padding: 10
  },
  lessonCategoria: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#004590',
    textTransform: 'uppercase'
  },
  lessonTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0c121a',
    marginTop: 3,
    minHeight: 52
  },
  lessonFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4
  },
  lessonBonus: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#004590'
  },
  aulaMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14
  },
  aulaBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginRight: 8
  },
  aulaBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#004590'
  },
  passosCard: {
    backgroundColor: '#f2faff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 18,
    padding: 14,
    marginBottom: 16
  },
  passosTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a',
    marginBottom: 10
  },
  passoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  passoNumero: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#004590',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginTop: 1
  },
  passoNumeroOk: {
    backgroundColor: '#2e9e6b'
  },
  passoNumeroTexto: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold'
  },
  passoTexto: {
    flex: 1,
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 19
  },
  negrito: {
    fontWeight: 'bold',
    color: '#0c121a'
  },
  youtubeActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d92f32',
    height: 48,
    borderRadius: 24,
    paddingHorizontal: 16,
    marginBottom: 10
  },
  youtubeActionText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8
  },
  concluirActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#004590',
    minHeight: 48,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10
  },
  concluirActionBtnLocked: {
    backgroundColor: '#e8eef5'
  },
  concluirActionText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
    textAlign: 'center'
  },
  concluirActionTextLocked: {
    color: '#6b7788'
  },
  quizProgressoHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8
  },
  quizEtapaTexto: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#004590'
  },
  quizMetaMinima: {
    fontSize: 12,
    color: '#6b7788',
    fontWeight: '600'
  },
  quizBarrasRow: {
    flexDirection: 'row',
    marginBottom: 16
  },
  quizBarraItem: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#ddeaf5',
    marginRight: 6
  },
  quizBarraAtiva: {
    backgroundColor: '#004590'
  },
  quizPerguntaTexto: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0c121a',
    lineHeight: 22,
    marginBottom: 14
  },
  quizOpcao: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fcff',
    borderWidth: 1.5,
    borderColor: '#b4d6ef',
    borderRadius: 16,
    padding: 12,
    marginBottom: 10
  },
  quizOpcaoCorreta: {
    backgroundColor: '#eafaf1',
    borderColor: '#2e9e6b'
  },
  quizOpcaoErrada: {
    backgroundColor: '#fdf0ef',
    borderColor: '#d92f32'
  },
  quizLetraCirculo: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#ceedff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10
  },
  quizLetraTexto: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#004590'
  },
  quizOpcaoTexto: {
    flex: 1,
    fontSize: 13,
    color: '#0c121a',
    lineHeight: 19,
    fontWeight: '500'
  },
  explicacaoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    borderRadius: 14,
    padding: 12,
    marginTop: 2,
    marginBottom: 14
  },
  explicacaoCorreta: {
    backgroundColor: '#e4f8ed'
  },
  explicacaoErrada: {
    backgroundColor: '#fdecea'
  },
  explicacaoTexto: {
    flex: 1,
    fontSize: 12,
    color: '#0c121a',
    lineHeight: 18,
    marginLeft: 8
  },
  resultadoWrap: {
    alignItems: 'center',
    paddingVertical: 8
  },
  resultadoIconeCirculo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12
  },
  resultadoTitulo: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#0c121a',
    textAlign: 'center',
    marginBottom: 8
  },
  resultadoDescricao: {
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 18
  },
  blocoTitulo: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0c121a',
    marginTop: 16,
    marginBottom: 8
  },
  recompensaIntro: {
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 19,
    marginBottom: 12
  },
  recompensaCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f2faff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 18,
    padding: 12,
    marginBottom: 10
  },
  recompensaIcone: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ceedff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  recompensaInfo: {
    flex: 1,
    marginRight: 8
  },
  recompensaTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  recompensaDescricao: {
    fontSize: 12,
    color: '#3e4858',
    marginTop: 2,
    lineHeight: 16
  },
  recompensaCusto: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#004590',
    marginTop: 4
  },
  recompensaBotao: {
    backgroundColor: '#004590',
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center'
  },
  recompensaBotaoDesativado: {
    backgroundColor: '#e1ebf3'
  },
  recompensaBotaoTexto: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold'
  },
  recompensaBotaoTextoDesativado: {
    color: '#6b7788'
  },
  pedidoLinha: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e8f4fd'
  },
  pedidoTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  pedidoSub: {
    fontSize: 12,
    color: '#6b7788',
    marginTop: 2
  }
});
