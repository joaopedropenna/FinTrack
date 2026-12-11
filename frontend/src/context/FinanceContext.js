import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef
} from 'react';
import { adicionarDias, chaveDia, formatarMoeda } from '../utils/formatadores';

// URL da API: detecta automaticamente a porta 3000 no Codespaces.
const API_BASE_URL = (() => {
  const configurada = process.env.EXPO_PUBLIC_API_URL;

  if (configurada) {
    return configurada.replace(/\/$/, '');
  }

  if (
    typeof window !== 'undefined' &&
    window.location.hostname.endsWith('.app.github.dev')
  ) {
    const host = window.location.hostname.replace(
      /-\d+\.app\.github\.dev$/,
      '-3000.app.github.dev'
    );

    return `https://${host}`;
  }

  return 'http://localhost:3000';
})();

const iconesPorCategoria = {
  Jogos: '🎮',
  Comida: '🍴',
  Compras: '🛍️',
  Transporte: '🚌',
  Presente: '🎁',
  Outros: '🏷️'
};

export const MARCOS_OFENSIVA = [3, 7, 14, 30, 60];
const PONTOS_PRESENCA = 10;

// Padroniza os registros recebidos do MongoDB (suporta tanto campos legados quanto o schema atual).
const normalizarStatusTransacao = (bruto) => {
  const s = String(bruto || '').trim().toLowerCase();
  if (s === 'aprovada') return 'Aprovada';
  if (s === 'rejeitada' || s === 'negada') return 'Negada';
  return 'Pendente';
};

const normalizarTipoTransacao = (bruto) => {
  const t = String(bruto || '').trim().toLowerCase();
  if (t === 'receita') return 'Receita';
  return 'Despesa';
};

const normalizarTransacao = (item) => ({
  ...item,
  id: String(item._id || item.id),
  descricao: item.descricao || item.categoria || 'Nova despesa',
  valor: Number(item.valor) || 0,
  categoria: item.categoria || 'Outros',
  tipo: normalizarTipoTransacao(item.tipo),
  status: normalizarStatusTransacao(item.status || item.statusAprovacao),
  data: item.data || item.createdAt || new Date().toISOString(),
  icone: iconesPorCategoria[item.categoria] || '🏷️'
});

// Função central para comunicação com o backend.
const requisicaoAPI = async (rota, opcoes = {}) => {
  let resposta;

  try {
    resposta = await fetch(`${API_BASE_URL}${rota}`, opcoes);
  } catch (error) {
    throw new Error(
      `Não foi possível acessar a API em ${API_BASE_URL}. Verifique se o backend está iniciado e a porta 3000 está disponível.`
    );
  }

  const dados = await resposta.json().catch(() => ({}));

  if (!resposta.ok) {
    throw new Error(
      dados.erro ||
      dados.error ||
      dados.message ||
      `Erro na API: HTTP ${resposta.status}`
    );
  }

  return dados;
};

const TRANSACOES_INICIAIS_OFFLINE = [
  {
    id: 'demo-1',
    descricao: 'Skin no Jogo',
    valor: 25.00,
    categoria: 'Jogos',
    tipo: 'Despesa',
    status: 'Pendente',
    icone: '🎮',
    data: new Date().toISOString()
  },
  {
    id: 'demo-2',
    descricao: 'Lanche na Cantina',
    valor: 15.50,
    categoria: 'Comida',
    tipo: 'Despesa',
    status: 'Pendente',
    icone: '🍴',
    data: new Date().toISOString()
  }
];

const METAS_INICIAIS = [
  {
    id: '1',
    titulo: 'Comprar um videogame novo',
    valorAtual: 210.00,
    valorTotal: 350.00,
    porcentagem: 60,
    cor: '#004590',
    icone: 'gamepad'
  },
  {
    id: '2',
    titulo: 'Bicicleta nova',
    valorAtual: 90.00,
    valorTotal: 600.00,
    porcentagem: 15,
    cor: '#2b88c0',
    icone: 'bicycle'
  }
];

const PREFERENCIAS_INICIAIS = {
  despesa: true,
  meta: true,
  aula: true,
  ofensiva: true,
  recompensa: true,
  sistema: true
};

