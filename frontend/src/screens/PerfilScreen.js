import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  ScrollView
} from 'react-native';
import { useFinance } from '../context/FinanceContext';
import { Ionicons, Feather } from '@expo/vector-icons';
import { obterNivel } from '../data/conteudo';
import { formatarDataHora, formatarMoeda } from '../utils/formatadores';

export default function PerfilScreen({ onNavigate }) {
  const {
    streakDias,
    pontos,
    notificacoesNaoLidas,
    historicoDespesas,
    limiteDiario
  } = useFinance();

  const nivel = obterNivel(pontos);
  const ultimasDespesas = historicoDespesas.slice(0, 3);

  const corStatus = (status) => {
    if (status === 'Aprovada') return '#2e9e6b';
    if (status === 'Negada') return '#c0392b';
    return '#f99032';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>

        {/* HEADER DO PERFIL */}
        <View style={styles.profileHeader}>
          <View style={styles.avatarLarge}>
            <Text style={styles.avatarLargeText}>L</Text>
          </View>
          <Text style={styles.userName}>Léo Silva</Text>
          <View style={styles.userRoleBadge}>
            <Ionicons name="person-outline" size={13} color="#004590" />
            <Text style={styles.userRoleText}>Dependente · Conta Jovem</Text>
          </View>
          <Text style={styles.limitInfo}>
            Limite diário configurado: {formatarMoeda(limiteDiario)}
          </Text>
        </View>

        {/* ESTATÍSTICAS INTERATIVAS */}
        <View style={styles.statsRow}>
          <TouchableOpacity
            style={styles.statCard}
            onPress={() => onNavigate('Ofensiva')}
            activeOpacity={0.8}
          >
            <Ionicons name="flame" size={24} color="#f99032" />
            <Text style={styles.statValue}>{streakDias} dias</Text>
            <Text style={styles.statLabel}>Ofensiva</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => onNavigate('Aprender')}
            activeOpacity={0.8}
          >
            <Ionicons name="star" size={24} color="#f59f00" />
            <Text style={styles.statValue}>{pontos}</Text>
            <Text style={styles.statLabel}>Pontos</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.statCard}
            onPress={() => onNavigate('Aprender')}
            activeOpacity={0.8}
          >
            <Feather name="award" size={24} color="#004590" />
            <Text style={styles.statValue}>Nível {nivel.numero}</Text>
            <Text style={styles.statLabel} numberOfLines={1}>{nivel.nome}</Text>
          </TouchableOpacity>
        </View>

        {/* HISTÓRICO RECENTE DE PEDIDOS */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Meus pedidos recentes</Text>
            <TouchableOpacity onPress={() => onNavigate('NovaDespesa')}>
              <Text style={styles.linkText}>+ Novo pedido</Text>
            </TouchableOpacity>
          </View>

          {ultimasDespesas.length === 0 ? (
            <View style={styles.emptyHistory}>
              <Text style={styles.emptyHistoryText}>Nenhuma despesa registrada ainda.</Text>
            </View>
          ) : (
            ultimasDespesas.map(item => (
              <View key={item.id} style={styles.historyItem}>
                <View style={styles.historyIcon}>
                  <Text style={{ fontSize: 18 }}>{item.icone || '🏷️'}</Text>
                </View>
                <View style={styles.historyInfo}>
                  <Text style={styles.historyTitle} numberOfLines={1}>{item.descricao}</Text>
                  <Text style={styles.historyDate}>
                    {item.data ? formatarDataHora(new Date(item.data).getTime()) : item.categoria}
                  </Text>
                </View>
                <View style={styles.historyRight}>
                  <Text style={styles.historyValue}>{formatarMoeda(item.valor)}</Text>
                  <Text style={[styles.historyStatus, { color: corStatus(item.status) }]}>
                    {item.status}
                  </Text>
                </View>
              </View>
            ))
          )}
        </View>

        {/* CONFIGURAÇÕES GERAIS */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Configurações</Text>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => onNavigate('Notificacoes')}
            activeOpacity={0.8}
          >
            <Ionicons name="notifications-outline" size={22} color="#004590" style={styles.menuIcon} />
            <Text style={styles.menuText}>Notificações</Text>
            {notificacoesNaoLidas > 0 ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{notificacoesNaoLidas}</Text>
              </View>
            ) : null}
            <Ionicons name="chevron-forward" size={18} color="#b4d6ef" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => onNavigate('Ofensiva')}
            activeOpacity={0.8}
          >
            <Ionicons name="flame-outline" size={22} color="#004590" style={styles.menuIcon} />
            <Text style={styles.menuText}>Frequência e Ofensiva</Text>
            <Ionicons name="chevron-forward" size={18} color="#b4d6ef" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => onNavigate('Seguranca')}
            activeOpacity={0.8}
          >
            <Ionicons name="lock-closed-outline" size={22} color="#004590" style={styles.menuIcon} />
            <Text style={styles.menuText}>Segurança e Senha</Text>
            <Ionicons name="chevron-forward" size={18} color="#b4d6ef" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => onNavigate('Ajuda')}
            activeOpacity={0.8}
          >
            <Ionicons name="help-circle-outline" size={22} color="#004590" style={styles.menuIcon} />
            <Text style={styles.menuText}>Ajuda e Suporte</Text>
            <Ionicons name="chevron-forward" size={18} color="#b4d6ef" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => onNavigate('Sobre')}
            activeOpacity={0.8}
          >
            <Ionicons name="information-circle-outline" size={22} color="#004590" style={styles.menuIcon} />
            <Text style={styles.menuText}>Sobre o FinTrack</Text>
            <Ionicons name="chevron-forward" size={18} color="#b4d6ef" />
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
    paddingTop: 24,
    paddingBottom: 110
  },
  profileHeader: {
    alignItems: 'center',
    marginBottom: 22
  },
  avatarLarge: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#004590',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12
  },
  avatarLargeText: {
    color: '#ffffff',
    fontSize: 32,
    fontWeight: 'bold'
  },
  userName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  userRoleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ceedff',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    marginTop: 6
  },
  userRoleText: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#004590',
    marginLeft: 5
  },
  limitInfo: {
    fontSize: 12,
    color: '#6b7788',
    marginTop: 8
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24
  },
  statCard: {
    width: '31%',
    backgroundColor: '#ceedff',
    borderWidth: 1,
    borderColor: '#b4d6ef',
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 6,
    alignItems: 'center'
  },
  statValue: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0c121a',
    marginTop: 6
  },
  statLabel: {
    fontSize: 11,
    color: '#3e4858',
    marginTop: 2
  },
  section: {
    marginBottom: 22
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0c121a',
    marginBottom: 8
  },
  linkText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#004590',
    marginBottom: 8
  },
  emptyHistory: {
    backgroundColor: '#f8fcff',
    borderWidth: 1,
    borderColor: '#e8f4fd',
    borderRadius: 18,
    padding: 16,
    alignItems: 'center'
  },
  emptyHistoryText: {
    fontSize: 13,
    color: '#6b7788'
  },
  historyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fcff',
    borderWidth: 1,
    borderColor: '#e8f4fd',
    borderRadius: 18,
    padding: 12,
    marginBottom: 8
  },
  historyIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#ceedff',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12
  },
  historyInfo: {
    flex: 1,
    marginRight: 8
  },
  historyTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  historyDate: {
    fontSize: 11,
    color: '#6b7788',
    marginTop: 2
  },
  historyRight: {
    alignItems: 'flex-end'
  },
  historyValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#0c121a'
  },
  historyStatus: {
    fontSize: 11,
    fontWeight: 'bold',
    marginTop: 2
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e8f4fd',
    borderRadius: 18,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginBottom: 10
  },
  menuIcon: {
    marginRight: 12
  },
  menuText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: '#0c121a'
  },
  badge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#f99032',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
    marginRight: 8
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: 'bold'
  }
});
