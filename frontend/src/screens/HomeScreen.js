import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Image
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { Ionicons, FontAwesome5, MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import NotificacaoItem from '../components/NotificacaoItem';
import Sheet from '../components/Sheet';
import PlayerVideoIA from '../components/PlayerVideoIA';
import { DICAS, VIDEOS_HOME } from '../data/conteudo';
import { formatarMoeda } from '../utils/formatadores';

const saudacao = () => {
  const hora = new Date().getHours();

  if (hora < 12) return 'Bom dia,';
  if (hora < 18) return 'Boa tarde,';
  return 'Boa noite,';
};

export default function HomeScreen({ onNavigate }) {
  const {
    saldo,
    rendimentoSemanal,
    streakDias,
    presencaHoje,
    metas,
    ocultarSaldo,
    alternarOcultarSaldo,
    notificacoes,
    notificacoesNaoLidas,
    marcarNotificacaoLida,
    marcarTodasNotificacoesLidas
  } = useFinance();

  const [painelAberto, setPainelAberto] = useState(false);
  const [indiceDica, setIndiceDica] = useState(0);
  const [videoAberto, setVideoAberto] = useState(null);

  const recentes = notificacoes.slice(0, 4);

  const abrirNotificacao = (item) => {
    marcarNotificacaoLida(item.id);
    setPainelAberto(false);

    if (item.destino) {
      onNavigate(item.destino);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor="#004590" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

        {/* HEADER AZUL CURVADO */}
        <View style={styles.header}>
          <View style={styles.overlayCircleTopRight} />
          <View style={styles.overlayCircleBottomLeft} />

          {/* Top Bar (Avatar, Saudação, Ofensiva, Notificações) */}
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.userInfo}
              onPress={() => onNavigate('Perfil')}
              activeOpacity={0.8}
            >
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>L</Text>
              </View>
              <View style={styles.welcomeContainer}>
                <Text style={styles.welcomeSmall}>{saudacao()}</Text>
                <Text style={styles.welcomeName}>Léo!</Text>
              </View>
            </TouchableOpacity>

            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.streakBadge}
                onPress={() => onNavigate('Ofensiva')}
                activeOpacity={0.8}
                accessibilityLabel="Abrir ofensiva diária"
              >
                <Ionicons
                  name="flame"
                  size={16}
                  color={presencaHoje ? '#f99032' : '#6b7788'}
                />
                <Text style={styles.streakText}>{streakDias}</Text>
                {!presencaHoje ? <View style={styles.streakAlert} /> : null}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.iconButton}
                onPress={() => setPainelAberto(prev => !prev)}
                activeOpacity={0.8}
                accessibilityLabel="Abrir central de notificações"
              >
                <Ionicons name="notifications-outline" size={20} color="#ffffff" />
                {notificacoesNaoLidas > 0 ? (
                  <View style={styles.notifBadge}>
                    <Text style={styles.notifBadgeText}>
                      {notificacoesNaoLidas > 9 ? '9+' : notificacoesNaoLidas}
                    </Text>
                  </View>
                ) : null}
              </TouchableOpacity>
            </View>
          </View>

          {/* Saldo Atual */}
          <View style={styles.balanceContainer}>
            <Text style={styles.balanceLabel}>Seu saldo atual</Text>
            <View style={styles.balanceRow}>
              <Text style={styles.balanceValue}>
                {ocultarSaldo ? 'R$ ••••' : formatarMoeda(saldo)}
              </Text>
              <TouchableOpacity
                style={styles.eyeButton}
                onPress={alternarOcultarSaldo}
                activeOpacity={0.8}
                accessibilityLabel={ocultarSaldo ? 'Mostrar saldo' : 'Ocultar saldo'}
              >
                <Ionicons
                  name={ocultarSaldo ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color="rgba(255, 255, 255, 0.85)"
                />
              </TouchableOpacity>
            </View>
            <View style={styles.weeklyBadge}>
              <Feather name="trending-up" size={14} color="#ffffff" style={{ marginRight: 6 }} />
              <Text style={styles.weeklyText}>
                {ocultarSaldo
                  ? '+ R$ •••• esta semana'
                  : `+ ${formatarMoeda(rendimentoSemanal)} esta semana`}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.body}>

          {/* METAS DE POUPANÇA */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Metas de Poupança</Text>
              <TouchableOpacity
                style={styles.newGoalButton}
                onPress={() => onNavigate('Metas', { abrirNovaMeta: true })}
              >
                <Ionicons name="add" size={16} color="#002a67" />
                <Text style={styles.newGoalText}>Nova meta</Text>
              </TouchableOpacity>
            </View>

            {metas.length === 0 ? (
              <TouchableOpacity
                style={styles.emptyCard}
                onPress={() => onNavigate('Metas', { abrirNovaMeta: true })}
                activeOpacity={0.85}
              >
                <FontAwesome5 name="bullseye" size={22} color="#004590" />
                <Text style={styles.emptyText}>
                  Você ainda não tem metas. Toque aqui para criar a primeira!
                </Text>
              </TouchableOpacity>
            ) : null}

            {metas.map((meta) => (
              <TouchableOpacity
                key={meta.id}
                style={styles.goalCard}
                onPress={() => onNavigate('Metas')}
                activeOpacity={0.9}
              >
                <View style={styles.goalRow}>
                  <View style={[styles.goalIconContainer, { backgroundColor: meta.cor }]}>
                    <FontAwesome5
                      name={meta.icone || 'bullseye'}
                      size={20}
                      color="#ffffff"
                    />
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
                      {
                        width: `${meta.porcentagem}%`,
                        backgroundColor: meta.cor
                      }
                    ]}
                  />
                </View>
              </TouchableOpacity>
            ))}
          </View>

          {/* DICAS FINANCEIRAS */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Dicas Financeiras com IA</Text>
              <TouchableOpacity
                style={styles.novaDespesaButton}
                onPress={() => onNavigate('NovaDespesa')}
              >
                <Ionicons name="add" size={16} color="#f99032" />
                <Text style={styles.novaDespesaText}>Nova Despesa</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.aiCard}>
              <View style={styles.aiCardGlow} />
              <View style={styles.aiBadgeRow}>
                <View style={styles.aiIconBadge}>
                  <MaterialCommunityIcons name="creation" size={18} color="#004590" />
                </View>
                <Text style={styles.aiCardTag}>DICA DO DIA</Text>
              </View>
              <Text style={styles.aiCardBody}>{DICAS[indiceDica]}</Text>
              <TouchableOpacity
                style={styles.nextTipButton}
                onPress={() => setIndiceDica(prev => (prev + 1) % DICAS.length)}
                activeOpacity={0.8}
              >
                <Ionicons name="refresh" size={14} color="#004590" />
                <Text style={styles.nextTipText}>Próxima dica</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* APRENDER FINANÇAS (Vídeos próprios criados por IA) */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Aprender Finanças</Text>
              <TouchableOpacity onPress={() => setVideoAberto(VIDEOS_HOME[0])}>
                <Text style={styles.seeAllText}>Assistir IA</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.videoGrid}>
              {VIDEOS_HOME.map((video) => (
                <TouchableOpacity
                  key={video.id}
                  style={styles.videoCard}
                  onPress={() => setVideoAberto(video)}
                  activeOpacity={0.85}
                >
                  <View style={[styles.videoThumbnail, { backgroundColor: video.cor }]}>
                    {video.poster ? (
                      <Image
                        source={{ uri: video.poster }}
                        style={styles.posterImg}
                        resizeMode="cover"
                      />
                    ) : (
                      <Text style={{ fontSize: 32 }}>{video.emoji}</Text>
                    )}
                    <View style={styles.playOverlay}>
                      <Ionicons name="play" size={18} color="#ffffff" />
                    </View>
                    <View style={styles.iaMiniTag}>
                      <Ionicons name="sparkles" size={9} color="#ffd166" />
                      <Text style={styles.iaMiniTexto}>IA</Text>
                    </View>
                    <View style={styles.timeTag}>
                      <Ionicons name="play" size={10} color="#ffffff" style={{ marginRight: 3 }} />
                      <Text style={styles.timeText}>{video.duracao}</Text>
                    </View>
                  </View>
                  <View style={styles.videoDetails}>
                    <Text style={styles.videoCategory}>{video.categoria}</Text>
                    <Text style={styles.videoTitle} numberOfLines={2}>{video.titulo}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

        </View>
      </ScrollView>

      {/* PLAYER PRÓPRIO DE VÍDEOS EDUCATIVOS CRIADOS POR IA */}
      <Sheet
        visivel={!!videoAberto}
        onClose={() => setVideoAberto(null)}
        titulo={videoAberto ? videoAberto.titulo : ''}
      >
        {videoAberto ? (
          <>
            <Text style={styles.videoModalDesc}>{videoAberto.descricao}</Text>
            <PlayerVideoIA video={videoAberto} />

            <Text style={styles.outrosVideosTitulo}>Mais vídeos educativos com IA</Text>
            {VIDEOS_HOME.filter((v) => v.id !== videoAberto.id).map((outro) => (
              <TouchableOpacity
                key={outro.id}
                style={styles.outroVideoItem}
                onPress={() => setVideoAberto(outro)}
                activeOpacity={0.8}
              >
                <View style={[styles.outroVideoThumb, { backgroundColor: outro.cor, overflow: 'hidden' }]}>
                  {outro.poster ? (
                    <Image
                      source={{ uri: outro.poster }}
                      style={{ width: '100%', height: '100%' }}
                      resizeMode="cover"
                    />
                  ) : (
                    <Text style={{ fontSize: 18 }}>{outro.emoji}</Text>
                  )}
                </View>
                <View style={{ flex: 1, marginRight: 8 }}>
                  <Text style={styles.outroVideoCat}>{outro.categoria}</Text>
                  <Text style={styles.outroVideoNome} numberOfLines={1}>{outro.titulo}</Text>
                </View>
                <View style={styles.outroVideoTempo}>
                  <Ionicons name="play" size={11} color="#004590" />
                  <Text style={styles.outroVideoTempoTexto}>{outro.duracao}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </>
        ) : null}
      </Sheet>

      {/* CENTRAL DE NOTIFICAÇÕES (mais recentes) */}
      {painelAberto ? (
        <View style={styles.overlay}>
          <TouchableOpacity
            style={styles.overlayBackdrop}
            activeOpacity={1}
            onPress={() => setPainelAberto(false)}
          />
          <View style={styles.painel}>
            <View style={styles.painelHeader}>
              <Text style={styles.painelTitulo}>Notificações</Text>
              {notificacoesNaoLidas > 0 ? (
                <TouchableOpacity onPress={marcarTodasNotificacoesLidas}>
                  <Text style={styles.painelAcao}>Marcar como lidas</Text>
                </TouchableOpacity>
              ) : null}
            </View>

            {recentes.length === 0 ? (
              <Text style={styles.painelVazio}>Você não tem notificações.</Text>
            ) : (
              recentes.map(item => (
                <NotificacaoItem
                  key={item.id}
                  item={item}
                  compacto
                  onPress={abrirNotificacao}
                />
              ))
            )}

            <TouchableOpacity
              style={styles.painelVerTodas}
              onPress={() => {
                setPainelAberto(false);
                onNavigate('Notificacoes');
              }}
              activeOpacity={0.85}
            >
              <Text style={styles.painelVerTodasTexto}>Ver todas as notificações</Text>
              <Ionicons name="chevron-forward" size={16} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#ffffff'
  },
  scrollContent: {
    paddingBottom: 135
  },
  header: {
    backgroundColor: '#004590',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
    paddingTop: 16,
    paddingBottom: 28,
    paddingHorizontal: 20,
    position: 'relative',
    overflow: 'hidden'
  },
  overlayCircleTopRight: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -40,
    right: -40
  },
  overlayCircleBottomLeft: {
    position: 'absolute',
    width: 128,
    height: 128,
    borderRadius: 64,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    bottom: -48,
    left: -32
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  avatarText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold'
  },
  welcomeContainer: {
    marginLeft: 12
  },
  welcomeSmall: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 13
  },
  welcomeName: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold'
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  streakBadge: {
    backgroundColor: '#9ed5fd',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 32,
    borderRadius: 16,
    marginRight: 10
  },
  streakText: {
    color: '#002a67',
    fontWeight: 'bold',
    fontSize: 14,
    marginLeft: 4
  },
  streakAlert: {
    position: 'absolute',
    top: -2,
    right: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#f99032',
    borderWidth: 2,
    borderColor: '#004590'
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  notifBadge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#f99032',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#004590'
  },
  notifBadgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: 'bold'
  },
  balanceContainer: {
    alignItems: 'center',
    marginTop: 20
  },
  balanceLabel: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  balanceValue: {
    color: '#ffffff',
    fontSize: 44,
    fontWeight: 'bold',
    marginVertical: 4,
    letterSpacing: -1
  },
  eyeButton: {
    marginLeft: 10,
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  weeklyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 16,
    height: 28,
    borderRadius: 14,
    marginTop: 4
  },
  weeklyText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '500'
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 20
  },
  section: {
    marginBottom: 24
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  sectionTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: 'bold',
    color: '#0c121a',
    marginRight: 8
  },
  newGoalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#bee4ff',
    paddingHorizontal: 14,
    height: 32,
    borderRadius: 16
  },
  newGoalText: {
    color: '#002a67',
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 4
  },
  novaDespesaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ceedff',
    paddingHorizontal: 14,
    height: 32,
    borderRadius: 16
  },
  novaDespesaText: {
    color: '#f99032',
    fontSize: 13,
    fontWeight: 'bold',
    marginLeft: 4
  },
  seeAllText: {
    color: '#004590',
    fontSize: 14,
    fontWeight: 'bold'
  },
  emptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ceedff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 24,
    padding: 18
  },
  emptyText: {
    flex: 1,
    marginLeft: 14,
    fontSize: 14,
    color: '#3e4858',
    lineHeight: 20
  },
  goalCard: {
    backgroundColor: '#ceedff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 32,
    padding: 16,
    marginBottom: 12
  },
  goalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12
  },
  goalIconContainer: {
    width: 46,
    height: 46,
    borderRadius: 23,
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
    fontSize: 18,
    fontWeight: 'bold'
  },
  progressBarTrack: {
    height: 12,
    backgroundColor: '#ddf2ff',
    borderRadius: 6,
    overflow: 'hidden'
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6
  },
  aiCard: {
    backgroundColor: '#004590',
    borderRadius: 32,
    padding: 20,
    position: 'relative',
    overflow: 'hidden'
  },
  aiCardGlow: {
    position: 'absolute',
    width: 112,
    height: 112,
    borderRadius: 56,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    top: -24,
    right: -24
  },
  aiBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10
  },
  aiIconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#9ed5fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10
  },
  aiCardTag: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.5
  },
  aiCardBody: {
    color: '#ffffff',
    fontSize: 14,
    lineHeight: 20
  },
  nextTipButton: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#9ed5fd',
    paddingHorizontal: 12,
    height: 30,
    borderRadius: 15,
    marginTop: 14
  },
  nextTipText: {
    color: '#004590',
    fontSize: 12,
    fontWeight: 'bold',
    marginLeft: 6
  },
  videoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  videoCard: {
    width: '48%',
    backgroundColor: '#ceedff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 24,
    overflow: 'hidden',
    marginBottom: 12
  },
  videoThumbnail: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden'
  },
  posterImg: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: '100%',
    height: '100%'
  },
  playOverlay: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0, 42, 103, 0.72)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingLeft: 2
  },
  iaMiniTag: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: 'rgba(12, 18, 26, 0.55)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    height: 18,
    borderRadius: 9
  },
  iaMiniTexto: {
    color: '#ffffff',
    fontSize: 9,
    fontWeight: 'bold',
    marginLeft: 3
  },
  timeTag: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    height: 20,
    borderRadius: 10
  },
  timeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold'
  },
  videoDetails: {
    padding: 12
  },
  videoCategory: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#004590',
    textTransform: 'uppercase'
  },
  videoTitle: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0c121a',
    marginTop: 4,
    lineHeight: 18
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
    top: 64,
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
    fontSize: 17,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  painelAcao: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#004590'
  },
  painelVazio: {
    fontSize: 14,
    color: '#3e4858',
    textAlign: 'center',
    paddingVertical: 18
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
  videoModalDesc: {
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 19,
    marginBottom: 12
  },
  outrosVideosTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a',
    marginTop: 14,
    marginBottom: 8
  },
  outroVideoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f2faff',
    borderWidth: 1,
    borderColor: '#d4eafc',
    borderRadius: 16,
    padding: 10,
    marginBottom: 8
  },
  outroVideoThumb: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10
  },
  outroVideoCat: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#004590',
    textTransform: 'uppercase'
  },
  outroVideoNome: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0c121a',
    marginTop: 1
  },
  outroVideoTempo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ceedff',
    paddingHorizontal: 8,
    height: 24,
    borderRadius: 12
  },
  outroVideoTempoTexto: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#004590',
    marginLeft: 4
  }
});