const criarNotificacoesIniciais = () => {
  const agora = Date.now();
  const minuto = 60 * 1000;
  const hora = 60 * minuto;
  const dia = 24 * hora;

  return [
    {
      id: 'n-seed-1',
      tipo: 'aula',
      titulo: 'Nova aula disponível',
      mensagem: '"O que são juros?" já está na aba Aprender. Faça o quiz e ganhe 50 pontos.',
      destino: 'Aprender',
      data: agora - 25 * minuto,
      lida: false
    },
    {
      id: 'n-seed-2',
      tipo: 'ofensiva',
      titulo: 'Mantenha sua ofensiva',
      mensagem: 'Você está há 7 dias seguidos no FinTrack. Registre sua presença de hoje para continuar.',
      destino: 'Ofensiva',
      data: agora - 2 * hora,
      lida: false
    },
    {
      id: 'n-seed-3',
      tipo: 'meta',
      titulo: 'Meta em andamento',
      mensagem: '"Comprar um videogame novo" chegou a 60% do objetivo.',
      destino: 'Metas',
      data: agora - dia - 3 * hora,
      lida: true
    },
    {
      id: 'n-seed-4',
      tipo: 'despesa',
      titulo: 'Despesa aprovada',
      mensagem: 'Seus responsáveis aprovaram o pedido de R$ 12,00 em Lanche.',
      destino: null,
      data: agora - 2 * dia - 5 * hora,
      lida: true
    },
    {
      id: 'n-seed-5',
      tipo: 'sistema',
      titulo: 'Rendimento semanal',
      mensagem: 'Seu saldo rendeu R$ 24,50 esta semana.',
      destino: null,
      data: agora - 4 * dia,
      lida: true
    },
    {
      id: 'n-seed-6',
      tipo: 'sistema',
      titulo: 'Bem-vindo ao FinTrack',
      mensagem: 'Acompanhe seu saldo, crie metas e aprenda sobre dinheiro de um jeito divertido.',
      destino: null,
      data: agora - 6 * dia,
      lida: true
    }
  ];
};

// Presença nos 7 dias anteriores a hoje (ofensiva inicial de 7 dias).
const criarPresencaInicial = () => {
  const hoje = new Date();
  const dias = [];

  for (let i = 7; i >= 1; i -= 1) {
    dias.push(chaveDia(adicionarDias(hoje, -i)));
  }

  return dias;
};

// Conta dias consecutivos terminando hoje (ou ontem, se hoje ainda não foi marcado).
const calcularOfensiva = (dias) => {
  const conjunto = new Set(dias);
  const hoje = new Date();
  let cursor = conjunto.has(chaveDia(hoje)) ? hoje : adicionarDias(hoje, -1);
  let total = 0;

  while (conjunto.has(chaveDia(cursor))) {
    total += 1;
    cursor = adicionarDias(cursor, -1);
  }

  return total;
};

const arredondar = (valor) => Number(Number(valor).toFixed(2));

const calcularPorcentagem = (atual, total) =>
  total > 0 ? Math.min(100, Math.round((atual / total) * 100)) : 0;

const FinanceContext = createContext();

