import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  TextInput
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFinance } from '../context/FinanceContext';
import ScreenHeader from '../components/ScreenHeader';

const PERGUNTAS = [
  {
    id: 'faq-1',
    pergunta: 'Como funciona a aprovação de uma despesa?',
    resposta:
      'Ao tocar em "+ Nova Despesa", você informa o valor, a categoria e uma descrição. O pedido fica com status Pendente até que seus responsáveis aprovem ou neguem no Painel dos Pais. O saldo só é descontado se for aprovado.'
  },
  {
    id: 'faq-2',
    pergunta: 'Para que serve o limite diário?',
    resposta:
      'O limite diário é definido pelos seus responsáveis para ajudar você a planejar quanto pode gastar por dia sem comprometer sua mesada e suas metas.'
  },
  {
    id: 'faq-3',
    pergunta: 'Como ganho pontos e troco por recompensas?',
    resposta:
      'Você ganha 50 pontos ao acertar o quiz de cada aula na aba Aprender, 50 pontos ao concluir uma meta de poupança e 10 pontos por registrar presença diária na Ofensiva. Depois, pode solicitar o resgate de recompensas combinadas com seus pais.'
  },
  {
    id: 'faq-4',
    pergunta: 'O que acontece se eu excluir uma meta?',
    resposta:
      'Se a meta já tiver algum valor guardado, esse dinheiro retorna integralmente para o seu saldo disponível.'
  },
  {
    id: 'faq-5',
    pergunta: 'O que é o foguinho no topo da tela?',
    resposta:
      'É a sua Ofensiva: quantos dias seguidos você acessou o FinTrack e registrou presença para acompanhar suas finanças.'
  }
];

export default function AjudaScreen({ onBack }) {
  const { adicionarNotificacao, mostrarToast } = useFinance();

  const [aberta, setAberta] = useState(PERGUNTAS[0].id);
  const [assunto, setAssunto] = useState('');
  const [mensagem, setMensagem] = useState('');

  const alternar = (id) => {
    setAberta(prev => (prev === id ? null : id));
  };

  const enviar = () => {
    if (assunto.trim().length < 3 || mensagem.trim().length < 8) {
      mostrarToast('Preencha o assunto e descreva sua dúvida.', 'erro');
      return;
    }

    adicionarNotificacao({
      tipo: 'sistema',
      titulo: 'Mensagem enviada ao suporte',
      mensagem: `Recebemos sua mensagem sobre "${assunto.trim()}".`
    });

    setAssunto('');
    setMensagem('');
    mostrarToast('Dúvida enviada com sucesso!');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        <ScreenHeader
          titulo="Ajuda e Suporte"
          subtitulo="Tire suas dúvidas sobre o funcionamento do FinTrack."
          onBack={onBack}
        />

        <Text style={styles.secaoTitulo}>Perguntas frequentes</Text>

        {PERGUNTAS.map(item => {
          const expandida = aberta === item.id;

          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.faqCard, expandida && styles.faqCardAtivo]}
              onPress={() => alternar(item.id)}
              activeOpacity={0.85}
            >
              <View style={styles.faqTopo}>
                <Text style={styles.faqPergunta}>{item.pergunta}</Text>
                <Ionicons
                  name={expandida ? 'chevron-up' : 'chevron-down'}
                  size={18}
                  color="#004590"
                />
              </View>
              {expandida ? <Text style={styles.faqResposta}>{item.resposta}</Text> : null}
            </TouchableOpacity>
          );
        })}

        <Text style={[styles.secaoTitulo, { marginTop: 14 }]}>Enviar dúvida ou sugestão</Text>
        <View style={styles.formCard}>
          <Text style={styles.rotulo}>Assunto</Text>
          <TextInput
            style={styles.campo}
            value={assunto}
            onChangeText={setAssunto}
            placeholder="Ex.: Dúvida sobre metas"
            placeholderTextColor="#8a97a8"
            maxLength={50}
          />

          <Text style={styles.rotulo}>Mensagem</Text>
          <TextInput
            style={[styles.campo, styles.campoArea]}
            value={mensagem}
            onChangeText={setMensagem}
            placeholder="Escreva como podemos ajudar..."
            placeholderTextColor="#8a97a8"
            multiline
            maxLength={300}
          />

          <TouchableOpacity style={styles.botao} onPress={enviar} activeOpacity={0.85}>
            <Ionicons name="paper-plane-outline" size={18} color="#ffffff" />
            <Text style={styles.botaoTexto}>Enviar mensagem</Text>
          </TouchableOpacity>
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
  secaoTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0c121a',
    marginBottom: 10
  },
  faqCard: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2effa',
    borderRadius: 18,
    padding: 14,
    marginBottom: 10
  },
  faqCardAtivo: {
    backgroundColor: '#f2faff',
    borderColor: '#b4d6ef'
  },
  faqTopo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  faqPergunta: {
    flex: 1,
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a',
    marginRight: 10
  },
  faqResposta: {
    fontSize: 13,
    color: '#3e4858',
    lineHeight: 19,
    marginTop: 10
  },
  formCard: {
    backgroundColor: '#f8fcff',
    borderWidth: 1,
    borderColor: '#d9ecfb',
    borderRadius: 22,
    padding: 16
  },
  rotulo: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0c121a',
    marginBottom: 6,
    marginTop: 6
  },
  campo: {
    height: 46,
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 14,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#0c121a',
    backgroundColor: '#ffffff'
  },
  campoArea: {
    height: 96,
    paddingTop: 12,
    textAlignVertical: 'top'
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
  }
});
