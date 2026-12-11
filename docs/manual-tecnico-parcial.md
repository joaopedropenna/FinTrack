# Manual Técnico Parcial — FinTrack

**Projeto:** FinTrack — Aplicativo para educação financeira de crianças e adolescentes  
**Disciplina:** Práticas Extensionistas Integradoras III  
**Docente:** Profa. Ma. Laila Alves Santos  
**Equipe:** Gabriel de Almeida Rezende Nunes, Guilherme de Oliveira Ferreira, João Pedro Penna de Oliveira Silva, João Vitor Dias de Almeida, Thiago Alves do Nascimento e Thúlio da Silva Alves

**Versão:** 1.2  
**Data:** 10/12/2026  
**Repositório:** https://github.com/joaopedropenna/FinTrack.git  
**Versão publicada (PWA):** https://fintrack-kiyt.onrender.com

**Seções selecionadas:** opção C — Arquitetura básica; opção B1 — Referência da API.

---

## 1. Público-alvo e tarefas

Este manual destina-se a desenvolvedores que precisem compreender, dar continuidade ou realizar manutenção no FinTrack, especialmente integrantes que assumam tarefas no frontend ou no backend.

Ao final da leitura, essa pessoa deverá conseguir:

- compreender a organização do sistema, a comunicação entre frontend, API e camada de persistência e as responsabilidades de cada componente (resolvido na seção 2);
- consultar as rotas da API, identificar os parâmetros aceitos, interpretar as respostas e diagnosticar os principais erros dos serviços de transações, metas e aprovações (resolvido na seção 3).

Este documento aprofunda a arquitetura e a referência dos serviços. As instruções para instalação e execução local estão no [README do projeto](../README.md).

## 2. Arquitetura básica (opção C)

### Visão geral

O FinTrack utiliza uma arquitetura cliente-servidor organizada em um monorepositório (monorepo). O frontend, desenvolvido com React Native e Expo, apresenta as funcionalidades para os perfis Dependente e Responsável. A comunicação com o backend ocorre por requisições HTTP que transportam dados em JSON. O backend, construído com Node.js e Express, disponibiliza as rotas REST e executa a lógica dos controladores. A camada de persistência utiliza Mongoose para acessar o MongoDB. Quando a conexão com o banco não está disponível, há mecanismos de contingência em memória e estado local no frontend, conforme o fluxo utilizado.

### Componentes e responsabilidades

| Componente | Responsabilidade | Tecnologia e versão identificada | Pasta no repositório |
|---|---|---|---|
| Aplicação cliente | Apresentar as telas do Dependente e do Responsável, gerenciar estado e consumir os serviços | React Native 0.76.5, Expo SDK 52, React 18.3.1 | `frontend/` |
| Contexto financeiro | Centralizar dados de saldo, metas, transações, aprovações e chamadas à API; manter contingência local no cliente | React Context API e Hooks | `frontend/src/context/FinanceContext.js` |
| Telas da aplicação | Exibir dashboard, metas, conteúdos educativos, despesas e painel parental | React Native | `frontend/src/screens/` |
| Servidor HTTP e roteamento | Inicializar o Express, configurar middlewares e associar os caminhos às rotas | Node.js e Express 4.21.2 | `backend/src/server.js` |
| Rotas REST | Definir os métodos HTTP e encaminhar as requisições aos controladores | Express Router | `backend/src/routes/` |
| Controladores | Validar entradas e executar as operações de transações, metas e aprovações | JavaScript / Node.js | `backend/src/controllers/` |
| Modelos de dados | Definir os esquemas e regras de validação dos documentos persistidos | Mongoose 8.8.2 | `backend/src/models/` |
| Configuração de banco | Tentar estabelecer a conexão com a instância MongoDB configurada | MongoDB e Mongoose | `backend/src/config/db.js` |
| Banco de dados | Persistir documentos de usuários, contas, transações e metas quando conectado | MongoDB; conexão via URI configurável | Serviço externo, configurado por `MONGODB_URI` |

