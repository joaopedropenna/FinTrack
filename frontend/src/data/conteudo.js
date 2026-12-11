// Conteúdo educativo e vídeos próprios gerados por IA exibidos no aplicativo.

// Vídeos educativos próprios da seção "Aprender Finanças" na tela inicial
// (independentes da trilha gamificada de Aprender & Recompensas).
export const VIDEOS_HOME = [
  {
    id: 'vid-mesada',
    titulo: 'Como economizar sua mesada',
    categoria: 'Poupança',
    emoji: '🐷',
    icone: 'wallet-outline',
    cor: '#2b88c0',
    duracao: '0:38',
    arquivoVideo: '/videos/mesada.mp4?v=2',
    poster: '/videos/mesada_poster.png?v=2',
    descricao: 'Aprenda a regra dos 3 potinhos para guardar parte da mesada sem deixar de curtir.',
    cenas: [
      {
        titulo: '1. O segredo dos 3 potinhos',
        fala: 'Ao receber sua mesada, divida em três partes: uma para guardar, outra para usar no dia a dia e uma pequena para metas especiais.',
        icone: 'wallet-outline',
        cor: '#2b88c0'
      },
      {
        titulo: '2. Pague sua meta primeiro',
        fala: 'Se você deixar para guardar só o que sobrar no fim do mês, quase nunca sobra. Separe primeiro o valor do seu objetivo!',
        icone: 'sparkles-outline',
        cor: '#004590'
      },
      {
        titulo: '3. Pequenos gastos somam muito',
        fala: 'R$ 5 gastos por impulso todo dia viram R$ 150 no fim do mês — quase metade de um jogo ou acessório novo.',
        icone: 'trending-up-outline',
        cor: '#1f6fa8'
      },
      {
        titulo: '4. Resumo prático',
        fala: 'Recebeu? Guarde ao menos 10% na hora, acompanhe seu saldo no FinTrack e veja suas conquistas chegarem mais rápido.',
        icone: 'checkmark-circle-outline',
        cor: '#2e9e6b'
      }
    ]
  },
  {
    id: 'vid-orcamento',
    titulo: 'Fazendo um orçamento fácil',
    categoria: 'Orçamento',
    emoji: '👛',
    icone: 'list-outline',
    cor: '#004590',
    duracao: '0:38',
    arquivoVideo: '/videos/orcamento.mp4?v=2',
    poster: '/videos/orcamento_poster.png?v=2',
    descricao: 'Veja como planejar quanto entra e quanto sai usando a divisão 50 · 30 · 20.',
    cenas: [
      {
        titulo: '1. O que é um orçamento?',
        fala: 'Orçamento nada mais é do que um mapa do seu dinheiro: quanto você ganha e para onde cada real vai.',
        icone: 'map-outline',
        cor: '#004590'
      },
      {
        titulo: '2. Anote o que entra',
        fala: 'Some sua mesada, presentes em dinheiro ou bônus combinados com seus pais ao longo do mês.',
        icone: 'add-circle-outline',
        cor: '#1f6fa8'
      },
      {
        titulo: '3. Planeje os limites por categoria',
        fala: 'Defina quanto quer gastar com lanches, lazer e jogos, sempre respeitando o limite diário combinado em casa.',
        icone: 'pie-chart-outline',
        cor: '#2b88c0'
      },
      {
        titulo: '4. Revise toda semana',
        fala: 'Olhar seus lançamentos uma vez por semana evita surpresas e mantém seu saldo sempre no azul!',
        icone: 'shield-checkmark-outline',
        cor: '#2e9e6b'
      }
    ]
  },
  {
    id: 'vid-investir',
    titulo: 'O que é investir?',
    categoria: 'Investimentos',
    emoji: '🌱',
    icone: 'leaf-outline',
    cor: '#004590',
    duracao: '0:33',
    arquivoVideo: '/videos/investir.mp4?v=2',
    poster: '/videos/investir_poster.png?v=2',
    descricao: 'Entenda a diferença entre guardar e investir e como os juros trabalham a seu favor.',
    cenas: [
      {
        titulo: '1. Plantando uma semente',
        fala: 'Guardar dinheiro é proteger a semente; investir é plantá-la para que ela cresça e dê frutos no futuro.',
        icone: 'leaf-outline',
        cor: '#004590'
      },
      {
        titulo: '2. O poder do tempo',
        fala: 'Quanto mais cedo você começa a poupar e investir, mais o rendimento trabalha a seu favor semana após semana.',
        icone: 'time-outline',
        cor: '#2b88c0'
      },
      {
        titulo: '3. Sempre com seus responsáveis',
        fala: 'Menores de idade investem sempre com o apoio e autorização dos pais em opções seguras.',
        icone: 'people-outline',
        cor: '#1f6fa8'
      },
      {
        titulo: '4. Paciência vale ouro',
        fala: 'Bons investidores não têm pressa: constância e aprendizado valem muito mais do que promessas rápidas.',
        icone: 'trophy-outline',
        cor: '#2e9e6b'
      }
    ]
  },
  {
    id: 'vid-consumo',
    titulo: 'Comprar com inteligência',
    categoria: 'Consumo',
    emoji: '🛍️',
    icone: 'bag-check-outline',
    cor: '#2b88c0',
    duracao: '0:36',
    arquivoVideo: '/videos/consumo.mp4?v=2',
    poster: '/videos/consumo_poster.png?v=2',
    descricao: 'Use a regra das 24 horas e aprenda a comparar preços para fugir de gastos por impulso.',
    cenas: [
      {
        titulo: '1. Necessidade ou vontade do momento?',
        fala: 'Antes de pedir uma compra, pergunte: eu preciso disso agora ou só achei legal neste minuto?',
        icone: 'help-circle-outline',
        cor: '#2b88c0'
      },
      {
        titulo: '2. Regra das 24 horas',
        fala: 'Espere um dia inteiro antes de decidir. Muitas vontades passageiras desaparecem no dia seguinte!',
        icone: 'hourglass-outline',
        cor: '#004590'
      },
      {
        titulo: '3. Compare antes de escolher',
        fala: 'Pesquisar preços junto com seus pais pode economizar bastante e sobrar dinheiro para outra meta.',
        icone: 'search-outline',
        cor: '#1f6fa8'
      },
      {
        titulo: '4. Compra consciente dá mais alegria',
        fala: 'Quando você planeja e conquista algo que realmente queria, aproveita muito mais sem arrependimento.',
        icone: 'happy-outline',
        cor: '#2e9e6b'
      }
    ]
  }
];

