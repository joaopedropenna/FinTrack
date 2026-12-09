# Manual Técnico Parcial — FinTrack

**Projeto:** FinTrack — Aplicativo para educação financeira de crianças e adolescentes  
**Disciplina:** Práticas Extensionistas Integradoras III  
**Docente:** Profa. Ma. Laila Alves Santos  
**Equipe:** Gabriel de Almeida Rezende Nunes, Guilherme de Oliveira Ferreira, João Pedro Penna de Oliveira Silva, João Vitor Dias de Almeida, Thiago Alves do Nascimento e Thúlio da Silva Alves

**Versão:** 1.1  
**Data:** 08/12/2026  
**Repositório:** URL do GitHub não informada no pacote recebido. O endereço de acesso à aplicação publicado é https://fintrack-kiyt.onrender.com.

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
- **Autenticação:** a API ainda não possui autenticação. As rotas documentadas não exigem token ou sessão.
- **Cabeçalho para envio de JSON:** `Content-Type: application/json`.
- **Rotas de aprovação:** o backend atualiza o campo `status` da despesa. O PATCH não executa débito do saldo; o ajuste de saldo observado no fluxo atual é realizado pelo frontend.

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

Lista as transações financeiras.

**Parâmetros:** não possui parâmetros de rota, query ou corpo.

**Exemplo de requisição:**

```http
GET /api/transacoes
```

**Resposta de sucesso:** `200 OK`, com uma lista de transações. Cada item pode conter identificador, descrição, valor, categoria, tipo, status e data. Se a consulta ao banco falhar ou não retornar registros, o controlador pode responder com dados simulados em memória.

```json
[
  {
    "id": "1",
    "descricao": "Jogos",
    "valor": 70.00,
    "categoria": "Jogos",
    "tipo": "Despesa",
    "status": "Pendente",
    "data": "2026-12-08T12:00:00.000Z"
  }
]
```

**Erros possíveis:** o controlador utiliza os dados simulados em memória quando ocorre uma falha na consulta, em vez de retornar um código de erro HTTP nesse caso.

### POST `/api/transacoes`

Registra uma solicitação de despesa. A rota valida a descrição e o valor antes de criar a transação.

**Parâmetros do corpo da requisição:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `descricao` | Texto (`string`) | Sim | Descrição da despesa. Não pode estar ausente, vazia ou conter somente espaços. |
| `valor` | Número (`number`) ou valor conversível para número | Sim | Valor da despesa. Deve ser numérico, finito e maior que zero. |
| `categoria` | Texto (`string`) | Não | Categoria da despesa. Se omitida ou avaliada como falsa, o backend utiliza `Outros`. |

**Exemplo de requisição:**

```http
POST /api/transacoes
Content-Type: application/json
```

```json
{
  "descricao": "Jogo Digital",
  "valor": 70.00,
  "categoria": "Jogos"
}
```

**Resposta de sucesso:** `201 Created`, com o registro criado. A transação é criada como tipo `Despesa` e status `Pendente`.

```json
{
  "_id": "6740ea318c00000000000001",
  "descricao": "Jogo Digital",
  "valor": 70.00,
  "categoria": "Jogos",
  "tipo": "Despesa",
  "status": "Pendente"
}
```

**Erros possíveis:**

- `400 Bad Request`: descrição ausente, não textual, vazia ou composta somente por espaços; valor ausente, vazio, não numérico, não finito, igual a zero ou negativo. A resposta é:

```json
{
  "error": "Valor inválido."
}
```

- `500 Internal Server Error`: erro externo ao fluxo de validação durante o processamento da requisição. Se a gravação no banco falhar dentro da tentativa de persistência, o controlador tenta criar o registro no fallback em memória e pode responder `201 Created`.

### GET `/api/metas`

Consulta as metas cadastradas.

**Parâmetros:** não possui parâmetros de rota, query ou corpo.

**Exemplo de requisição:**

```http
GET /api/metas
```