### Diagrama

```mermaid
flowchart TD
    subgraph Cliente["Camada de apresentação — frontend"]
        UI["Telas React Native / Expo"]
        FC["FinanceContext<br/>estado e chamadas HTTP"]
        UI <--> FC
    end

    subgraph Servidor["Camada de aplicação — backend"]
        Express["Node.js + Express<br/>server.js"]
        Rotas["Rotas REST<br/>transações, metas e aprovações"]
        Ctrl["Controladores<br/>regras e validações"]
        Modelos["Modelos Mongoose"]
        Express --> Rotas --> Ctrl --> Modelos
    end

    Banco[("MongoDB<br/>configurado por MONGODB_URI")]
    FC -->|"HTTP / JSON"| Express
    Modelos --> Banco
    FC -.->|"Contingência local"| Local["Estado em memória no frontend"]
    Ctrl -.->|"Fallback em memória<br/>em operações específicas"| Mock["Dados simulados no backend"]
```

### Decisões técnicas

1. **Frontend multiplataforma com React Native e Expo:** permite manter uma base de código para a interface móvel e a versão web. O Expo também simplifica a execução e a validação durante o desenvolvimento.
2. **Backend separado por rotas, controladores e modelos:** essa divisão organiza os caminhos HTTP, as regras de negócio e a estrutura dos dados, facilitando a manutenção independente de cada parte.
3. **Persistência com MongoDB e contingência:** o Mongoose define os modelos usados pelo backend. A aplicação também possui dados simulados e estado local para permitir alguns fluxos de demonstração quando o serviço de persistência ou a API não está disponível. A contingência não deve ser confundida com sincronização garantida dos dados.

**Estado da integração com o banco:** o backend tenta conectar-se ao MongoDB usando `MONGODB_URI` ou, na ausência dessa variável, `mongodb://localhost:27017/fintrack`. O código recebido não comprova que o cluster MongoDB Atlas esteja conectado em produção. A conexão definitiva com o Atlas permanece como etapa prevista.

## 3. Referência da API (opção B1)

### Visão geral

Esta seção documenta as rotas encontradas no backend do FinTrack para verificação de saúde, transações, metas e aprovações.

- **Endereço-base local:** `http://localhost:3000`.
- **Formato:** requisições e respostas em JSON, quando há corpo ou conteúdo de resposta.
- **Autenticação:** a API ainda não possui autenticação por token ou sessão. Nas rotas de controle parental (`/api/aprovacoes`), o controlador valida o vínculo entre o `responsavelId` enviado no corpo e o `dependente`, mas a ausência de autenticação impede verificar a identidade real do requisitante (limitação prevista para resolução na entrega final com login/JWT).
- **Cabeçalho para envio de JSON:** `Content-Type: application/json`.
- **Rotas de aprovação e saldo:** quando conectadas ao MongoDB, as rotas `PATCH /api/aprovacoes/:id/aprovar` e `negar` operam em transação Mongoose, verificam o vínculo `responsavelId`, validam o limite diário (`controlePais.limiteGastoDiario`) e debitam atomicamente o `saldo` da `Conta` do dependente ao aprovar. Sem conexão ativa com o MongoDB, retornam `503 Service Unavailable` (e a interface Web/PWA opera sobre estado local no `FinanceContext`).

### GET `/api/health`

Verifica se o servidor da API está ativo.

**Parâmetros:** não possui parâmetros de rota, query ou corpo.

**Exemplo de requisição:**

```http
GET /api/health
```

**Resposta de sucesso:** `200 OK`, com status, nome da aplicação, versão e data/hora da resposta.

```json
{
  "status": "online",
  "app": "FinTrack API",
  "version": "1.0.0",
  "timestamp": "2026-12-08T12:00:00.000Z"
}
```

