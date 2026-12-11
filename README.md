# FinTrack

Aplicativo de educação financeira para crianças e jovens com controle parental, desenvolvido na disciplina **Práticas Extensionistas Integradoras III** (Engenharia de Software — UBM), sob orientação da **Profa. Ma. Laila Alves Santos**.

- Repositório oficial: https://github.com/joaopedropenna/FinTrack
- Aplicação publicada (Web / PWA): https://fintrack-kiyt.onrender.com

## Sobre o projeto

O FinTrack auxilia crianças e adolescentes a registrar despesas do cotidiano, acompanhar metas de poupança e estudar conceitos básicos de finanças pessoais por meio de vídeos curtos e quizzes. Para os pais ou responsáveis, a aplicação disponibiliza um painel dedicado de controle parental (RF08), permitindo configurar o limite diário de gastos, aprovar ou negar solicitações de despesas e acompanhar notificações sobre o progresso educativo do dependente.

## Acesso online (PWA)

A interface do projeto está publicada no Render como um site estático e Progressive Web App (PWA), permitindo avaliação direta no navegador do computador ou celular sem necessidade de instalação local:

- Link de acesso: https://fintrack-kiyt.onrender.com

Como instalar na tela inicial do celular:
- **iOS (Safari):** abra o link no Safari, toque em **Compartilhar** e selecione **Adicionar à Tela de Início**.
- **Android (Chrome):** abra o link no Chrome, abra o menu de três pontos e selecione **Instalar aplicativo** ou **Adicionar à tela inicial**.
- **Desktop (Chrome / Edge):** clique no ícone de instalação exibido na barra de endereços.

**Nota sobre a hospedagem no Render:** a publicação no Render hospeda exclusivamente o bundle web estático do frontend (`expo export -p web`), sem instância do backend conectada em nuvem nesta entrega parcial. Quando a API não está acessível, o `FinanceContext` opera automaticamente em modo de contingência local no navegador, mantendo todos os fluxos interativos funcionais durante a sessão aberta (os dados demonstrativos são reiniciados ao recarregar a página).

## Funcionalidades

### Perfil Dependente (criança / jovem)
- **Início:** exibe saldo atual (com opção de ocultar valores), ofensiva diária, resumo das metas de poupança, dicas financeiras, vídeos educativos curtos gerados por IA (*Aprender Finanças*) e central rápida de notificações no ícone de sino.
- **Minhas Metas:** criação de novos objetivos financeiros, registro de depósitos a partir do saldo disponível, barra de progresso percentual e remoção com estorno ao saldo.
- **Nova Despesa e Confirmação:** teclado numérico em tela, escolha de categoria, conferência do limite diário configurado e envio do pedido para aprovação parental.
- **Aprender e Recompensas:** trilha temática com redirecionamento para vídeos educativos no YouTube, mini-quiz obrigatório de 3 questões por aula (mínimo de 2 acertos para liberar +50 pontos) e catálogo de recompensas combinadas com os responsáveis.
- **Perfil:** resumo de nível e pontuação, histórico recente de pedidos e acesso às telas completas de Notificações, Frequência e Ofensiva, Segurança e Senha, Ajuda e Suporte e Sobre o FinTrack.

### Perfil Responsável (Controle Parental — RF08)
- **Painel do Responsável:** área isolada para supervisão financeira do dependente.
- **Fila de aprovações pendentes:** permite aprovar solicitações (descontando o valor do saldo) ou negá-las sem débito.
- **Ajuste de limite diário:** definição do teto diário de gastos do dependente.
- **Central de Notificações do Responsável:** ícone de sino com contador de avisos não lidos, registrando cada resposta do dependente nos quizzes das aulas (com nota obtida e horário), pedidos de despesa e resgates de recompensas.

## Tecnologias utilizadas

| Camada | Tecnologia e versão | Uso no projeto |
| --- | --- | --- |
| Frontend | React Native `0.76.5`, React `18.3.1`, Expo SDK `52` (`~52.0.0`), React Native Web `~0.19.13` | Interface multiplataforma mobile e versão Web / PWA |
| Backend | Node.js `>= 18` (`24.x LTS` no Render), Express `4.21.2`, CORS `2.8.5`, dotenv `16.4.5` | API REST para transações, metas, limite diário e aprovações |
| Banco de Dados | MongoDB com Mongoose `8.8.2` | Modelagem e persistência de usuários, contas, transações e metas |
| Prototipação | Figma | Protótipo de interface das telas do aplicativo |