export const FinanceProvider = ({ children }) => {
  const [saldo, setSaldo] = useState(148.75);
  const [rendimentoSemanal, setRendimentoSemanal] = useState(24.50);
  const [pontos, setPontos] = useState(150);
  const [limiteDiario, setLimiteDiario] = useState(50.00);
  const [ocultarSaldo, setOcultarSaldo] = useState(false);

  const [metas, setMetas] = useState(METAS_INICIAIS);

  // Transações sincronizadas com a API (com contingência local RF06 quando offline/Render).
  const [transacoes, setTransacoes] = useState(TRANSACOES_INICIAIS_OFFLINE);
  const [erroAPI, setErroAPI] = useState(null);

  // Notificações, ofensiva, aulas e recompensas.
  const [notificacoes, setNotificacoes] = useState(criarNotificacoesIniciais);
  const [preferenciasNotificacao, setPreferenciasNotificacao] = useState(PREFERENCIAS_INICIAIS);
  const [diasPresenca, setDiasPresenca] = useState(criarPresencaInicial);
  const [aulasConcluidas, setAulasConcluidas] = useState([]);
  const [videosIniciados, setVideosIniciados] = useState([]);
  const [resultadosQuiz, setResultadosQuiz] = useState({});
  const [notificacoesPais, setNotificacoesPais] = useState([]);
  const [resgates, setResgates] = useState([]);

  // Aviso rápido exibido na parte de baixo da tela.
  const [toast, setToast] = useState(null);
  const temporizadorToast = useRef(null);

  const preferenciasRef = useRef(preferenciasNotificacao);
  preferenciasRef.current = preferenciasNotificacao;

  const mostrarToast = useCallback((mensagem, tipo = 'sucesso') => {
    if (temporizadorToast.current) {
      clearTimeout(temporizadorToast.current);
    }

    setToast({ id: Date.now(), mensagem, tipo });
    temporizadorToast.current = setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => () => {
    if (temporizadorToast.current) {
      clearTimeout(temporizadorToast.current);
    }
  }, []);

  // ---------------------------------------------------------------
  // NOTIFICAÇÕES
  // ---------------------------------------------------------------
  const adicionarNotificacao = useCallback(({ tipo, titulo, mensagem, destino = null }) => {
    if (preferenciasRef.current[tipo] === false) {
      return;
    }

    setNotificacoes(prev => [
      {
        id: `n-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        tipo,
        titulo,
        mensagem,
        destino,
        data: Date.now(),
        lida: false
      },
      ...prev
    ]);
  }, []);

  const marcarNotificacaoLida = useCallback((id) => {
    setNotificacoes(prev =>
      prev.map(item => (item.id === id ? { ...item, lida: true } : item))
    );
  }, []);

  const marcarTodasNotificacoesLidas = useCallback(() => {
    setNotificacoes(prev => prev.map(item => ({ ...item, lida: true })));
  }, []);

  const limparNotificacoesLidas = useCallback(() => {
    setNotificacoes(prev => prev.filter(item => !item.lida));
  }, []);

  const atualizarPreferenciaNotificacao = useCallback((tipo, ativo) => {
    setPreferenciasNotificacao(prev => ({ ...prev, [tipo]: ativo }));
  }, []);

  const notificacoesNaoLidas = useMemo(
    () => notificacoes.filter(item => !item.lida).length,
    [notificacoes]
  );

  const adicionarNotificacaoPais = useCallback(({ tipo = 'aula', titulo, mensagem }) => {
    setNotificacoesPais(prev => [
      {
        id: `np-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        tipo,
        titulo,
        mensagem,
        data: Date.now(),
        lida: false
      },
      ...prev
    ]);
  }, []);

  const marcarNotificacaoPaisLida = useCallback((id) => {
    setNotificacoesPais(prev =>
      prev.map(item => (item.id === id ? { ...item, lida: true } : item))
    );
  }, []);

  const marcarNotificacoesPaisLidas = useCallback(() => {
    setNotificacoesPais(prev => prev.map(item => ({ ...item, lida: true })));
  }, []);

  const limparNotificacoesPaisLidas = useCallback(() => {
    setNotificacoesPais(prev => prev.filter(item => !item.lida));
  }, []);

  const notificacoesPaisNaoLidas = useMemo(
    () => notificacoesPais.filter(item => !item.lida).length,
    [notificacoesPais]
  );

  // ---------------------------------------------------------------
  // TRANSAÇÕES (API + contingência RF06)
  // ---------------------------------------------------------------
  const carregarTransacoes = useCallback(async () => {
    try {
      const dados = await requisicaoAPI('/api/transacoes');

      if (!Array.isArray(dados)) {
        throw new Error('A API retornou uma lista inválida.');
      }

      const normalizadas = dados.map(normalizarTransacao);

      setTransacoes(prev => {
        if (normalizadas.length === 0) {
          return prev.length > 0 ? prev : TRANSACOES_INICIAIS_OFFLINE;
        }
        const locais = prev.filter(item => String(item.id).startsWith('local-'));
        return [...locais, ...normalizadas];
      });
      setErroAPI(null);

      return true;
    } catch (error) {
      // Modo contingência offline (RF06): mantém estado local sem travar a interface
      setErroAPI(null);
      return false;
    }
  }, []);

  // Atualiza a lista ao iniciar e periodicamente.
  useEffect(() => {
    carregarTransacoes();

    const intervalo = setInterval(() => {
      carregarTransacoes();
    }, 5000);

    return () => clearInterval(intervalo);
  }, [carregarTransacoes]);

  // Despesas ainda não avaliadas pelos responsáveis.
  const aprovacoesPendentes = useMemo(() => {
    return transacoes.filter(
      item =>
        item.tipo === 'Despesa' &&
        item.status === 'Pendente'
    );
  }, [transacoes]);

  // Histórico de despesas do dependente.
  const historicoDespesas = useMemo(() => {
    return transacoes
      .filter(item => item.tipo === 'Despesa')
      .sort(
        (a, b) =>
          new Date(b.data || b.createdAt || 0) -
          new Date(a.data || a.createdAt || 0)
      );
  }, [transacoes]);

  // Filho solicita uma nova despesa (API real com fallback offline RF06).
  const solicitarDespesa = async ({
    descricao,
    valor,
    categoria
  }) => {
    setErroAPI(null);

    const valorNumerico = Number(valor);
    if (!Number.isFinite(valorNumerico) || valorNumerico <= 0) {
      throw new Error('Informe um valor válido.');
    }

    const payload = {
      descricao: descricao || categoria || 'Nova despesa',
      valor: valorNumerico,
      categoria: categoria || 'Outros'
    };

    let resultado;

    try {
      const novaTransacao = await requisicaoAPI(
        '/api/transacoes',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        }
      );

      if (!novaTransacao._id && !novaTransacao.id) {
        throw new Error('A API não confirmou o salvamento.');
      }

      await carregarTransacoes();
      resultado = normalizarTransacao(novaTransacao);
    } catch (error) {
      // Fallback em memória (RF06) quando o backend local não está ativo (ex: site estático no Render)
      resultado = normalizarTransacao({
        id: `local-${Date.now()}`,
        ...payload,
        tipo: 'Despesa',
        status: 'Pendente',
        data: new Date().toISOString()
      });
      setTransacoes(prev => [resultado, ...prev]);
    }

    adicionarNotificacao({
      tipo: 'despesa',
      titulo: 'Pedido enviado',
      mensagem: `Seu pedido de ${formatarMoeda(valorNumerico)} em ${payload.descricao} foi enviado para aprovação dos seus responsáveis.`
    });

    adicionarNotificacaoPais({
      tipo: 'despesa',
      titulo: 'Nova despesa para aprovar',
      mensagem: `Léo solicitou aprovação de ${formatarMoeda(valorNumerico)} em "${payload.descricao}".`
    });

    return resultado;
  };

  // Atualiza uma despesa no backend (com fallback offline RF06).
  const atualizarStatusDespesa = async (id, acao) => {
    setErroAPI(null);

    const avisar = (item) => {
      const aprovada = acao === 'aprovar';

      adicionarNotificacao({
        tipo: 'despesa',
        titulo: aprovada ? 'Despesa aprovada' : 'Despesa negada',
        mensagem: aprovada
          ? `Seus responsáveis aprovaram o pedido de ${formatarMoeda(item?.valor)} em ${item?.descricao || 'sua despesa'}.`
          : `Seus responsáveis negaram o pedido de ${formatarMoeda(item?.valor)} em ${item?.descricao || 'sua despesa'}. O valor não foi descontado.`
      });
    };

    try {
      const resposta = await requisicaoAPI(
        `/api/aprovacoes/${encodeURIComponent(id)}/${acao}`,
        {
          method: 'PATCH'
        }
      );

      if (!resposta.transacao || (!resposta.transacao._id && !resposta.transacao.id)) {
        throw new Error('O backend não confirmou a atualização da despesa.');
      }

      await carregarTransacoes();

      if (acao === 'aprovar') {
        const valorAprovado = Number(resposta.transacao.valor) || 0;
        setSaldo(prev =>
          Math.max(0, arredondar(prev - valorAprovado))
        );
      }

      avisar(resposta.transacao);
      return true;
    } catch (error) {
      // Fallback em memória (RF06) para manter o fluxo funcional no Render/modo offline
      const novoStatus = acao === 'aprovar' ? 'Aprovada' : 'Negada';
      const alvo = transacoes.find(item => item.id === String(id));

      setTransacoes(prev =>
        prev.map(item =>
          item.id === String(id) ? { ...item, status: novoStatus } : item
        )
      );

      if (acao === 'aprovar' && alvo) {
        setSaldo(prev =>
          Math.max(0, arredondar(prev - (Number(alvo.valor) || 0)))
        );
      }

      avisar(alvo);
      return true;
    }
  };

  // Responsável aprova.
  const aprovarDespesa = (id) =>
    atualizarStatusDespesa(id, 'aprovar');

  // Responsável nega.
  const negarDespesa = (id) =>
    atualizarStatusDespesa(id, 'negar');

  // ---------------------------------------------------------------
  // PONTOS, AULAS E RECOMPENSAS
  // ---------------------------------------------------------------
  const adicionarPontos = (qtd = 50) => {
    setPontos(prev => prev + qtd);
  };

  const registrarCliqueVideo = useCallback((aulaId) => {
    setVideosIniciados(prev => (prev.includes(aulaId) ? prev : [...prev, aulaId]));
  }, []);

  const registrarRespostaQuiz = useCallback((aula, { acertos, total, minimo }) => {
    setResultadosQuiz(prev => {
      const anterior = prev[aula.id];
      const melhorAcerto = anterior ? Math.max(anterior.acertos, acertos) : acertos;
      return {
        ...prev,
        [aula.id]: {
          acertos: melhorAcerto,
          total,
          data: Date.now()
        }
      };
    });

    const aprovado = acertos >= minimo;
    const jaConcluida = aulasConcluidas.includes(aula.id);

    if (!aprovado) {
      adicionarNotificacaoPais({
        tipo: 'aula',
        titulo: `Tentativa no quiz (${acertos}/${total} acertos)`,
        mensagem: `Léo respondeu o quiz de "${aula.titulo}" e acertou ${acertos} de ${total} perguntas (mínimo ${minimo}/${total} para liberar os +${aula.pontos} pts).`
      });
      return { aprovado: false, creditouPontos: false };
    }

    if (jaConcluida) {
      adicionarNotificacaoPais({
        tipo: 'aula',
        titulo: `Quiz revisado (${acertos}/${total} acertos)`,
        mensagem: `Léo respondeu novamente o quiz de "${aula.titulo}" e acertou ${acertos} de ${total} perguntas.`
      });
      return { aprovado: true, creditouPontos: false };
    }

    setAulasConcluidas(prev => [...prev, aula.id]);
    setPontos(prev => prev + aula.pontos);

    adicionarNotificacao({
      tipo: 'aula',
      titulo: 'Aula concluída',
      mensagem: `Você concluiu "${aula.titulo}" acertando ${acertos} de ${total} no quiz e ganhou ${aula.pontos} pontos.`,
      destino: 'Aprender'
    });

    adicionarNotificacaoPais({
      tipo: 'aula',
      titulo: `Quiz concluído (${acertos}/${total} acertos)`,
      mensagem: `Léo assistiu e concluiu "${aula.titulo}", acertando ${acertos} de ${total} perguntas no quiz (+${aula.pontos} pts).`
    });

    return { aprovado: true, creditouPontos: true };
  }, [aulasConcluidas, adicionarNotificacao, adicionarNotificacaoPais]);

  const concluirAula = useCallback((aula, resultadoQuiz = null) => {
    if (resultadoQuiz && typeof resultadoQuiz.acertos === 'number') {
      const total = resultadoQuiz.total || 3;
      const minimo = resultadoQuiz.minimo || Math.min(2, total);
      const res = registrarRespostaQuiz(aula, {
        acertos: resultadoQuiz.acertos,
        total,
        minimo
      });
      return res.creditouPontos;
    }

    if (aulasConcluidas.includes(aula.id)) {
      return false;
    }

    setAulasConcluidas(prev => [...prev, aula.id]);
    setPontos(prev => prev + aula.pontos);

    adicionarNotificacao({
      tipo: 'aula',
      titulo: 'Aula concluída',
      mensagem: `Você concluiu "${aula.titulo}" e ganhou ${aula.pontos} pontos.`,
      destino: 'Aprender'
    });

    adicionarNotificacaoPais({
      tipo: 'aula',
      titulo: 'Aula concluída',
      mensagem: `Léo concluiu a aula "${aula.titulo}" (+${aula.pontos} pts).`
    });

    return true;
  }, [aulasConcluidas, adicionarNotificacao, adicionarNotificacaoPais, registrarRespostaQuiz]);

  const resgatarRecompensa = useCallback((recompensa) => {
    if (pontos < recompensa.custo) {
      return {
        ok: false,
        erro: `Faltam ${recompensa.custo - pontos} pontos para resgatar esta recompensa.`
      };
    }

    setPontos(prev => prev - recompensa.custo);
    setResgates(prev => [
      {
        id: `res-${Date.now()}`,
        titulo: recompensa.titulo,
        custo: recompensa.custo,
        data: Date.now(),
        status: 'Aguardando combinação com os responsáveis'
      },
      ...prev
    ]);

    adicionarNotificacao({
      tipo: 'recompensa',
      titulo: 'Recompensa solicitada',
      mensagem: `Você resgatou "${recompensa.titulo}" por ${recompensa.custo} pontos. Combine com seus responsáveis.`,
      destino: 'Aprender'
    });

    adicionarNotificacaoPais({
      tipo: 'recompensa',
      titulo: 'Pedido de recompensa',
      mensagem: `Léo resgatou "${recompensa.titulo}" usando ${recompensa.custo} pontos conquistados nos estudos.`
    });

    return { ok: true };
  }, [pontos, adicionarNotificacao, adicionarNotificacaoPais]);

  // ---------------------------------------------------------------
  // OFENSIVA (frequência diária)
  // ---------------------------------------------------------------
  const streakDias = useMemo(() => calcularOfensiva(diasPresenca), [diasPresenca]);

  const presencaHoje = diasPresenca.includes(chaveDia(new Date()));

  const registrarPresenca = useCallback(() => {
    const hoje = chaveDia(new Date());

    if (diasPresenca.includes(hoje)) {
      return null;
    }

    const novosDias = [...diasPresenca, hoje];
    const novaOfensiva = calcularOfensiva(novosDias);

    setDiasPresenca(novosDias);
    setPontos(prev => prev + PONTOS_PRESENCA);

    const marco = MARCOS_OFENSIVA.includes(novaOfensiva);

    adicionarNotificacao({
      tipo: 'ofensiva',
      titulo: marco ? `Conquista: ${novaOfensiva} dias seguidos` : 'Presença registrada',
      mensagem: marco
        ? `Você chegou a ${novaOfensiva} dias seguidos! +${PONTOS_PRESENCA} pontos.`
        : `Você está há ${novaOfensiva} dias seguidos no FinTrack. +${PONTOS_PRESENCA} pontos.`,
      destino: 'Ofensiva'
    });

    return { ofensiva: novaOfensiva, marco, pontos: PONTOS_PRESENCA };
  }, [diasPresenca, adicionarNotificacao]);

  // ---------------------------------------------------------------
  // METAS DE POUPANÇA
  // ---------------------------------------------------------------
  const criarMeta = useCallback(({ titulo, valorTotal, icone, cor }) => {
    const nova = {
      id: `meta-${Date.now()}`,
      titulo: String(titulo).trim(),
      valorAtual: 0,
      valorTotal: arredondar(valorTotal),
      porcentagem: 0,
      cor,
      icone
    };

    setMetas(prev => [...prev, nova]);

    adicionarNotificacao({
      tipo: 'meta',
      titulo: 'Nova meta criada',
      mensagem: `"${nova.titulo}" - objetivo de ${formatarMoeda(nova.valorTotal)}.`,
      destino: 'Metas'
    });

    return nova;
  }, [adicionarNotificacao]);

  const guardarNaMeta = useCallback((id, valor) => {
    const meta = metas.find(item => item.id === id);
    const quantia = Number(valor);

    if (!meta) {
      return { ok: false, erro: 'Meta não encontrada.' };
    }

    if (!Number.isFinite(quantia) || quantia <= 0) {
      return { ok: false, erro: 'Informe um valor maior que zero.' };
    }

    const falta = arredondar(meta.valorTotal - meta.valorAtual);

    if (falta <= 0) {
      return { ok: false, erro: 'Esta meta já foi concluída.' };
    }

    if (quantia > saldo) {
      return {
        ok: false,
        erro: `Saldo insuficiente. Você tem ${formatarMoeda(saldo)} disponível.`
      };
    }

    const guardado = Math.min(arredondar(quantia), falta);
    const novoValor = arredondar(meta.valorAtual + guardado);
    const novaPorcentagem = calcularPorcentagem(novoValor, meta.valorTotal);
    const concluida = novoValor >= meta.valorTotal;

    setMetas(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, valorAtual: novoValor, porcentagem: novaPorcentagem }
          : item
      )
    );
    setSaldo(prev => Math.max(0, arredondar(prev - guardado)));

    if (concluida) {
      setPontos(prev => prev + 50);
      adicionarNotificacao({
        tipo: 'meta',
        titulo: 'Meta conquistada',
        mensagem: `Parabéns! Você completou "${meta.titulo}" e ganhou 50 pontos.`,
        destino: 'Metas'
      });
    } else {
      const cruzou = [25, 50, 75].find(
        marco => meta.porcentagem < marco && novaPorcentagem >= marco
      );

      if (cruzou) {
        adicionarNotificacao({
          tipo: 'meta',
          titulo: `Meta em ${cruzou}%`,
          mensagem: `"${meta.titulo}" chegou a ${cruzou}% do objetivo.`,
          destino: 'Metas'
        });
      }
    }

    return { ok: true, guardado, concluida };
  }, [metas, saldo, adicionarNotificacao]);

  const removerMeta = useCallback((id) => {
    const meta = metas.find(item => item.id === id);

    if (!meta) {
      return null;
    }

    setMetas(prev => prev.filter(item => item.id !== id));

    if (meta.valorAtual > 0) {
      setSaldo(prev => arredondar(prev + meta.valorAtual));
    }

    return meta;
  }, [metas]);

  const alternarOcultarSaldo = useCallback(() => {
    setOcultarSaldo(prev => !prev);
  }, []);

  return (
    <FinanceContext.Provider
      value={{
        saldo,
        rendimentoSemanal,
        streakDias,
        pontos,
        limiteDiario,
        setLimiteDiario,
        ocultarSaldo,
        setOcultarSaldo,
        alternarOcultarSaldo,

        metas,
        setMetas,
        criarMeta,
        guardarNaMeta,
        removerMeta,

        transacoes,
        historicoDespesas,
        aprovacoesPendentes,
        erroAPI,

        carregarTransacoes,
        solicitarDespesa,
        aprovarDespesa,
        negarDespesa,

        adicionarPontos,
        aulasConcluidas,
        videosIniciados,
        registrarCliqueVideo,
        resultadosQuiz,
        registrarRespostaQuiz,
        concluirAula,
        resgates,
        resgatarRecompensa,

        notificacoesPais,
        notificacoesPaisNaoLidas,
        marcarNotificacaoPaisLida,
        marcarNotificacoesPaisLidas,
        limparNotificacoesPaisLidas,

        diasPresenca,
        presencaHoje,
        registrarPresenca,

        notificacoes,
        notificacoesNaoLidas,
        preferenciasNotificacao,
        adicionarNotificacao,
        marcarNotificacaoLida,
        marcarTodasNotificacoesLidas,
        limparNotificacoesLidas,
        atualizarPreferenciaNotificacao,

        toast,
        mostrarToast
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => useContext(FinanceContext);