**Erros possíveis:** `500 Internal Server Error` em caso de falha inesperada no servidor.

### GET `/api/transacoes`

Lista as transações financeiras cadastradas, permitindo filtragem opcional por usuário.

**Parâmetros de query (opcionais):**

| Parâmetro | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `usuarioId` | `ObjectId` em texto | Não | Filtra as transações pertencentes ao usuário informado. |

**Exemplo de requisição:**

```http
GET /api/transacoes
```

**Resposta de sucesso:** `200 OK`, com uma lista de transações ordenadas da mais recente para a mais antiga. Se o MongoDB não estiver conectado, o controlador retorna a lista em memória `TRANSACOES_FALLBACK`.

```json
[
  {
    "_id": "6740ea318c00000000000001",
    "usuarioId": "6740ea108c00000000000010",
    "contaId": "6740ea208c00000000000020",
    "tipo": "despesa",
    "valor": 70.00,
    "categoria": "Jogos",
    "descricao": "Jogo Digital",
    "statusAprovacao": "pendente",
    "createdAt": "2026-12-10T12:00:00.000Z"
  }
]
```

**Erros possíveis:** `500 Internal Server Error` em caso de falha inesperada ao consultar o banco conectado (`{"erro": "Erro ao listar transações"}`).

### POST `/api/transacoes`

Registra uma solicitação de transação vinculada a um usuário e à sua conta. Passa pelo middleware `validarTransacao` (que exige `descricao` preenchida e `valor` positivo) e pela validação relacional do controlador.

**Parâmetros do corpo da requisição:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `usuarioId` | `ObjectId` em texto | Sim | Identificador do usuário dono da transação (deve existir na coleção `usuarios`). |
| `contaId` | `ObjectId` em texto | Não | Identificador da conta vinculada ao usuário. Se omitido, utiliza a conta única do usuário. |
| `tipo` | Texto (`"despesa"` ou `"receita"`) | Sim | Natureza da movimentação financeira. |
| `descricao` | Texto (`string`) | Sim | Descrição da transação. Não pode estar vazia ou conter apenas espaços. |
| `valor` | Número (`number`) | Sim | Valor numérico finito e maior que zero. |
| `categoria` | Texto (`string`) | Não | Categoria da transação (padrão: `"Geral"`). |

**Exemplo de requisição:**

```http
POST /api/transacoes
Content-Type: application/json
```

```json
{
  "usuarioId": "6740ea108c00000000000010",
  "contaId": "6740ea208c00000000000020",
  "tipo": "despesa",
  "descricao": "Jogo Digital",
  "valor": 70.00,
  "categoria": "Jogos"
}
```

**Resposta de sucesso:** `201 Created`, com o documento criado e `statusAprovacao` definido como `"pendente"`.

```json
{
  "_id": "6740ea318c00000000000001",
  "usuarioId": "6740ea108c00000000000010",
  "contaId": "6740ea208c00000000000020",
  "tipo": "despesa",
  "descricao": "Jogo Digital",
  "valor": 70.00,
  "categoria": "Jogos",
  "statusAprovacao": "pendente"
}
```

**Erros possíveis:**

- `400 Bad Request` (middleware de rota): `descricao` vazia/ausente ou `valor <= 0` / não numérico (`{"error": "Valor inválido."}`).
- `400 Bad Request` (controlador): `usuarioId`, `contaId` ou `tipo` inválidos, ou usuário sem conta única válida (`{"erro": "Usuário, conta, tipo ou valor inválido."}`).
- `404 Not Found`: `usuarioId` não encontrado no banco (`{"erro": "Usuário não encontrado."}`).
- `503 Service Unavailable`: banco MongoDB desconectado (`{"erro": "Banco indisponível."}`).

### GET `/api/metas`

Consulta as metas financeiras cadastradas, com filtro opcional por `usuarioId`.

**Parâmetros de query (opcionais):**