const buscaYoutube = (termo) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(termo)}`;

export const CATEGORIAS_AULA = ['Todas', 'Poupança', 'Gastos', 'Investir', 'Segurança'];

export const AULAS = [
  {
    id: 'aula-mesada',
    titulo: 'Como fazer a mesada render',
    categoria: 'Poupança',
    icone: 'wallet-outline',
    cor: '#004590',
    duracao: '4:15',
    pontos: 50,
    youtube: buscaYoutube('Como fazer a mesada render educação financeira jovens'),
    resumo: [
      'Divida a mesada em partes: guardar, gastar e metas.',
      'Separe o valor que será guardado antes de gastar qualquer coisa.',
      'Pequenos valores guardados toda semana viram grandes conquistas.'
    ],
    cenas: [
      {
        titulo: 'A regra de ouro da mesada',
        fala: 'Quando a mesada chega, a vontade é gastar tudo. Mas quem separa uma parte primeiro realiza sonhos maiores.',
        icone: 'wallet-outline',
        cor: '#004590'
      },
      {
        titulo: 'Dividindo com equilíbrio',
        fala: 'Experimente guardar 20% para metas, usar 70% nos gastos combinados e deixar 10% para emergências ou presentes.',
        icone: 'pie-chart-outline',
        cor: '#2b88c0'
      },
      {
        titulo: 'Constância vence valor alto',
        fala: 'Guardar R$ 10 toda semana soma mais de R$ 500 em um ano inteiro!',
        icone: 'trending-up-outline',
        cor: '#2e9e6b'
      }
    ],
    pergunta: {
      texto: 'Ao receber a mesada, qual é a melhor primeira atitude?',
      opcoes: [
        'Gastar tudo logo, antes que acabe',
        'Separar uma parte para guardar antes de gastar',
        'Emprestar todo o valor para os amigos'
      ],
      correta: 1,
      explicacao: 'Guardar primeiro garante que o dinheiro para suas metas não seja gasto sem querer.'
    },
    perguntas: [
      {
        texto: 'Ao receber a mesada, qual é a melhor primeira atitude?',
        opcoes: [
          'Gastar tudo logo, antes que acabe',
          'Separar uma parte para guardar antes de gastar',
          'Emprestar todo o valor para os amigos'
        ],
        correta: 1,
        explicacao: 'Guardar primeiro garante que o dinheiro das suas metas não seja gasto por impulso.'
      },
      {
        texto: 'Como dividir a mesada ajuda ela a durar o mês inteiro?',
        opcoes: [
          'Separando partes para guardar, usar no dia a dia e metas',
          'Deixando tudo misturado para gastar sem planejar',
          'Comprando o item mais caro logo no primeiro dia'
        ],
        correta: 0,
        explicacao: 'Dividir em partes claras evita que pequenos gastos consumam toda a mesada na primeira semana.'
      },
      {
        texto: 'O que acontece quando você guarda um valor pequeno toda semana com constância?',
        opcoes: [
          'Não faz diferença nenhuma no fim do ano',
          'O valor desaparece com o tempo',
          'Os valores se somam e permitem conquistar objetivos maiores'
        ],
        correta: 2,
        explicacao: 'A constância semanal acumula um ótimo saldo ao longo dos meses!'
      }
    ]
  },
  {
    id: 'aula-necessidade',
    titulo: 'Eu preciso ou eu só quero muito?',
    categoria: 'Gastos',
    icone: 'help-circle-outline',
    cor: '#2b88c0',
    duracao: '5:30',
    pontos: 50,
    youtube: buscaYoutube('Necessidade ou desejo educação financeira para crianças e jovens'),
    resumo: [
      'Necessidade é aquilo que você realmente precisa; desejo é aquilo que você quer ter.',
      'A regra das 24 horas ajuda: espere um dia antes de comprar por impulso.',
      'Pergunte-se se a compra ajuda em alguma das suas metas.'
    ],
    cenas: [
      {
        titulo: 'Necessidade x Desejo',
        fala: 'Material escolar e transporte são necessidades. Uma skin nova ou doce extra são desejos — e tudo bem tê-los com planejamento!',
        icone: 'help-circle-outline',
        cor: '#2b88c0'
      },
      {
        titulo: 'O freio das 24 horas',
        fala: 'Sentiu vontade de comprar na hora? Espere 24 horas. Isso evita gastar seu saldo por impulso.',
        icone: 'time-outline',
        cor: '#004590'
      },
      {
        titulo: 'Olhe para sua meta',
        fala: 'Compare a compra do momento com sua meta principal para decidir o que vale mais para você.',
        icone: 'flag-outline',
        cor: '#2e9e6b'
      }
    ],
    pergunta: {
      texto: 'Você viu um tênis novo e quer comprar na hora. O que ajuda a decidir melhor?',
      opcoes: [
        'Esperar 24 horas e pensar se é necessidade ou desejo',
        'Comprar rápido para não perder a promoção',
        'Perguntar só para os amigos o que eles acham'
      ],
      correta: 0,
      explicacao: 'Esperar um tempo reduz as compras por impulso e ajuda a escolher melhor.'
    },
    perguntas: [
      {
        texto: 'Qual das opções abaixo é um exemplo de necessidade básica?',
        opcoes: [
          'Uma skin rara no jogo favorito',
          'Material escolar e transporte para a aula',
          'Um terceiro fone colorido igual ao dos amigos'
        ],
        correta: 1,
        explicacao: 'Necessidades são itens essenciais para estudar, viver bem e cumprir a rotina.'
      },
      {
        texto: 'Você viu algo legal na vitrine e quer comprar na hora. O que a regra das 24 horas recomenda?',
        opcoes: [
          'Esperar um dia inteiro para ver se ainda faz sentido',
          'Comprar em menos de 24 segundos para não pensar muito',
          'Pedir dinheiro emprestado na mesma hora'
        ],
        correta: 0,
        explicacao: 'Esperar 24 horas filtra vontades passageiras e evita arrependimento.'
      },
      {
        texto: 'Antes de gastar com um desejo do momento, o que vale conferir no aplicativo?',
        opcoes: [
          'Apenas se a cor do produto está na moda',
          'Se essa compra vai atrasar uma meta importante que você criou',
          'Quantas curtidas o produto teve nas redes sociais'
        ],
        correta: 1,
        explicacao: 'Comparar o gasto imediato com sua meta ajuda a priorizar o que realmente importa.'
      }
    ]
  },
  {
    id: 'aula-jogos',
    titulo: 'O perigo dos jogos que pedem dinheiro',
    categoria: 'Segurança',
    icone: 'game-controller-outline',
    cor: '#7b3fe4',
    duracao: '6:10',
    pontos: 50,
    youtube: buscaYoutube('Golpes e gastos em jogos online segurança digital crianças e adolescentes'),
    resumo: [
      'Compras dentro de jogos também gastam dinheiro de verdade.',
      'Promessas de itens grátis em troca de dados do cartão costumam ser golpe.',
      'Antes de comprar qualquer item, converse com seus pais ou responsáveis.'
    ],
    cenas: [
      {
        titulo: 'Moedas virtuais custam dinheiro real',
        fala: 'Diamantes, moedas e passes dentro de jogos são pagos em reais de verdade no cartão ou saldo.',
        icone: 'game-controller-outline',
        cor: '#7b3fe4'
      },
      {
        titulo: 'Cuidado com falsas promessas',
        fala: 'Sites ou mensagens prometendo itens grátis se você digitar senha ou cartão são armadilhas para roubar contas.',
        icone: 'warning-outline',
        cor: '#c0392b'
      },
      {
        titulo: 'Proteção em família',
        fala: 'Nunca passe dados para estranhos e peça sempre aprovação dos seus responsáveis pelo FinTrack.',
        icone: 'shield-checkmark-outline',
        cor: '#2e9e6b'
      }
    ],
    pergunta: {
      texto: 'Um site promete skins grátis se você informar o cartão dos seus pais. O que fazer?',
      opcoes: [
        'Informar os dados, afinal é grátis',
        'Mandar o link para os amigos aproveitarem',
        'Não passar nenhum dado e avisar seus pais'
      ],
      correta: 2,
      explicacao: 'Nunca compartilhe dados de cartão ou senhas. Avisar um adulto protege você e sua família.'
    },
    perguntas: [
      {
        texto: 'Moedas virtuais, diamantes e passes dentro de jogos online:',
        opcoes: [
          'Não custam nada na vida real',
          'São pagos com dinheiro de verdade quando comprados na loja',
          'Sempre devolvem o dobro em dinheiro depois'
        ],
        correta: 1,
        explicacao: 'Compras dentro de jogos debitam dinheiro real do saldo ou do cartão dos responsáveis.'
      },
      {
        texto: 'Um site desconhecido promete skins grátis se você digitar senha ou cartão dos pais. O que fazer?',
        opcoes: [
          'Digitar rápido antes que a oferta acabe',
          'Enviar para o grupo de amigos testar primeiro',
          'Fechar a página, não informar nada e avisar seus responsáveis'
        ],
        correta: 2,
        explicacao: 'Promessas de itens pagos de graça em troca de dados são golpes para roubar contas e cartões.'
      },
      {
        texto: 'Qual é a forma correta de fazer uma compra em um jogo?',
        opcoes: [
          'Conversar antes com seus pais e pedir aprovação',
          'Usar um cartão salvo escondido de madrugada',
          'Clicar em comprar várias vezes seguidas'
        ],
        correta: 0,
        explicacao: 'Combinar e pedir aprovação aos responsáveis mantém os gastos sob controle e seguros.'
      }
    ]
  },
  {
    id: 'aula-investir',
    titulo: 'O primeiro passo de um investidor',
    categoria: 'Investir',
    icone: 'trending-up-outline',
    cor: '#2e9e6b',
    duracao: '4:45',
    pontos: 50,
    youtube: buscaYoutube('Como começar a investir educação financeira para adolescentes'),
    resumo: [
      'Investir é colocar o dinheiro para render ao longo do tempo.',
      'Todo investimento pede paciência e conhecimento sobre os riscos.',
      'Comece aprendendo e sempre converse com um adulto de confiança.'
    ],
    cenas: [
      {
        titulo: 'Dinheiro trabalhando por você',
        fala: 'Quando você investe, seu dinheiro gera pequenos rendimentos que se somam ao saldo com o passar do tempo.',
        icone: 'trending-up-outline',
        cor: '#2e9e6b'
      },
      {
        titulo: 'Segurança vem primeiro',
        fala: 'Desconfie de qualquer promessa de dinheiro fácil. Investir de verdade exige estudo, calma e orientação dos pais.',
        icone: 'lock-closed-outline',
        cor: '#004590'
      }
    ],
    pergunta: {
      texto: 'O que significa investir?',
      opcoes: [
        'Gastar o dinheiro em algo que você deseja',
        'Colocar o dinheiro para render ao longo do tempo',
        'Esconder o dinheiro em casa'
      ],
      correta: 1,
      explicacao: 'Investir é fazer o dinheiro trabalhar para você, com planejamento e paciência.'
    },
    perguntas: [
      {
        texto: 'O que significa investir o dinheiro?',
        opcoes: [
          'Gastar tudo em compras imediatas',
          'Aplicar o dinheiro para render e crescer ao longo do tempo',
          'Deixar as notas escondidas embaixo do colchão'
        ],
        correta: 1,
        explicacao: 'Investir faz o dinheiro trabalhar a seu favor gerando rendimentos com o tempo.'
      },
      {
        texto: 'Alguém na internet promete dobrar seu dinheiro em 2 dias sem risco. Qual deve ser sua reação?',
        opcoes: [
          'Desconfiar na hora, pois promessas de lucro fácil costumam ser golpe',
          'Entregar toda a mesada imediatamente',
          'Pedir para os amigos entrarem também'
        ],
        correta: 0,
        explicacao: 'Investimentos reais exigem tempo, paciência e segurança — não existe dinheiro mágico.'
      },
      {
        texto: 'Como um jovem menor de idade deve dar os primeiros passos nos investimentos?',
        opcoes: [
          'Abrindo contas em sites desconhecidos sozinho',
          'Apenas quando tiver milhares de reais',
          'Estudando o básico e investindo sempre junto com os pais ou responsáveis'
        ],
        correta: 2,
        explicacao: 'O acompanhamento dos responsáveis é indispensável para escolher opções seguras e autorizadas.'
      }
    ]
  },
  {
    id: 'aula-juros',
    titulo: 'O que são juros?',
    categoria: 'Poupança',
    icone: 'stats-chart-outline',
    cor: '#004590',
    duracao: '3:50',
    pontos: 50,
    youtube: buscaYoutube('O que são juros explicado fácil educação financeira jovens'),
    resumo: [
      'Juros são um valor extra que o dinheiro rende (ou custa) com o tempo.',
      'Quando você guarda, os juros trabalham a seu favor.',
      'Quando você deve, os juros fazem a dívida crescer.'
    ],
    cenas: [
      {
        titulo: 'O efeito bola de neve',
        fala: 'Juros são uma recompensa para quem poupa — e um custo extra para quem gasta o que não tem.',
        icone: 'stats-chart-outline',
        cor: '#004590'
      },
      {
        titulo: 'Juros a seu favor',
        fala: 'Se você guarda R$ 100 e ele rende juros, no mês seguinte o rendimento acontece sobre o valor já maior!',
        icone: 'sparkles-outline',
        cor: '#2e9e6b'
      }
    ],
    pergunta: {
      texto: 'Se você guarda dinheiro em um lugar que paga juros, o que acontece com o tempo?',
      opcoes: [
        'O valor guardado diminui',
        'O valor guardado cresce',
        'O valor guardado continua igual para sempre'
      ],
      correta: 1,
      explicacao: 'Os juros somam um valor extra ao que você guardou, e o total cresce com o tempo.'
    },
    perguntas: [
      {
        texto: 'Se você guarda dinheiro em uma aplicação segura que rende juros, o que acontece com o tempo?',
        opcoes: [
          'O valor guardado diminui todo mês',
          'O valor guardado cresce com os rendimentos',
          'O saldo fica bloqueado para sempre'
        ],
        correta: 1,
        explicacao: 'Quando você poupa e investe, os juros somam um valor extra ao seu saldo.'
      },
      {
        texto: 'E quando uma pessoa atrasa uma conta ou faz uma dívida com juros altos?',
        opcoes: [
          'A dívida fica maior e mais cara para pagar',
          'A dívida some sozinha depois de um mês',
          'Ela ganha um prêmio em dinheiro'
        ],
        correta: 0,
        explicacao: 'Nas dívidas, os juros funcionam contra você, aumentando o valor que precisa ser pago.'
      },
      {
        texto: 'Por que os juros compostos são chamados de efeito "bola de neve"?',
        opcoes: [
          'Porque só funcionam no inverno',
          'Porque o rendimento passa a render também sobre os ganhos anteriores',
          'Porque congelam o dinheiro na conta'
        ],
        correta: 1,
        explicacao: 'Juros sobre juros aceleram o crescimento de quem poupa com regularidade.'
      }
    ]
  },
  {
    id: 'aula-orcamento',
    titulo: 'Como montar um orçamento fácil',
    categoria: 'Gastos',
    icone: 'list-outline',
    cor: '#2b88c0',
    duracao: '5:05',
    pontos: 50,
    youtube: buscaYoutube('Como montar um orçamento pessoal fácil para jovens'),
    resumo: [
      'Orçamento é um plano de quanto dinheiro entra e quanto sai.',
      'Liste o que você recebe e o que pretende gastar no mês.',
      'Reserve sempre uma parte para as suas metas.'
    ],
    cenas: [
      {
        titulo: 'Entradas e saídas',
        fala: 'Anote tudo que você recebe no mês e todos os gastos que costuma pedir aos seus pais.',
        icone: 'list-outline',
        cor: '#2b88c0'
      },
      {
        titulo: 'Equilíbrio saudável',
        fala: 'A regra principal do orçamento é simples: nunca gastar mais do que entra e sempre reservar para suas metas.',
        icone: 'checkmark-done-outline',
        cor: '#004590'
      }
    ],
    pergunta: {
      texto: 'O que é um orçamento?',
      opcoes: [
        'Um plano de quanto dinheiro entra e quanto sai',
        'Uma lista de coisas que quero comprar',
        'Um tipo de cartão de crédito'
      ],
      correta: 0,
      explicacao: 'Com o orçamento você enxerga para onde o dinheiro vai e decide melhor.'
    },
    perguntas: [
      {
        texto: 'O que é um orçamento pessoal?',
        opcoes: [
          'Um plano simples que mostra quanto dinheiro entra e quanto sai',
          'Uma lista infinita de compras sem olhar o preço',
          'Um imposto cobrado pelo banco'
        ],
        correta: 0,
        explicacao: 'O orçamento funciona como um mapa para saber exatamente para onde seu dinheiro vai.'
      },
      {
        texto: 'Qual é a regra principal para manter um orçamento saudável?',
        opcoes: [
          'Gastar mais do que recebe todos os meses',
          'Gastar menos do que entra e reservar parte para suas metas',
          'Nunca anotar os pequenos gastos'
        ],
        correta: 1,
        explicacao: 'Gastar menos do que recebe evita aperto e garante progresso nas suas metas.'
      },
      {
        texto: 'Com que frequência vale revisar seus gastos no orçamento?',
        opcoes: [
          'Apenas uma vez a cada cinco anos',
          'Nunca, para não se preocupar',
          'Toda semana ou ao longo do mês para ajustar excessos cedo'
        ],
        correta: 2,
        explicacao: 'Acompanhar toda semana evita surpresas e mantém o limite diário em dia.'
      }
    ]
  },
  {
    id: 'aula-compras-online',
    titulo: 'Compras online com segurança',
    categoria: 'Segurança',
    icone: 'shield-checkmark-outline',
    cor: '#7b3fe4',
    duracao: '4:30',
    pontos: 50,
    youtube: buscaYoutube('Como fazer compras online com segurança dicas para jovens'),
    resumo: [
      'Compre apenas em sites confiáveis e confira o endereço antes de digitar dados.',
      'Nunca compartilhe senhas, códigos ou fotos de cartões.',
      'Faça compras online sempre junto com seus pais ou responsáveis.'
    ],
    cenas: [
      {
        titulo: 'Olho vivo em lojas falsas',
        fala: 'Preços baixos demais e links recebidos por mensagem costumam imitar lojas famosas para enganar compradores.',
        icone: 'alert-circle-outline',
        cor: '#7b3fe4'
      },
      {
        titulo: 'Compre junto com um adulto',
        fala: 'Chame seus responsáveis para conferir o site e aprovar a compra com total segurança.',
        icone: 'shield-checkmark-outline',
        cor: '#2e9e6b'
      }
    ],
    pergunta: {
      texto: 'Qual atitude é a mais segura para comprar pela internet?',
      opcoes: [
        'Comprar em qualquer site com preço baixo',
        'Enviar a foto do cartão para o vendedor',
        'Conferir se o site é confiável e comprar junto com os pais'
      ],
      correta: 2,
      explicacao: 'Sites confiáveis e a companhia de um adulto reduzem muito o risco de golpes.'
    },
    perguntas: [
      {
        texto: 'Qual atitude é a mais segura na hora de fazer uma compra pela internet?',
        opcoes: [
          'Clicar em qualquer anúncio com 95% de desconto',
          'Mandar foto frente e verso do cartão por mensagem',
          'Conferir se a loja é oficial e finalizar sempre junto com seus pais'
        ],
        correta: 2,
        explicacao: 'Conferir a reputação da loja com um adulto evita cair em páginas falsas.'
      },
      {
        texto: 'Qual destes sinais costuma indicar golpe em compras online?',
        opcoes: [
          'Preço muito abaixo do normal em um link recebido por mensagem desconhecida',
          'Site oficial conhecido com cadeado de segurança e nota fiscal',
          'Compra revisada pelos seus responsáveis'
        ],
        correta: 0,
        explicacao: 'Ofertas milagrosas enviadas por links estranhos são a isca mais comum de golpistas.'
      },
      {
        texto: 'Códigos recebidos por SMS ou senhas da conta devem ser:',
        opcoes: [
          'Enviados para qualquer pessoa que pedir no chat',
          'Mantidos em segredo e nunca compartilhados com estranhos',
          'Publicados no perfil para não esquecer'
        ],
        correta: 1,
        explicacao: 'Senhas e códigos de verificação são pessoais e protegem sua conta.'
      }
    ]
  },
  {
    id: 'aula-metas',
    titulo: 'Metas e paciência: sonhar grande',
    categoria: 'Investir',
    icone: 'flag-outline',
    cor: '#2e9e6b',
    duracao: '5:20',
    pontos: 50,
    youtube: buscaYoutube('Como definir e alcançar metas financeiras para jovens'),
    resumo: [
      'Uma boa meta tem valor definido e prazo para ser alcançada.',
      'Divida o valor total pelo número de semanas para saber quanto guardar.',
      'Acompanhar o progresso mantém a motivação em alta.'
    ],
    cenas: [
      {
        titulo: 'Transforme sonhos em números',
        fala: 'Saber exatamente quanto custa o seu objetivo transforma um sonho distante em passos semanais fáceis.',
        icone: 'flag-outline',
        cor: '#2e9e6b'
      },
      {
        titulo: 'Dividindo por semanas',
        fala: 'Um objetivo de R$ 300 dividido em 10 semanas pede R$ 30 por semana. Fica claro e possível!',
        icone: 'calculator-outline',
        cor: '#004590'
      }
    ],
    pergunta: {
      texto: 'Para juntar R$ 300 em 10 semanas, quanto guardar por semana?',
      opcoes: ['R$ 10,00', 'R$ 30,00', 'R$ 100,00'],
      correta: 1,
      explicacao: '300 dividido por 10 semanas dá R$ 30,00 por semana.'
    },
    perguntas: [
      {
        texto: 'O que torna uma meta financeira muito mais fácil de alcançar?',
        opcoes: [
          'Definir um valor claro e um prazo para juntar aos poucos',
          'Não saber quanto custa e torcer para dar certo',
          'Desistir na primeira semana se faltar dinheiro'
        ],
        correta: 0,
        explicacao: 'Quando você define valor e prazo, sabe exatamente quanto guardar por semana.'
      },
      {
        texto: 'Para juntar R$ 300,00 em 10 semanas, quanto você precisa guardar por semana?',
        opcoes: [
          'R$ 10,00 por semana',
          'R$ 30,00 por semana',
          'R$ 100,00 por semana'
        ],
        correta: 1,
        explicacao: 'Dividindo R$ 300 por 10 semanas, o esforço fica organizado em R$ 30 por semana.'
      },
      {
        texto: 'Por que acompanhar a barra de progresso da meta no aplicativo ajuda?',
        opcoes: [
          'Porque faz o produto ficar de graça automaticamente',
          'Porque mantém você motivado ao ver cada conquista semanal',
          'Porque impede você de criar novas metas no futuro'
        ],
        correta: 1,
        explicacao: 'Visualizar sua evolução dá motivação para manter o hábito de poupar até os 100%.'
      }
    ]
  }
];

export const RECOMPENSAS = [
  {
    id: 'rec-filme',
    titulo: 'Escolher o filme da noite',
    descricao: 'Você decide o filme da sessão em família.',
    custo: 100,
    icone: 'film-outline'
  },
  {
    id: 'rec-mesada',
    titulo: 'Bônus de R$ 5,00 na mesada',
    descricao: 'Um valor extra somado à próxima mesada.',
    custo: 200,
    icone: 'cash-outline'
  },
  {
    id: 'rec-passeio',
    titulo: 'Passeio em família',
    descricao: 'Um passeio escolhido por você.',
    custo: 300,
    icone: 'bicycle-outline'
  },
  {
    id: 'rec-jogo',
    titulo: 'Vale de R$ 20,00 para jogos',
    descricao: 'Crédito para Steam, Roblox ou similar, com autorização dos pais.',
    custo: 500,
    icone: 'game-controller-outline'
  }
];

export const DICAS = [
  'Guarde 10% de tudo que você recebe antes de gastar. Pequenas quantias viram grandes conquistas com o tempo!',
  'Antes de comprar algo, espere 24 horas. Se ainda fizer sentido, a compra provavelmente é uma boa ideia.',
  'Defina uma meta com valor e prazo. Fica muito mais fácil saber quanto guardar por semana.',
  'Anote tudo o que você gasta. Quem enxerga para onde o dinheiro vai consegue gastar melhor.',
  'Promoções boas demais costumam esconder golpes. Na dúvida, converse com seus pais.',
  'Diferencie necessidade de desejo: primeiro o que é preciso, depois o que é vontade.'
];

export const NIVEIS = [
  { min: 0, nome: 'Iniciante' },
  { min: 100, nome: 'Poupador' },
  { min: 200, nome: 'Investidor' },
  { min: 300, nome: 'Mestre das Finanças' }
];

// Retorna o nível atual do dependente e o progresso até o próximo.
export const obterNivel = (pontos) => {
  let indice = 0;

  NIVEIS.forEach((nivel, i) => {
    if (pontos >= nivel.min) indice = i;
  });

  const atual = NIVEIS[indice];
  const proximo = NIVEIS[indice + 1] || null;
  const progresso = proximo
    ? Math.min(100, Math.round(((pontos - atual.min) / (proximo.min - atual.min)) * 100))
    : 100;

  return {
    numero: indice + 1,
    nome: atual.nome,
    proximo,
    progresso,
    faltam: proximo ? proximo.min - pontos : 0
  };
};
