# Estrutura do Banco de Dados — FinTrack

Este documento descreve a modelagem de persistência no **MongoDB (Mongoose)** utilizada pelo backend do **FinTrack** e como ela se relaciona com o modelo conceitual do projeto e com o comportamento das rotas da API.

---

## Por que o diagrama tem 7 classes e o banco tem 4 coleções?

No modelo orientado a objetos / diagrama de classes do projeto, existem **7 classes**, mas na modelagem de documentos do MongoDB elas foram consolidadas em **4 coleções** (`usuarios`, `contas`, `transacoes` e `metas`):

1. **A herança virou o campo `tipo`:** Em vez de criar coleções separadas para subtipos de usuário (por exemplo, `Responsavel` e `Dependente` herdando de `Usuario`), tudo reside na coleção **`usuarios`** e a especialização é representada pelo campo discriminador `tipo` (ex.: `"responsavel"` e `"dependente"`). O vínculo hierárquico entre eles é feito por referência (`responsavelId`).
2. **`ControlePais` ficou dentro de `Usuario`:** Regras e preferências de controle parental (como limites de gasto, exigência de aprovação ou permissões vinculadas ao responsável) são modeladas como subdocumento/campos embutidos dentro de **`usuarios`**, evitando *joins* desnecessários em leituras frequentes do perfil e do painel dos pais.

---

## As 4 Coleções do Mongoose

### 1. `Usuario` (`backend/src/models/Usuario.js`)
Armazena dados cadastrais, papel no sistema (`tipo`), vínculo parental (`responsavelId`) e configurações/estado de controle parental e gamificação.

* **Campos principais:**
  * `nome` (`String`, obrigatório)
  * `email` (`String`, obrigatório, único)
  * `senha` (`String`, obrigatório)
  * `tipo` (`String`, ex.: `"responsavel"` | `"dependente"`, obrigatório)
  * `responsavelId` (`ObjectId` ref. `Usuario`, opcional/condicional para dependentes)
  * `controlePais` (subdocumento embutido com `exigirAprovacaoDespesa`, `limiteGastoDiario`, `limiteGastoMensal` e `permitirNovaMeta`)
  * `pontos` (`Number`, padrão `0`)
  * `ofensiva` (`Number`, padrão `0`)
  * `timestamps` (`createdAt`, `updatedAt`)

### 2. `Conta` (`backend/src/models/Conta.js`)
Representa as contas/carteiras financeiras vinculadas a um usuário (`usuarioId`).

* **Campos principais:**
  * `usuarioId` (`ObjectId` ref. `Usuario`, obrigatório)
  * `nome` / `descricao` (`String`)
  * `saldo` (`Number`, padrão `0`)
  * `tipo` (`String`, ex.: `"carteira"`, `"conta"`, `"cofrinho"`)
  * `timestamps` (`createdAt`, `updatedAt`)

### 3. `Transacao` (`backend/src/models/Transacao.js`)
Registra movimentações financeiras (entradas, despesas, transferências) e o status de aprovação quando aplicável.

* **Campos principais:**
  * `usuarioId` (`ObjectId` ref. `Usuario`, obrigatório)
  * `contaId` (`ObjectId` ref. `Conta`, opcional conforme fluxo)
  * `tipo` (`String`, ex.: `"receita"` | `"despesa"`)
  * `valor` (`Number`, obrigatório)
  * `categoria` (`String`)
  * `descricao` (`String`)
  * `statusAprovacao` (`String`, enum: `"pendente"` | `"aprovada"` | `"rejeitada"`, padrão `"pendente"`)
  * `aprovadaEm` (`Date`, padrão `null`, preenchido no momento em que o responsável aprova a transação para apuração do limite diário)
  * `timestamps` (`createdAt`, `updatedAt`)

### 4. `Meta` (`backend/src/models/Meta.js`)
Registra objetivos financeiros individuais de cada usuário.

* **Campos principais:**
  * `usuarioId` (`ObjectId` ref. `Usuario`, **obrigatório**)
  * `titulo` (`String`, obrigatório)
  * `valorAlvo` (`Number`, obrigatório)
  * `valorAtual` (`Number`, padrão `0`)
  * `prazo` (`Date`, opcional)
  * `concluida` (`Boolean`, padrão `false`)
  * `timestamps` (`createdAt`, `updatedAt`)

---

## Valores padrão nos modelos vs. estado demonstrativo da interface

Nos modelos Mongoose do backend (`Usuario.js` e `Conta.js`), todo novo registro inicia com valores zerados:
* `Conta.saldo`: `0`
* `Usuario.pontos`: `0`
* `Usuario.ofensiva`: `0`
* `Usuario.controlePais.limiteGastoDiario`: `null` (e `limiteGastoMensal`: `0`)

Os valores iniciais exibidos ao abrir o aplicativo sem login nesta entrega parcial (`saldo` de R$ 148,75, rendimento semanal de R$ 24,50, `150` pontos e `7` dias de ofensiva) pertencem exclusivamente ao estado local demonstrativo do frontend (`frontend/src/context/FinanceContext.js`), reproduzindo o cenário do protótipo do Figma para viabilizar testes imediatos de metas, despesas e resgates antes da etapa de cadastro/autenticação.

---

## Comportamento sem o MongoDB Atlas conectado

Quando a aplicação roda **sem conexão ativa com o MongoDB** (`MONGODB_URI` ausente ou serviço indisponível em `backend/src/config/db.js`):

* **Leitura de transações e metas (`GET /api/transacoes`, `GET /api/metas`) e criação de metas (`POST /api/metas`):** operam com **listas de contingência (*fallback*) em memória** no backend em vez de consultar o banco.
* **Operações transacionais e de aprovação (`POST /api/transacoes` e `/api/aprovacoes/*`):** retornam **`503 Service Unavailable`** (`{"erro":"Banco indisponível."}`), pois validam vínculos relacionais (`usuarioId`, `contaId`, `responsavelId`) e executam atualização atômica de `Conta.saldo` no MongoDB. Quando a API retorna erro ou não está acessível, a interface Web/PWA mantém a demonstração ativa por meio da reserva local do `FinanceContext`.