Documentação técnica complementar na pasta `docs/`:
- [Manual Técnico Parcial](docs/manual-tecnico-parcial.md) — arquitetura básica (opção C), referência completa da API (opção B1) e rastreabilidade de requisitos.
- [Estrutura do Banco de Dados](docs/estrutura-banco-dados.md) — mapeamento entre o diagrama de 7 classes e as 4 coleções Mongoose, relacionamentos e comportamento sem o Atlas.
- [Product Backlog](docs/product-backlog.csv) — itens numerados de 1 a 13, priorização MoSCoW, critérios Dado/Quando/Então, histórico de mudanças e item de conformidade com a LGPD (art. 14).
- [Roteiro de Testes da API](docs/roteiro-testes-api.md) e [Coleção de Requisições HTTP](docs/api-requests.http) — comandos `curl` e requisições prontas para validação dos endpoints.

## Pré-requisitos e instalação

### Pré-requisitos
- **Node.js 18 ou superior** — download oficial em https://nodejs.org/pt-br
- **Git** — download oficial em https://git-scm.com

Para confirmar as versões instaladas no terminal:

```bash
node --version
npm --version
```

### Instalação

1. Clone o repositório oficial e acesse a pasta raiz do projeto:

```bash
git clone https://github.com/joaopedropenna/FinTrack.git
cd FinTrack
```

2. Instale as dependências do frontend e do backend a partir da raiz do monorepo:

```bash
npm run install:all
```

## Configuração

### Variáveis de ambiente do Backend (`backend/.env`)

O diretório `backend/` inclui o arquivo de referência `backend/.env.example`. Para personalizar a execução local ou conectar uma instância MongoDB, copie-o para `backend/.env`:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<usuario>:<senha>@cluster.mongodb.net/fintrack?retryWrites=true&w=majority
NODE_ENV=development
```

- `PORT`: porta HTTP em que o servidor Express escuta (padrão `3000`).
- `MONGODB_URI`: string de conexão com o MongoDB Atlas ou instância local (`mongodb://localhost:27017/fintrack`).
- `NODE_ENV`: ambiente de execução (`development` ou `production`).

**Comportamento sem o MongoDB ativo:** caso o MongoDB não esteja em execução ou `MONGODB_URI` não esteja acessível, o servidor Express continua ativo na porta `3000`. As rotas `GET /api/transacoes`, `GET /api/metas` e `POST /api/metas` utilizam listas de contingência em memória no servidor; já as rotas transacionais que validam vínculo entre documentos e atualizam saldo em sessão (`POST /api/transacoes` e `/api/aprovacoes/*`) respondem com `503 Service Unavailable`.

### Variável de ambiente do Frontend (opcional)

- `EXPO_PUBLIC_API_URL`: define a URL base da API REST consumida pelo aplicativo. Quando não informada, o frontend aponta automaticamente para `http://localhost:3000` (ou detecta a porta `3000` encaminhada no GitHub Codespaces).

## Como executar localmente

1. **Iniciar a API Backend (terminal 1):**

```bash
npm run backend
```

Saída esperada no terminal:
```text
[FinTrack Backend] Servidor rodando na porta 3000
[FinTrack Backend] Health check: http://localhost:3000/api/health
```

2. **Iniciar a interface Web do Frontend (terminal 2):**

```bash
npm run web
```

O Metro Bundler do Expo iniciará o servidor web na porta padrão **`http://localhost:8081`** (exibindo no terminal `Starting Metro Bundler` e `Waiting on http://localhost:8081`). Abra esse endereço no navegador caso a aba não seja aberta automaticamente.

**Por que o backend é opcional para testar a interface:** o `FinanceContext` do frontend possui reserva local em memória no navegador. Se o backend em `http://localhost:3000` não estiver rodando (ou responder sem banco conectado), a interface permanece funcional utilizando o estado local da sessão aberta, porém nenhuma alteração é gravada permanentemente em banco de dados.

### Observações para avaliação
- **Seletor de perfil no topo:** nesta entrega parcial há uma barra superior (`Filho (Léo)` / `Pais (Controle)`) para alternar instantaneamente entre a visão do dependente e a visão do responsável na mesma tela, antes da implementação do fluxo de login na entrega final.
- **Execução Web / PWA vs. Expo Go:** o projeto utiliza Expo SDK 52, enquanto o aplicativo Expo Go disponível nas lojas atualizou para o SDK 58, gerando incompatibilidade direta via QR Code. Por isso, recomenda-se validar pelo navegador local (`npm run web`) ou pelo PWA publicado no Render.

