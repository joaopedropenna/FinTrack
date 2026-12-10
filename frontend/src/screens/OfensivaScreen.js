import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Animated,
  Platform
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFinance, MARCOS_OFENSIVA } from '../context/FinanceContext';
import ScreenHeader from '../components/ScreenHeader';
import { DIAS_SEMANA, adicionarDias, chaveDia } from '../utils/formatadores';

const usarDriverNativo = Platform.OS !== 'web';
const LETRAS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export default function OfensivaScreen({ onBack }) {
  const {
    streakDias,
    presencaHoje,
    diasPresenca,
    registrarPresenca,
    pontos,
    mostrarToast
  } = useFinance();

  const [mensagem, setMensagem] = useState(null);
  const escala = useRef(new Animated.Value(1)).current;

  // A chama "respira" suavemente quando a presença de hoje já foi registrada.
  useEffect(() => {
    if (!presencaHoje) {
      escala.setValue(1);
      return undefined;
    }

    const animacao = Animated.loop(
      Animated.sequence([
        Animated.timing(escala, { toValue: 1.1, duration: 900, useNativeDriver: usarDriverNativo }),
        Animated.timing(escala, { toValue: 1, duration: 900, useNativeDriver: usarDriverNativo })
      ])
    );

    // Pequeno atraso para não interromper o pulo exibido ao registrar a presença.
    const temporizador = setTimeout(() => animacao.start(), 900);

    return () => {
      clearTimeout(temporizador);
      animacao.stop();
    };
  }, [presencaHoje, escala]);

  const registrar = () => {
    const resultado = registrarPresenca();

    if (!resultado) {
      mostrarToast('Você já registrou a presença de hoje.', 'erro');
      return;
    }

    // Pulo da chama ao acender.
    Animated.sequence([
      Animated.timing(escala, { toValue: 1.5, duration: 160, useNativeDriver: usarDriverNativo }),
      Animated.spring(escala, { toValue: 1, friction: 3, useNativeDriver: usarDriverNativo })
    ]).start();

    setMensagem(
      resultado.marco
        ? `Conquista desbloqueada: ${resultado.ofensiva} dias seguidos!`
        : `Presença registrada! ${resultado.ofensiva} dias seguidos.`
    );
    mostrarToast(`+${resultado.pontos} pontos pela presença de hoje.`);
  };

  const conjunto = new Set(diasPresenca);
  const hoje = new Date();
  const chaveHoje = chaveDia(hoje);

  // Semana atual (domingo a sábado) e calendário das últimas semanas.
  const inicioCalendario = adicionarDias(hoje, -hoje.getDay() - 28);
  const celulas = [];
  for (let i = 0; i < 35; i += 1) {
    const data = adicionarDias(inicioCalendario, i);
    const chave = chaveDia(data);

    celulas.push({
      chave,
      numero: data.getDate(),
      presente: conjunto.has(chave),
      hoje: chave === chaveHoje,
      futuro: data > hoje && chave !== chaveHoje
    });
  }

  const ultimosSete = [];
  for (let i = 6; i >= 0; i -= 1) {
    const data = adicionarDias(hoje, -i);
    ultimosSete.push({
      chave: chaveDia(data),
      rotulo: DIAS_SEMANA[data.getDay()],
      presente: conjunto.has(chaveDia(data)),
      hoje: i === 0
    });
  }

  const proximoMarco = MARCOS_OFENSIVA.find(marco => marco > streakDias) || null;
  const progressoMarco = proximoMarco ? Math.min(100, Math.round((streakDias / proximoMarco) * 100)) : 100;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        <ScreenHeader titulo="Minha Ofensiva" onBack={onBack} />

        {/* CHAMA */}
        <View style={styles.chamaCard}>
          <Animated.View style={{ transform: [{ scale: escala }] }}>
            <Ionicons
              name={presencaHoje ? 'flame' : 'flame-outline'}
              size={84}
              color={presencaHoje ? '#f99032' : '#9fb3c8'}
            />
          </Animated.View>
          <Text style={styles.chamaNumero}>{streakDias}</Text>
          <Text style={styles.chamaRotulo}>
            {streakDias === 1 ? 'dia seguido' : 'dias seguidos'}
          </Text>
          <Text style={styles.chamaDica}>
            {presencaHoje
              ? 'A chama está acesa! Volte amanhã para continuar.'
              : 'A chama está apagada. Registre sua presença de hoje para acendê-la.'}
          </Text>

          <TouchableOpacity
            style={[styles.botaoPresenca, presencaHoje && styles.botaoPresencaFeito]}
            onPress={registrar}
            activeOpacity={0.85}
          >
            <Ionicons
              name={presencaHoje ? 'checkmark-circle' : 'flame'}
              size={20}
              color={presencaHoje ? '#2e9e6b' : '#ffffff'}
            />
            <Text style={[styles.botaoPresencaTexto, presencaHoje && styles.botaoPresencaTextoFeito]}>
              {presencaHoje ? 'Presença de hoje registrada' : 'Registrar presença de hoje (+10 pontos)'}
            </Text>
          </TouchableOpacity>

          {mensagem ? <Text style={styles.mensagem}>{mensagem}</Text> : null}
        </View>

        {/* ÚLTIMOS 7 DIAS */}
        <Text style={styles.secaoTitulo}>Últimos 7 dias</Text>
        <View style={styles.semana}>
          {ultimosSete.map(dia => (
            <View key={dia.chave} style={styles.semanaItem}>
              <Text style={styles.semanaRotulo}>{dia.rotulo}</Text>
              <View
                style={[
                  styles.semanaBolinha,
                  dia.presente && styles.semanaBolinhaAtiva,
                  dia.hoje && !dia.presente && styles.semanaBolinhaHoje
                ]}
              >
                {dia.presente ? <Ionicons name="flame" size={16} color="#ffffff" /> : null}
              </View>
            </View>
          ))}
        </View>

        {/* PRÓXIMA CONQUISTA */}
        <Text style={styles.secaoTitulo}>Próxima conquista</Text>
        <View style={styles.marcoCard}>
          {proximoMarco ? (
            <>
              <Text style={styles.marcoTexto}>
                Faltam {proximoMarco - streakDias} {proximoMarco - streakDias === 1 ? 'dia' : 'dias'} para
                alcançar {proximoMarco} dias seguidos.
              </Text>
              <View style={styles.marcoTrilha}>
                <View style={[styles.marcoPreenchido, { width: `${progressoMarco}%` }]} />
              </View>
            </>
          ) : (
            <Text style={styles.marcoTexto}>
              Você já conquistou todas as medalhas de ofensiva. Continue assim!
            </Text>
          )}
        </View>

        {/* MEDALHAS */}
        <View style={styles.medalhas}>
          {MARCOS_OFENSIVA.map(marco => {
            const conquistada = streakDias >= marco;

            return (
              <View key={marco} style={[styles.medalha, conquistada && styles.medalhaAtiva]}>
                <Ionicons
                  name={conquistada ? 'medal' : 'lock-closed-outline'}
                  size={22}
                  color={conquistada ? '#f99032' : '#9fb3c8'}
                />
                <Text style={[styles.medalhaNumero, conquistada && styles.medalhaNumeroAtivo]}>
                  {marco}
                </Text>
                <Text style={styles.medalhaRotulo}>dias</Text>
              </View>
            );
          })}
        </View>

        {/* CALENDÁRIO */}
        <Text style={styles.secaoTitulo}>Calendário de presença</Text>
        <View style={styles.calendario}>
          <View style={styles.calendarioCabecalho}>
            {LETRAS_SEMANA.map((letra, indice) => (
              <Text key={`${letra}-${indice}`} style={styles.calendarioLetra}>{letra}</Text>
            ))}
          </View>
          <View style={styles.calendarioGrade}>
            {celulas.map(celula => (
              <View key={celula.chave} style={styles.calendarioCelulaBox}>
                <View
                  style={[
                    styles.calendarioCelula,
                    celula.presente && styles.calendarioCelulaAtiva,
                    celula.hoje && styles.calendarioCelulaHoje,
                    celula.futuro && styles.calendarioCelulaFutura
                  ]}
                >
                  <Text
                    style={[
                      styles.calendarioNumero,
                      celula.presente && styles.calendarioNumeroAtivo,
                      celula.futuro && styles.calendarioNumeroFuturo
                    ]}
                  >
                    {celula.numero}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.rodape}>
          <Ionicons name="star" size={16} color="#004590" />
          <Text style={styles.rodapeTexto}>
            Você tem {pontos} pontos. Cada presença registrada vale 10 pontos.
          </Text>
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
  chamaCard: {
    alignItems: 'center',
    backgroundColor: '#ceedff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 28,
    paddingVertical: 22,
    paddingHorizontal: 16,
    marginBottom: 22
  },
  chamaNumero: {
    fontSize: 44,
    fontWeight: 'bold',
    color: '#0c121a',
    marginTop: 4
  },
  chamaRotulo: {
    fontSize: 15,
    fontWeight: '600',
    color: '#3e4858'
  },
  chamaDica: {
    fontSize: 13,
    color: '#3e4858',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 16,
    lineHeight: 18
  },
  botaoPresenca: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#004590',
    minHeight: 50,
    borderRadius: 25,
    paddingHorizontal: 20,
    alignSelf: 'stretch'
  },
  botaoPresencaFeito: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#b4d6ef'
  },
  botaoPresencaTexto: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 8,
    flexShrink: 1,
    textAlign: 'center'
  },
  botaoPresencaTextoFeito: {
    color: '#2e9e6b'
  },
  mensagem: {
    marginTop: 12,
    fontSize: 13,
    fontWeight: 'bold',
    color: '#004590',
    textAlign: 'center'
  },
  secaoTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0c121a',
    marginBottom: 10
  },
  semana: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e8f4fd',
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 8,
    marginBottom: 22
  },
  semanaItem: {
    alignItems: 'center',
    flex: 1
  },
  semanaRotulo: {
    fontSize: 11,
    color: '#3e4858',
    marginBottom: 6
  },
  semanaBolinha: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#eef3f8',
    justifyContent: 'center',
    alignItems: 'center'
  },
  semanaBolinhaAtiva: {
    backgroundColor: '#f99032'
  },
  semanaBolinhaHoje: {
    borderWidth: 2,
    borderColor: '#004590',
    backgroundColor: '#ffffff'
  },
  marcoCard: {
    backgroundColor: '#f2faff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 20,
    padding: 16,
    marginBottom: 12
  },
  marcoTexto: {
    fontSize: 14,
    color: '#0c121a',
    lineHeight: 20
  },
  marcoTrilha: {
    height: 10,
    backgroundColor: '#ddf2ff',
    borderRadius: 5,
    overflow: 'hidden',
    marginTop: 12
  },
  marcoPreenchido: {
    height: '100%',
    backgroundColor: '#f99032',
    borderRadius: 5
  },
  medalhas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 22
  },
  medalha: {
    width: '18%',
    alignItems: 'center',
    backgroundColor: '#f4f7fa',
    borderRadius: 16,
    paddingVertical: 10
  },
  medalhaAtiva: {
    backgroundColor: '#fff1e3'
  },
  medalhaNumero: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#9fb3c8',
    marginTop: 4
  },
  medalhaNumeroAtivo: {
    color: '#0c121a'
  },
  medalhaRotulo: {
    fontSize: 10,
    color: '#6b7788'
  },
  calendario: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e8f4fd',
    borderRadius: 22,
    padding: 12,
    marginBottom: 18
  },
  calendarioCabecalho: {
    flexDirection: 'row',
    marginBottom: 6
  },
  calendarioLetra: {
    width: '14.2857%',
    textAlign: 'center',
    fontSize: 11,
    fontWeight: 'bold',
    color: '#6b7788'
  },
  calendarioGrade: {
    flexDirection: 'row',
    flexWrap: 'wrap'
  },
  calendarioCelulaBox: {
    width: '14.2857%',
    alignItems: 'center',
    paddingVertical: 3
  },
  calendarioCelula: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#eef3f8',
    justifyContent: 'center',
    alignItems: 'center'
  },
  calendarioCelulaAtiva: {
    backgroundColor: '#f99032'
  },
  calendarioCelulaHoje: {
    borderWidth: 2,
    borderColor: '#004590'
  },
  calendarioCelulaFutura: {
    backgroundColor: '#ffffff'
  },
  calendarioNumero: {
    fontSize: 11,
    fontWeight: '600',
    color: '#3e4858'
  },
  calendarioNumeroAtivo: {
    color: '#ffffff'
  },
  calendarioNumeroFuturo: {
    color: '#c3ccd6'
  },
  rodape: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center'
  },
  rodapeTexto: {
    fontSize: 12,
    color: '#3e4858',
    marginLeft: 6,
    flexShrink: 1
  }
});