**Resposta de sucesso:** `200 OK`, com uma lista de metas. O controlador retorna dados simulados se a consulta não encontrar registros ou se ocorrer falha na consulta ao banco.

```json
[
  {
    "id": "1",
    "titulo": "Comprar um videogame novo",
    "valorAtual": 210.00,
    "valorTotal": 350.00,
    "porcentagem": 60,
    "icone": "🎮",
    "cor": "#004590"
  }
]
```

**Erros possíveis:** o controlador utiliza a lista simulada em memória quando ocorre uma falha na consulta, em vez de retornar um código de erro HTTP nesse caso.

### POST `/api/metas`

Cria uma meta no backend. A rota está implementada, embora a interface atual mantenha suas metas em estado local e não esteja integrada a esse endpoint.

**Parâmetros do corpo da requisição:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `titulo` | Texto (`string`) | Sim | Título da meta, obrigatório no modelo Mongoose. |
| `valorTotal` | Número (`number`) ou valor conversível para número | Sim | Valor total pretendido para a meta, obrigatório no modelo. |
| `valorAtual` | Número (`number`) ou valor conversível para número | Não | Valor já acumulado. O controlador utiliza `0` quando o campo é omitido ou avaliado como falso. |
| `icone` | Texto (`string`) | Não | Ícone associado à meta. Padrão do controlador: `🎯`. |
| `cor` | Texto (`string`) | Não | Cor associada à meta. Padrão: `#004590`. |

**Exemplo de requisição:**

```http
POST /api/metas
Content-Type: application/json
```

```json
{
  "titulo": "Comprar uma bicicleta",
  "valorAtual": 90,
  "valorTotal": 600,
  "icone": "🚲",
  "cor": "#2b88c0"
}
```

**Resposta de sucesso:** `201 Created`, com o documento criado.

**Erros possíveis:** `500 Internal Server Error` quando ocorre falha ao criar ou salvar a meta. O controlador responde com:

```json
{
  "error": "Erro ao criar meta"
}
```

### GET `/api/aprovacoes/pendentes`

Lista as despesas que aguardam avaliação do responsável. O controlador filtra transações do tipo `Despesa` com status `Pendente`, ordenadas pela data em ordem decrescente.

**Parâmetros:** não possui parâmetros de rota, query ou corpo.

**Exemplo de requisição:**

```http
GET /api/aprovacoes/pendentes
```

**Resposta de sucesso:** `200 OK`, com uma lista de despesas pendentes.

```json
[
  {
    "_id": "6740ea318c00000000000001",
    "descricao": "Jogo Digital",
    "valor": 70.00,
    "categoria": "Jogos",
    "tipo": "Despesa",
    "status": "Pendente",
    "data": "2026-12-08T12:00:00.000Z"
  }
]
```

**Erros possíveis:** `500 Internal Server Error` quando ocorre falha na consulta. A resposta contém:

```json
{
  "error": "Não foi possível listar as despesas pendentes."
}
```

### PATCH `/api/aprovacoes/:id/aprovar`

Altera o status de uma despesa pendente para `Aprovada`.

**Parâmetros:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | Identificador MongoDB (`ObjectId`) em texto | Sim | Identificador da transação informado no caminho da URL. |

**Exemplo de requisição:**

```http
PATCH /api/aprovacoes/6740ea318c00000000000001/aprovar
```

**Resposta de sucesso:** `200 OK`, com mensagem de confirmação e a transação atualizada.

```json
{
  "message": "Despesa aprovada com sucesso!",
  "transacao": {
    "_id": "6740ea318c00000000000001",
    "status": "Aprovada"
  }
}
```

**Erros possíveis:**

- `400 Bad Request`: identificador inválido ou registro que não seja do tipo `Despesa`.
- `404 Not Found`: não existe despesa com o identificador informado.
- `409 Conflict`: a despesa já foi processada e não está mais pendente.
- `500 Internal Server Error`: erro interno ao atualizar a despesa.

### PATCH `/api/aprovacoes/:id/negar`

Altera o status de uma despesa pendente para `Negada`.

