import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Platform,
  TouchableOpacity,
  SafeAreaView,
  useWindowDimensions
} from 'react-native';
import { FinanceProvider } from './src/context/FinanceContext';

import HomeScreen from './src/screens/HomeScreen';
import MetasScreen from './src/screens/MetasScreen';
import NovaDespesaScreen from './src/screens/NovaDespesaScreen';
import ConfirmacaoScreen from './src/screens/ConfirmacaoScreen';
import AprenderScreen from './src/screens/AprenderScreen';
import PerfilScreen from './src/screens/PerfilScreen';
import PainelPaisScreen from './src/screens/PainelPaisScreen';
import NotificacoesScreen from './src/screens/NotificacoesScreen';
import OfensivaScreen from './src/screens/OfensivaScreen';
import SegurancaScreen from './src/screens/SegurancaScreen';
import AjudaScreen from './src/screens/AjudaScreen';
import SobreScreen from './src/screens/SobreScreen';
import BottomNavBar from './src/components/BottomNavBar';
import Toast from './src/components/Toast';

const ABAS = ['Home', 'Metas', 'Aprender', 'Perfil'];

export default function App() {
  // Controle de Papel (Role-Based):
  // 'child' = Aplicativo do Filho/Dependente (Léo)
  // 'parent' = Aplicativo do Responsável/Pais (Painel de Aprovações - RF08)
  const [activeRole, setActiveRole] = useState('child');

  // Pilha de navegação: abas reiniciam a pilha; demais telas são empilhadas
  // e podem voltar para a tela de origem.
  const [pilha, setPilha] = useState([{ nome: 'Home', params: null }]);
  const telaAtual = pilha[pilha.length - 1];
  const currentScreen = telaAtual.nome;
  const abaAtiva = pilha[0].nome;

  const navegar = useCallback((nome, params = null) => {
    setPilha(prev =>
      ABAS.includes(nome)
        ? [{ nome, params }]
        : [...prev, { nome, params }]
    );
  }, []);

  const voltar = useCallback(() => {
    setPilha(prev => (prev.length > 1 ? prev.slice(0, -1) : prev));
  }, []);

  const { height: windowHeight, width: windowWidth } = useWindowDimensions();

  const isWeb = Platform.OS === 'web';

  // Detecta se a visualização está em dispositivo móvel real (largura < 500px) ou desktop/notebook
  const isMobileViewport = isWeb && windowWidth < 500;

  // Altura responsiva:
  // - No celular real: preenche dinamicamente o espaço restante respeitando a barra de status do topo (notch)
  // - No desktop/notebook: moldura fixa elegante centralizada
  const shellHeight = isWeb
    ? (isMobileViewport ? Math.max(500, windowHeight - 110) : Math.max(520, Math.min(800, windowHeight - 96)))
    : '100%';

  const shellWidth = isWeb
    ? Math.min(410, windowWidth - (isMobileViewport ? 16 : 32))
    : '100%';

  // Se a tela for muito baixa (ex: altura menor que 680px), alinha no topo para nunca cortar o seletor
  const shouldCenter = isWeb ? (isMobileViewport ? false : windowHeight >= 680) : true;

  // Renderização das telas do Dependente
  const renderChildScreen = () => {
    switch (currentScreen) {
      case 'NovaDespesa':
        return <NovaDespesaScreen onNavigate={navegar} />;
      case 'Confirmacao':
        return <ConfirmacaoScreen onNavigate={navegar} />;
      case 'Metas':
        return <MetasScreen onNavigate={navegar} params={telaAtual.params} />;
      case 'Aprender':
        return <AprenderScreen onNavigate={navegar} params={telaAtual.params} />;
      case 'Perfil':
        return <PerfilScreen onNavigate={navegar} />;
      case 'Notificacoes':
        return <NotificacoesScreen onNavigate={navegar} onBack={voltar} />;
      case 'Ofensiva':
        return <OfensivaScreen onBack={voltar} />;
      case 'Seguranca':
        return <SegurancaScreen onBack={voltar} />;
      case 'Ajuda':
        return <AjudaScreen onBack={voltar} />;
      case 'Sobre':
        return <SobreScreen onBack={voltar} />;
      case 'Home':
      default:
        return <HomeScreen onNavigate={navegar} />;
    }
  };

  const showBottomNav = activeRole === 'child' && !['NovaDespesa', 'Confirmacao'].includes(currentScreen);

  return (
    <FinanceProvider>
      <SafeAreaView
        style={[
          styles.outerContainer,
          isWeb && {
            justifyContent: shouldCenter ? 'center' : 'flex-start',
            paddingTop: isMobileViewport ? 52 : 14,
            paddingBottom: isMobileViewport ? 16 : 14,
            paddingHorizontal: isMobileViewport ? 10 : 16
          }
        ]}
      >

        {/* SELETOR RÁPIDO DE APLICATIVO (FILHO / PAIS) PARA TESTES DA EQUIPE */}
        <View
          style={[
            styles.roleSwitcherContainer,
            isWeb && { maxWidth: shellWidth },
            isMobileViewport && {
              marginHorizontal: 0,
              marginTop: 0,
              marginBottom: 10
            }
          ]}
        >
          <TouchableOpacity
            style={[
              styles.roleButton,
              activeRole === 'child' && styles.roleButtonActive
            ]}
            onPress={() => {
              setActiveRole('child');
              navegar('Home');
            }}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.roleText,
                activeRole === 'child' && styles.roleTextActive
              ]}
              numberOfLines={1}
            >
              👦 Filho (Léo)
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.roleButton,
              activeRole === 'parent' && styles.roleButtonActive
            ]}
            onPress={() => setActiveRole('parent')}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.roleText,
                activeRole === 'parent' && styles.roleTextActive
              ]}
              numberOfLines={1}
            >
              🛡️ Pais (Controle)
            </Text>
          </TouchableOpacity>
        </View>

        {/* CASCA DO CELULAR */}
        <View
          style={[
            styles.appShell,
            isWeb && {
              height: shellHeight,
              width: shellWidth,
              borderRadius: 32,
              borderWidth: 2,
              borderColor: '#1e293b',
              maxHeight: isMobileViewport ? '100%' : 800
            }
          ]}
        >
          {activeRole === 'child' ? (
            <>
              {renderChildScreen()}
              {showBottomNav && (
                <BottomNavBar
                  activeTab={abaAtiva}
                  onSelectTab={navegar}
                />
              )}
            </>
          ) : (
            <PainelPaisScreen onBackToChild={() => setActiveRole('child')} />
          )}
          <Toast />
        </View>

      </SafeAreaView>
    </FinanceProvider>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: '#0c121a',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Platform.OS === 'web' ? 14 : 0,
    paddingHorizontal: Platform.OS === 'web' ? 16 : 0,
    ...Platform.select({
      web: {
        minHeight: '100vh',
        height: '100vh',
        overflowY: 'auto'
      }
    })
  },
  roleSwitcherContainer: {
    flexDirection: 'row',
    backgroundColor: '#16202c',
    padding: 4,
    borderRadius: 24,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#2a3b52',
    width: '100%',
    maxWidth: 420,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4
  },
  roleButton: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center'
  },
  roleButtonActive: {
    backgroundColor: '#004590',
    shadowColor: '#004590',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2
  },
  roleText: {
    color: '#94a3b8',
    fontSize: 13,
    fontWeight: 'bold',
    textAlign: 'center'
  },
  roleTextActive: {
    color: '#ffffff'
  },
  appShell: {
    width: '100%',
    maxWidth: 420,
    height: '100%',
    maxHeight: Platform.OS === 'web' ? 800 : '100%',
    backgroundColor: '#ffffff',
    borderRadius: Platform.OS === 'web' ? 36 : 0,
    borderWidth: Platform.OS === 'web' ? 6 : 0,
    borderColor: '#1e293b',
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.5,
    shadowRadius: 24,
    elevation: 12
  }
});