| Parâmetro | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `usuarioId` | `ObjectId` em texto | Não | Filtra as metas vinculadas ao usuário informado. |

**Exemplo de requisição:**

```http
GET /api/metas
```

**Resposta de sucesso:** `200 OK`, com a lista de metas do banco ou da lista em memória `METAS_FALLBACK` quando o banco não está conectado.

```json
[
  {
    "_id": "6740ea408c00000000000030",
    "usuarioId": "6740ea108c00000000000010",
    "titulo": "Comprar uma bicicleta",
    "valorAlvo": 600,
    "valorAtual": 90,
    "concluida": false
  }
]
```

**Erros possíveis:** `500 Internal Server Error` se a consulta ao banco conectado falhar.

### POST `/api/metas`

Cria uma meta financeira vinculada a um usuário (`usuarioId`).

**Parâmetros do corpo da requisição:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `usuarioId` | `ObjectId` em texto | Sim | Identificador do usuário proprietário da meta. |
| `titulo` | Texto (`string`) | Sim | Título do objetivo financeiro. |
| `valorAlvo` | Número (`number`) | Sim | Valor total pretendido para concluir a meta. |
| `valorAtual` | Número (`number`) | Não | Valor inicial já acumulado (padrão: `0`). |
| `prazo` | Data ISO (`string` / `Date`) | Não | Data limite opcional da meta (padrão: `null`). |

**Exemplo de requisição:**

```http
POST /api/metas
Content-Type: application/json
```

```json
{
  "usuarioId": "6740ea108c00000000000010",
  "titulo": "Comprar uma bicicleta",
  "valorAlvo": 600,
  "valorAtual": 90
}
```

**Resposta de sucesso:** `201 Created`, com a meta persistida no MongoDB (ou adicionada em `METAS_FALLBACK` quando o banco está offline).

**Erros possíveis:** `400 Bad Request` quando `usuarioId`, `titulo` ou `valorAlvo` estão ausentes ou inválidos.

### GET `/api/aprovacoes/pendentes`

Lista as transações com `statusAprovacao: "pendente"` ordenadas por `createdAt` decrescente.

**Parâmetros:** não possui parâmetros de rota, query ou corpo.

**Exemplo de requisição:**

```http
GET /api/aprovacoes/pendentes
```

**Resposta de sucesso:** `200 OK`, com a lista de transações pendentes no MongoDB.

**Erros possíveis:**
- `503 Service Unavailable`: banco de dados desconectado (`{"erro": "Banco indisponível."}`).
- `500 Internal Server Error`: falha inesperada na consulta.

### PATCH `/api/aprovacoes/limite/:dependenteId`

Configura o limite máximo de gasto diário (`controlePais.limiteGastoDiario`) de um dependente vinculado ao responsável.

**Parâmetros:**

| Parâmetro | Local | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `dependenteId` | Rota (URL) | `ObjectId` em texto | Sim | Identificador do usuário dependente. |
| `responsavelId` | Corpo JSON | `ObjectId` em texto | Sim | Identificador do responsável vinculado ao dependente. |
| `limiteDiario` | Corpo JSON | Número (`number >= 0`) | Sim | Novo teto diário de gastos em reais. |

**Exemplo de requisição:**

```http
PATCH /api/aprovacoes/limite/6740ea108c00000000000010
Content-Type: application/json
```

```json
{
  "responsavelId": "6740ea008c00000000000001",
  "limiteDiario": 50
}
```

**Resposta de sucesso:** `200 OK`, confirmando o limite gravado no documento do dependente:

```json
{
  "dependenteId": "6740ea108c00000000000010",
  "limiteDiario": 50
}
```

**Erros possíveis:** `400 Bad Request` (IDs ou limite inválidos), `403 Forbidden` (responsável não vinculado ao dependente) e `503 Service Unavailable` (banco desconectado).

