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

export default function AprenderScreen({ onNavigate }) {
  const {
    pontos,
    aulasConcluidas,
    concluirAula,
    resgates,
    resgatarRecompensa,
    mostrarToast
  } = useFinance();

  const [categoria, setCategoria] = useState('Todas');
  const [recompensasAbertas, setRecompensasAbertas] = useState(false);

  const nivel = obterNivel(pontos);
  const aulasFiltradas = categoria === 'Todas'
    ? AULAS
    : AULAS.filter(aula => aula.categoria === categoria);
  const progressoAulas = Math.round((aulasConcluidas.length / AULAS.length) * 100);

  // Redireciona diretamente para os vídeos do tema/título no YouTube e credita os pontos.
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

    const ganhouPontos = concluirAula(aula);
    if (ganhouPontos) {
      mostrarToast(`Abrindo no YouTube! +${aula.pontos} pontos adicionados.`);
    } else {
      mostrarToast(`Abrindo "${aula.titulo}" no YouTube.`);
    }
  };

  const resgatar = (recompensa) => {
    const resultado = resgatarRecompensa(recompensa);

    if (!resultado.ok) {
      mostrarToast(resultado.erro, 'erro');
      return;
    }

    mostrarToast(`"${recompensa.titulo}" resgatada! Combine com seus responsáveis.`);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        <ScreenHeader
          titulo="Aprender & Recompensas"
          subtitulo="Toque em um tema para assistir vídeos educativos no YouTube e acumular pontos."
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
            <Text style={styles.progressoTitulo}>Temas assistidos</Text>
            <Text style={styles.progressoValor}>
              {aulasConcluidas.length} de {AULAS.length}
            </Text>
          </View>
          <View style={styles.progressoTrilha}>
            <View style={[styles.progressoPreenchido, { width: `${progressoAulas}%` }]} />
          </View>
        </View>

        <Text style={styles.sectionTitle}>Vídeos no YouTube por tema</Text>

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

        {/* GRID DE TEMAS (REDIRECIONAMENTO AO YOUTUBE) */}
        <View style={styles.lessonsGrid}>
          {aulasFiltradas.map((aula) => {
            const concluida = aulasConcluidas.includes(aula.id);

            return (
              <TouchableOpacity
                key={aula.id}
                style={styles.lessonCard}
                onPress={() => abrirNoYoutube(aula)}
                activeOpacity={0.85}
              >
                <View style={[styles.lessonBanner, { backgroundColor: aula.cor }]}>
                  <Ionicons name={aula.icone} size={32} color="#ffffff" />
                  <View style={styles.ytPill}>
                    <Ionicons name="logo-youtube" size={12} color="#ff4d4f" />
                    <Text style={styles.ytPillText}>YouTube</Text>
                  </View>
                  <View style={styles.timeTag}>
                    <Ionicons
                      name={concluida ? 'checkmark-circle' : 'open-outline'}
                      size={11}
                      color="#ffffff"
                    />
                    <Text style={styles.timeText}>{concluida ? 'Assistido' : aula.duracao}</Text>
                  </View>
                </View>
                <View style={styles.lessonBody}>
                  <Text style={styles.lessonCategoria}>{aula.categoria}</Text>
                  <Text style={styles.lessonTitle} numberOfLines={3}>{aula.titulo}</Text>
                  <View style={styles.lessonFooter}>
                    <Text style={styles.lessonBonus}>
                      {concluida ? 'Pontos recebidos' : `+${aula.pontos} pts`}
                    </Text>
                    <Ionicons name="arrow-forward-circle" size={18} color="#004590" />
                  </View>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>

      </ScrollView>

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
