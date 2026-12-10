import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  StatusBar
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ScreenHeader from '../components/ScreenHeader';

export default function SobreScreen({ onBack }) {
  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        <ScreenHeader titulo="Sobre o FinTrack" onBack={onBack} />

        {/* IDENTIDADE */}
        <View style={styles.heroCard}>
          <View style={styles.logoCircle}>
            <Text style={styles.logoLetra}>F</Text>
          </View>
          <Text style={styles.appNome}>FinTrack</Text>
          <Text style={styles.appVersao}>Versão 1.1.0</Text>
          <Text style={styles.appResumo}>
            Educação financeira pensada para crianças e jovens aprenderem na prática a lidar com
            dinheiro, conquistar metas e tomar boas decisões em família.
          </Text>
        </View>

        {/* COMO FUNCIONA */}
        <Text style={styles.secaoTitulo}>O que você encontra aqui</Text>
        <View style={styles.card}>
          <View style={styles.pilarLinha}>
            <Ionicons name="trending-up-outline" size={20} color="#004590" />
            <View style={styles.pilarConteudo}>
              <Text style={styles.pilarTitulo}>Autonomia com acompanhamento</Text>
              <Text style={styles.pilarTexto}>
                Você registra seus pedidos de gastos, acompanha seu saldo e organiza metas com o
                apoio dos seus responsáveis.
              </Text>
            </View>
          </View>

          <View style={styles.pilarLinha}>
            <Ionicons name="sparkles-outline" size={20} color="#004590" />
            <View style={styles.pilarConteudo}>
              <Text style={styles.pilarTitulo}>Conteúdo educativo inteligente</Text>
              <Text style={styles.pilarTexto}>
                Vídeos curtos criados com IA, dicas diárias e desafios rápidos para aprender sobre
                poupança, orçamento e segurança digital.
              </Text>
            </View>
          </View>

          <View style={[styles.pilarLinha, { marginBottom: 0 }]}>
            <Ionicons name="trophy-outline" size={20} color="#004590" />
            <View style={styles.pilarConteudo}>
              <Text style={styles.pilarTitulo}>Hábitos que viram conquistas</Text>
              <Text style={styles.pilarTexto}>
                Ofensiva diária, evolução de nível e recompensas combinadas em casa para celebrar
                cada passo.
              </Text>
            </View>
          </View>
        </View>

        {/* PRIVACIDADE E PROTEÇÃO INFANTIL */}
        <Text style={styles.secaoTitulo}>Privacidade e proteção familiar</Text>
        <View style={styles.card}>
          <View style={styles.privacidadeTopo}>
            <Ionicons name="shield-checkmark" size={20} color="#2e9e6b" />
            <Text style={styles.privacidadeTitulo}>Conformidade com a LGPD (Art. 14)</Text>
          </View>
          <Text style={styles.privacidadeTexto}>
            O FinTrack foi desenhado priorizando o melhor interesse de crianças e adolescentes:
          </Text>
          <Text style={styles.itemLista}>• Sem anúncios externos ou links de compras de terceiros.</Text>
          <Text style={styles.itemLista}>• Toda movimentação financeira passa pela aprovação dos responsáveis.</Text>
          <Text style={styles.itemLista}>• Coleta apenas das informações essenciais para o uso em família.</Text>
        </View>

        {/* TERMOS RESUMIDOS */}
        <Text style={styles.secaoTitulo}>Termos de uso</Text>
        <View style={styles.card}>
          <Text style={styles.privacidadeTexto}>
            O FinTrack é uma ferramenta educativa de organização financeira familiar. Os valores,
            metas e recompensas registrados no aplicativo servem para acompanhamento pedagógico
            entre dependentes e seus responsáveis legais.
          </Text>
        </View>

        <Text style={styles.rodape}>FinTrack · Educação Financeira em Família</Text>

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
  heroCard: {
    backgroundColor: '#004590',
    borderRadius: 28,
    padding: 22,
    alignItems: 'center',
    marginBottom: 22
  },
  logoCircle: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10
  },
  logoLetra: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#004590'
  },
  appNome: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#ffffff'
  },
  appVersao: {
    fontSize: 12,
    color: '#9ed5fd',
    fontWeight: '600',
    marginTop: 2
  },
  appResumo: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 19,
    marginTop: 10
  },
  secaoTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0c121a',
    marginBottom: 10
  },
  card: {
    backgroundColor: '#f8fcff',
    borderWidth: 1,
    borderColor: '#d9ecfb',
    borderRadius: 22,
    padding: 16,
    marginBottom: 20
  },
  pilarLinha: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 14
  },
  pilarConteudo: {
    flex: 1,
    marginLeft: 12
  },
  pilarTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  pilarTexto: {
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 18,
    marginTop: 2
  },
  privacidadeTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8
  },
  privacidadeTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e6f4c',
    marginLeft: 8
  },
  privacidadeTexto: {
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 19
  },
  itemLista: {
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 19,
    marginTop: 6
  },
  rodape: {
    textAlign: 'center',
    fontSize: 12,
    color: '#8a97a8',
    marginTop: 4
  }
});