### PATCH `/api/aprovacoes/:id/aprovar`

Aprova uma transação pendente em sessão transacional do MongoDB: valida o vínculo entre `responsavelId` e o dependente, verifica se a soma das despesas aprovadas no dia (fuso `UTC-3`) respeita `controlePais.limiteGastoDiario`, debita o valor em `Conta.saldo` e grava `statusAprovacao: "aprovada"` e `aprovadaEm`.

**Parâmetros:**

| Parâmetro | Local | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | Rota (URL) | `ObjectId` em texto | Sim | Identificador da transação pendente. |
| `responsavelId` | Corpo JSON | `ObjectId` em texto | Sim | Identificador do responsável vinculado ao dependente. |

**Exemplo de requisição:**

```http
PATCH /api/aprovacoes/6740ea318c00000000000001/aprovar
Content-Type: application/json
```

```json
{
  "responsavelId": "6740ea008c00000000000001"
}
```

**Resposta de sucesso:** `200 OK`, com o documento da transação atualizado:

```json
{
  "transacao": {
    "_id": "6740ea318c00000000000001",
    "statusAprovacao": "aprovada",
    "aprovadaEm": "2026-12-10T15:30:00.000Z"
  }
}
```

**Erros possíveis:**
- `400 Bad Request`: `id` ou `responsavelId` inválido, valor inválido ou conta inexistente/ambígua.
- `403 Forbidden`: responsável não vinculado ao dependente dono da transação.
- `404 Not Found`: transação não encontrada.
- `409 Conflict`: transação já processada anteriormente, limite diário excedido ou saldo insuficiente na conta.
- `503 Service Unavailable`: banco MongoDB desconectado.

### PATCH `/api/aprovacoes/:id/negar`

Rejeita uma transação pendente validando o vínculo do `responsavelId`, alterando `statusAprovacao` para `"rejeitada"` sem debitar o saldo da conta.

**Parâmetros:**

| Parâmetro | Local | Tipo | Obrigatório | Descrição |
|---|---|---|---|---|
| `id` | Rota (URL) | `ObjectId` em texto | Sim | Identificador da transação pendente. |
| `responsavelId` | Corpo JSON | `ObjectId` em texto | Sim | Identificador do responsável vinculado ao dependente. |

**Exemplo de requisição:**

```http
PATCH /api/aprovacoes/6740ea318c00000000000001/negar
Content-Type: application/json
```

```json
{
  "responsavelId": "6740ea008c00000000000001"
}
```

**Resposta de sucesso:** `200 OK`, retornando `{ "transacao": { "_id": "...", "statusAprovacao": "rejeitada" } }`.

**Erros possíveis:** `400 Bad Request`, `403 Forbidden`, `404 Not Found`, `409 Conflict` (já processada) e `503 Service Unavailable`.

### Resumo dos endpoints

| Método | Rota | Finalidade | Sucesso | Principais erros |
|---|---|---|---|---|
| `GET` | `/api/health` | Verificar disponibilidade da API | `200` | `500` |
| `GET` | `/api/transacoes` | Listar transações (com filtro opcional `usuarioId`) | `200` | Fallback em memória sem banco; `500` |
| `POST` | `/api/transacoes` | Criar transação vinculada a usuário e conta | `201` | `400`, `404`, `503` |
| `GET` | `/api/metas` | Consultar metas (com filtro opcional `usuarioId`) | `200` | Fallback em memória sem banco; `500` |
| `POST` | `/api/metas` | Criar meta vinculada a `usuarioId` | `201` | `400` |
| `GET` | `/api/aprovacoes/pendentes` | Listar transações pendentes de aprovação | `200` | `500`, `503` |
| `PATCH` | `/api/aprovacoes/limite/:dependenteId` | Configurar limite diário do dependente | `200` | `400`, `403`, `503` |
| `PATCH` | `/api/aprovacoes/:id/aprovar` | Aprovar transação e debitar saldo da conta | `200` | `400`, `403`, `404`, `409`, `503` |
| `PATCH` | `/api/aprovacoes/:id/negar` | Rejeitar transação sem debitar saldo | `200` | `400`, `403`, `404`, `409`, `503` |

