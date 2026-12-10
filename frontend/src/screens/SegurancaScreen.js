import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Switch,
  TextInput
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '../context/FinanceContext';
import ScreenHeader from '../components/ScreenHeader';

export default function SegurancaScreen({ onBack }) {
  const {
    ocultarSaldo,
    setOcultarSaldo,
    adicionarNotificacao,
    mostrarToast
  } = useFinance();

  const [bloqueioRapido, setBloqueioRapido] = useState(true);
  const [alertaCompras, setAlertaCompras] = useState(true);

  const [pinAtual, setPinAtual] = useState('');
  const [pinNovo, setPinNovo] = useState('');
  const [pinConfirma, setPinConfirma] = useState('');
  const [pinSalvo, setPinSalvo] = useState('1234');
  const [erroPin, setErroPin] = useState('');

  const limparDigitos = (texto) => String(texto).replace(/[^0-9]/g, '').slice(0, 4);

  const salvarPin = () => {
    setErroPin('');

    if (pinAtual !== pinSalvo) {
      setErroPin('O PIN atual informado está incorreto (padrão inicial: 1234).');
      return;
    }

    if (pinNovo.length !== 4) {
      setErroPin('O novo PIN deve ter exatamente 4 números.');
      return;
    }

    if (pinNovo === '0000' || pinNovo === '1234') {
      setErroPin('Escolha um PIN menos óbvio (evite 0000 ou 1234).');
      return;
    }

    if (pinNovo !== pinConfirma) {
      setErroPin('A confirmação do novo PIN não confere.');
      return;
    }

    setPinSalvo(pinNovo);
    setPinAtual('');
    setPinNovo('');
    setPinConfirma('');

    adicionarNotificacao({
      tipo: 'sistema',
      titulo: 'PIN de segurança atualizado',
      mensagem: 'Seu código PIN de 4 dígitos foi alterado com sucesso.'
    });
    mostrarToast('PIN atualizado com sucesso!');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        <ScreenHeader
          titulo="Segurança e Senha"
          subtitulo="Proteja sua conta jovem e configure suas opções de privacidade."
          onBack={onBack}
        />

        {/* VINCULAÇÃO PARENTAL & LGPD */}
        <View style={styles.statusCard}>
          <View style={styles.statusIcone}>
            <Ionicons name="shield-checkmark" size={24} color="#2e9e6b" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.statusTitulo}>Supervisão Parental Ativa</Text>
            <Text style={styles.statusTexto}>
              Sua conta está vinculada aos seus responsáveis conforme o art. 14 da LGPD
              para proteção de dados de crianças e adolescentes.
            </Text>
          </View>
        </View>

        {/* PRIVACIDADE */}
        <Text style={styles.secaoTitulo}>Privacidade na tela</Text>
        <View style={styles.card}>
          <View style={styles.linhaSwitch}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={styles.switchTitulo}>Ocultar saldo ao abrir</Text>
              <Text style={styles.switchSub}>Esconde os valores em reais na tela inicial.</Text>
            </View>
            <Switch
              value={ocultarSaldo}
              onValueChange={setOcultarSaldo}
              trackColor={{ false: '#d5dde6', true: '#9ed5fd' }}
              thumbColor={ocultarSaldo ? '#004590' : '#f4f6f8'}
            />
          </View>

          <View style={styles.divisor} />

          <View style={styles.linhaSwitch}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={styles.switchTitulo}>Bloqueio automático rápido</Text>
              <Text style={styles.switchSub}>Pede confirmação após período sem uso.</Text>
            </View>
            <Switch
              value={bloqueioRapido}
              onValueChange={setBloqueioRapido}
              trackColor={{ false: '#d5dde6', true: '#9ed5fd' }}
              thumbColor={bloqueioRapido ? '#004590' : '#f4f6f8'}
            />
          </View>

          <View style={styles.divisor} />

          <View style={styles.linhaSwitch}>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={styles.switchTitulo}>Aviso imediato de despesas</Text>
              <Text style={styles.switchSub}>Notifica sempre que um pedido for avaliado.</Text>
            </View>
            <Switch
              value={alertaCompras}
              onValueChange={setAlertaCompras}
              trackColor={{ false: '#d5dde6', true: '#9ed5fd' }}
              thumbColor={alertaCompras ? '#004590' : '#f4f6f8'}
            />
          </View>
        </View>

        {/* ALTERAR PIN */}
        <Text style={styles.secaoTitulo}>Alterar PIN de acesso (4 dígitos)</Text>
        <View style={styles.card}>
          <Text style={styles.rotulo}>PIN atual</Text>
          <TextInput
            style={styles.campo}
            value={pinAtual}
            onChangeText={(t) => setPinAtual(limparDigitos(t))}
            placeholder="Padrão inicial: 1234"
            placeholderTextColor="#8a97a8"
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
          />

          <Text style={styles.rotulo}>Novo PIN</Text>
          <TextInput
            style={styles.campo}
            value={pinNovo}
            onChangeText={(t) => setPinNovo(limparDigitos(t))}
            placeholder="Digite 4 números"
            placeholderTextColor="#8a97a8"
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
          />

          <Text style={styles.rotulo}>Confirmar novo PIN</Text>
          <TextInput
            style={styles.campo}
            value={pinConfirma}
            onChangeText={(t) => setPinConfirma(limparDigitos(t))}
            placeholder="Repita os 4 números"
            placeholderTextColor="#8a97a8"
            keyboardType="number-pad"
            secureTextEntry
            maxLength={4}
          />

          {erroPin ? <Text style={styles.erro}>{erroPin}</Text> : null}

          <TouchableOpacity style={styles.botao} onPress={salvarPin} activeOpacity={0.85}>
            <Ionicons name="key-outline" size={18} color="#ffffff" />
            <Text style={styles.botaoTexto}>Salvar novo PIN</Text>
          </TouchableOpacity>
        </View>

        {/* REGRAS DE OURO */}
        <Text style={styles.secaoTitulo}>Regras de segurança digital</Text>
        <View style={styles.dicaCard}>
          <View style={styles.dicaLinha}>
            <Ionicons name="close-circle-outline" size={18} color="#c0392b" />
            <Text style={styles.dicaTexto}>
              Nunca informe senhas, códigos recebidos por SMS ou fotos de cartões em jogos ou chats.
            </Text>
          </View>
          <View style={styles.dicaLinha}>
            <Ionicons name="checkmark-circle-outline" size={18} color="#2e9e6b" />
            <Text style={styles.dicaTexto}>
              Em caso de dúvida sobre uma compra ou site, fale sempre com seus pais ou responsáveis.
            </Text>
          </View>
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
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e4f6ec',
    borderWidth: 1,
    borderColor: '#b5dec7',
    borderRadius: 22,
    padding: 14,
    marginBottom: 22
  },
  statusIcone: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  statusTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1e6f4c'
  },
  statusTexto: {
    fontSize: 12,
    color: '#2c5844',
    lineHeight: 17,
    marginTop: 2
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
    marginBottom: 22
  },
  linhaSwitch: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4
  },
  switchTitulo: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  switchSub: {
    fontSize: 12,
    color: '#6b7788',
    marginTop: 2
  },
  divisor: {
    height: 1,
    backgroundColor: '#e3f0fb',
    marginVertical: 10
  },
  rotulo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0c121a',
    marginBottom: 6,
    marginTop: 8
  },
  campo: {
    height: 46,
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#0c121a',
    backgroundColor: '#ffffff'
  },
  erro: {
    color: '#c0392b',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 10
  },
  botao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#004590',
    height: 48,
    borderRadius: 24,
    marginTop: 16
  },
  botaoTexto: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: 'bold',
    marginLeft: 8
  },
  dicaCard: {
    backgroundColor: '#f2faff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 20,
    padding: 14
  },
  dicaLinha: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 8
  },
  dicaTexto: {
    flex: 1,
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 18,
    marginLeft: 8
  }
});