## Exemplo de uso

### Fluxo 1 — Solicitação de despesa pelo dependente e aprovação pelos pais
1. Com o seletor superior em **Filho (Léo)**, observe o saldo inicial na tela **Início** e acesse **Perfil > + Novo pedido** (tela **Nova Despesa**).
2. Informe um valor no teclado numérico (por exemplo, `20,00`), escolha a categoria `Comida`, preencha a descrição `Lanche da tarde` e toque em **Pedir aprovação**. A tela de confirmação registrará o envio.
3. No seletor superior, alterne para **Pais (Controle)** para abrir o **Painel do Responsável**. O pedido aparecerá listado em **Aprovações Pendentes** e gerará aviso no sino da central de notificações.
4. Toque em **Aprovar** para autorizar a despesa e descontar o valor do saldo (ou **Negar** para recusar sem desconto). Ao retornar para **Filho (Léo)**, o saldo atualizado e o status da solicitação já constam na conta e nas notificações do dependente.

### Fluxo 2 — Estudo com vídeo, mini-quiz obrigatório e confirmação ao responsável
1. Em **Filho (Léo)**, abra a aba **Aprender** e toque em qualquer tema (por exemplo, *Como fazer a mesada render*).
2. Toque em **1. Assistir vídeo no YouTube** para abrir o conteúdo educativo e liberar a etapa de avaliação.
3. De volta ao aplicativo, toque em **2. Concluir aula · Responder Quiz** e responda às 3 perguntas objetivas. Ao acertar ao menos 2 de 3 questões, `+50 pontos` são somados ao perfil.
4. Alterne para **Pais (Controle)** e toque no ícone de sino no canto superior direito: a **Central de Notificações do Responsável** exibirá a confirmação da aula respondida com a nota alcançada (`2/3` ou `3/3`) e data/hora.

## Testes

Os procedimentos passo a passo para testar todos os endpoints da API REST (`GET /api/health`, `GET` e `POST /api/transacoes`, `GET` e `POST /api/metas`, `GET /api/aprovacoes/pendentes`, `PATCH /api/aprovacoes/limite/:dependenteId` e `PATCH /api/aprovacoes/:id/aprovar` ou `negar`), incluindo casos de erro `400`, `403`, `404`, `409` e `503`, estão documentados em:

- [Roteiro prático de testes da API REST](docs/roteiro-testes-api.md) — instruções via linha de comando com `curl`.
- [Coleção HTTP para REST Client](docs/api-requests.http) — requisições prontas para execução direta no VS Code.

## Próximos passos (entrega final)

- Implementação das telas de Login e Cadastro (RF01 / RNF03) e termo de consentimento parental em conformidade com o art. 14 da LGPD, substituindo o seletor temporário de perfil.
- Autenticação com hash de senhas e validação de sessão por token JWT nas rotas protegidas da API.
- Conexão ativa em produção com cluster MongoDB Atlas e hospedagem integrada do backend em nuvem.

## Equipe

| Integrante | GitHub | Papel no projeto |
| --- | --- | --- |
| Gabriel de Almeida Rezende Nunes | [@gabrielrezendenunes](https://github.com/gabrielrezendenunes) | Backend (validação de rotas de transações) e redação do Manual Técnico Parcial |
| Guilherme de Oliveira Ferreira | [@Guix009](https://github.com/Guix009) | Roteiro de testes da API REST, coleção HTTP e documentação no README |
| João Pedro Penna de Oliveira Silva | [@joaopedropenna](https://github.com/joaopedropenna) | Arquitetura do monorepo, desenvolvimento Frontend / PWA (React Native / Expo) e publicação no Render |
| João Vitor Dias de Almeida | [@JoaoVitorDias-prog](https://github.com/JoaoVitorDias-prog) | Backend (aprovação transacional com débito de saldo, vínculo usuário/conta e rota de limite diário) |
| Thiago Alves do Nascimento | [@thiagoalves37](https://github.com/thiagoalves37) | Modelagem de dados Mongoose, rotas de controle parental (RF08) e documentação da estrutura do banco |
| Thúlio da Silva Alves | [@TLmistico](https://github.com/TLmistico) | Gestão de requisitos, Product Backlog (MoSCoW e LGPD art. 14) e fluxos de metas |

## Licença

Este projeto é distribuído sob a licença **ISC** (conforme especificado em `package.json`), desenvolvido para fins acadêmicos no curso de Engenharia de Software do Centro Universitário de Barra Mansa (UBM).