## 4. Próximas seções previstas

As seções selecionadas para este manual parcial são **C — Arquitetura básica** e **B1 — Referência da API**. As demais opções do template não fazem parte desta entrega e poderão ser documentadas em versões posteriores.

| Seção prevista | Quando será incluída |
|---|---|
| Estrutura do banco de dados (B2), com campos, tipos e relacionamentos detalhados | Próxima versão do manual ou entrega final |
| Regras de negócio (B3), com rastreabilidade detalhada dos requisitos e pontos de validação | Próxima versão do manual ou entrega final |
| Implantação no servidor (A), com configuração e publicação completas | Entrega final |
| Solução de problemas (A), com erros encontrados e procedimentos de correção | Entrega final |
| Guia de manutenção (A), com procedimentos para evolução do sistema | Entrega final |

---

## Apêndice — Situação da rastreabilidade dos requisitos

A tabela abaixo registra o vínculo entre requisitos e implementação sem atribuir ao sistema capacidades que ainda não foram concluídas ou medidas.

### Requisitos funcionais

| Código | Requisito | Situação documentada |
|---|---|---|
| **RF01** | Cadastro de usuários e seleção de versão (Basic/Premium) | Modelos de usuário existem no backend. Login e cadastro ainda não estão implementados; o projeto utiliza um seletor temporário de perfil. |
| **RF02** | Estabelecimento de metas financeiras | A interface apresenta metas e barras de progresso. A integração da interface com as rotas de metas ainda não está concluída. |
| **RF03** | Registro e visualização de gastos diários | Implementado na interface e na API: `POST /api/transacoes` registra solicitações e `GET /api/transacoes` lista registros, com validação dos dados de entrada. |
| **RF04** | Dicas financeiras inteligentes (IA) | A `HomeScreen` exibe um carrossel rotativo local de dicas financeiras e vídeos curtos pré-renderizados. Não há integração dinâmica em tempo real com API externa de IA generativa. |
| **RF05** | Notificações e materiais educativos sobre finanças | Implementado em estado local na interface: vídeos educativos, trilha com mini-quiz obrigatório em `AprenderScreen` e central de notificações in-app para Dependente e Responsável. Push notifications nativas permanecem previstas para a entrega final. |
| **RF06** | Operação em modo offline / contingência | Há fallback em memória no backend para listagens e estado local no `FinanceContext` quando a API ou o banco não estão disponíveis. Isso não representa sincronização offline persistente. |
| **RF08** | Funcionalidades de controle parental (Premium) | Painel parental e rotas `/api/aprovacoes` implementados, incluindo configuração de limite diário (`PATCH /api/aprovacoes/limite/:dependenteId`) e aprovação transacional com débito em `Conta.saldo` quando o MongoDB está conectado (com contingência local no frontend quando desconectado). |

### Requisitos não funcionais

| Código | Requisito | Situação documentada |
|---|---|---|
| **RNF01** | Tempo de resposta inferior a 1 segundo | Ainda não medido. É necessário executar testes de desempenho para verificar o atendimento ao requisito. |
| **RNF02** | Interface intuitiva e interativa | Interface construída em React Native, com telas e componentes interativos e execução web. A avaliação de usabilidade depende de validação com usuários. |
| **RNF03** | Acesso por senha ou autenticação segura | Não implementado nesta versão. Existem modelos de usuário, mas a API ainda não possui autenticação. |
| **RNF04** | Proteção e backup de dados em nuvem | MongoDB Atlas ainda não está conectado à aplicação conforme o código e os materiais recebidos. Não é possível afirmar que proteção e backup em nuvem estejam operacionais. |