**Parâmetros:**

| Parâmetro | Tipo | Obrigatório | Descrição |
|---|---|---|---|
| `id` | Identificador MongoDB (`ObjectId`) em texto | Sim | Identificador da transação informado no caminho da URL. |

**Exemplo de requisição:**

```http
PATCH /api/aprovacoes/6740ea318c00000000000001/negar
```

**Resposta de sucesso:** `200 OK`, com mensagem de confirmação e a transação atualizada.

```json
{
  "message": "Despesa negada com sucesso!",
  "transacao": {
    "_id": "6740ea318c00000000000001",
    "status": "Negada"
  }
}
```

**Erros possíveis:**

- `400 Bad Request`: identificador inválido ou registro que não seja do tipo `Despesa`.
- `404 Not Found`: não existe despesa com o identificador informado.
- `409 Conflict`: a despesa já foi processada e não está mais pendente.
- `500 Internal Server Error`: erro interno ao atualizar a despesa.

**Observação sobre o processamento da aprovação:** no backend atual, os dois endpoints PATCH modificam somente o campo `status` da transação. Eles não debitam o saldo da conta. O `FinanceContext` do frontend atualiza o saldo local após uma resposta de aprovação bem-sucedida. Essa implementação deve ser considerada ao evoluir a regra de negócio para que a operação financeira seja executada e persistida no backend.

### Resumo dos endpoints

| Método | Rota | Finalidade | Sucesso | Principais erros |
|---|---|---|---|---|
| `GET` | `/api/health` | Verificar disponibilidade da API | `200` | `500` |
| `GET` | `/api/transacoes` | Listar transações | `200` | Utiliza fallback em memória em caso de falha |
| `POST` | `/api/transacoes` | Criar solicitação de despesa | `201` | `400`, `500` |
| `GET` | `/api/metas` | Consultar metas | `200` | Utiliza lista simulada em caso de falha |
| `POST` | `/api/metas` | Criar meta no backend | `201` | `500` |
| `GET` | `/api/aprovacoes/pendentes` | Listar despesas pendentes | `200` | `500` |
| `PATCH` | `/api/aprovacoes/:id/aprovar` | Marcar despesa como aprovada | `200` | `400`, `404`, `409`, `500` |
| `PATCH` | `/api/aprovacoes/:id/negar` | Marcar despesa como negada | `200` | `400`, `404`, `409`, `500` |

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
| **RF04** | Dicas financeiras inteligentes (IA) | Existe um card fixo de dica na `HomeScreen`. Não há integração com serviço de IA identificada no código analisado. |
| **RF05** | Notificações e materiais educativos sobre finanças | A tela `AprenderScreen` apresenta conteúdos educativos e pontuação. Não foi identificada implementação de notificações. |
| **RF06** | Operação em modo offline / contingência | Há fallback em memória no backend para transações e estado local no `FinanceContext` quando a API não está disponível. Isso não representa persistência ou sincronização offline garantida. |
| **RF08** | Funcionalidades de controle parental (Premium) | O painel parental e as rotas de listagem e atualização de status das aprovações estão implementados. O PATCH do backend altera o status; o débito do saldo ocorre no frontend. |

### Requisitos não funcionais

| Código | Requisito | Situação documentada |
|---|---|---|
| **RNF01** | Tempo de resposta inferior a 1 segundo | Ainda não medido. É necessário executar testes de desempenho para verificar o atendimento ao requisito. |
| **RNF02** | Interface intuitiva e interativa | Interface construída em React Native, com telas e componentes interativos e execução web. A avaliação de usabilidade depende de validação com usuários. |
| **RNF03** | Acesso por senha ou autenticação segura | Não implementado nesta versão. Existem modelos de usuário, mas a API ainda não possui autenticação. |
| **RNF04** | Proteção e backup de dados em nuvem | MongoDB Atlas ainda não está conectado à aplicação conforme o código e os materiais recebidos. Não é possível afirmar que proteção e backup em nuvem estejam operacionais. |

