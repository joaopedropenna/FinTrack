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
  * `controlePais` (objeto embutido com regras/limites/aprovação parental)
  * `pontos` (`Number`, padrão `0`)
  * `ofensivaDias` (`Number`, padrão `0`)
  * `timestamps` (`createdAt`, `updatedAt`)

### 2. `Conta` (`backend/src/models/Conta.js`)
Representa as contas/carteiras financeiras vinculadas a um usuário (`usuarioId`).

* **Campos principais:**
  * `usuarioId` (`ObjectId` ref. `Usuario`, obrigatório)
  * `nome` / `descricao` (`String`)
  * `saldo` (`Number`, padrão `0`)
  * `tipoConta` (`String`, ex.: `"carteira"`, `"conta"`, `"cofrinho"`)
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
  * `statusAprovacao` (`String`, ex.: `"pendente"` | `"aprovada"` | `"rejeitada"`)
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

## Comportamento sem o MongoDB Atlas conectado

Quando a aplicação roda **sem conexão ativa com o MongoDB Atlas** (ex.: `MONGO_URI` ausente ou falha na conexão em `src/config/db.js`):

* **Rotas de transações e metas:** devolvem **dados fixos (*mock* / fallback)** em memória ou respostas estáticas em vez de persistir ou ler documentos reais do banco.
* **Rotas de aprovação (`aprovacaoController.js`):** **falham** (erro de conexão/query ou ausência de dados persistidos/documentos pendentes no banco), pois dependem diretamente da persistência e consulta real aos registros no MongoDB.
