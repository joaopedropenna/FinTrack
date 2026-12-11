# Roteiro prático de testes da API REST

## Preparação

Na raiz do projeto, inicie a API:

```bash
npm run backend
```

O servidor escuta na porta `3000` por padrão (ou na porta configurada em `PORT`). Em outro terminal, defina a URL base:

```bash
BASE=http://localhost:3000
```

No Windows PowerShell, use `$BASE = "http://localhost:3000"`. A coleção [api-requests.http](api-requests.http) também pode ser executada diretamente com a extensão **REST Client** no VS Code.

> **Observação sobre o MongoDB:** as rotas `GET /api/health`, `GET /api/transacoes`, `GET /api/metas`, `POST /api/metas` e a validação `400` de entrada em `POST /api/transacoes` funcionam mesmo sem instância MongoDB ativa. Já a gravação relacional de `POST /api/transacoes` (que verifica `Usuario` e `Conta`) e as rotas `/api/aprovacoes/*` (que usam transação Mongoose e debitam `Conta.saldo`) exigem uma instância MongoDB conectada via `MONGODB_URI` (retornando `503 Service Unavailable` quando o banco está desconectado).

## 1. Verificar a saúde da API — `GET /api/health`

```bash
curl -i "$BASE/api/health"
```

Esperado: `200 OK` e JSON indicando o serviço ativo:

```json
{
  "status": "online",
  "app": "FinTrack API",
  "version": "1.0.0",
  "timestamp": "<data e hora da chamada>"
}
```

## 2. Listar transações — `GET /api/transacoes`

```bash
curl -i "$BASE/api/transacoes"
```

Esperado: `200 OK` e um array JSON (lista do banco quando conectado ou lista em memória `TRANSACOES_FALLBACK` quando desconectado). Aceita opcionalmente `?usuarioId=<ObjectId>`.

## 3. Validar e criar transação — `POST /api/transacoes`

### 3.1 Rejeição de entradas inválidas (`400 Bad Request`)

Valor menor ou igual a zero:

```bash
curl -i -X POST "$BASE/api/transacoes" \
  -H 'Content-Type: application/json' \
  -d '{"descricao":"Compra","valor":-10}'
```

Descrição vazia ou contendo apenas espaços:

```bash
curl -i -X POST "$BASE/api/transacoes" \
  -H 'Content-Type: application/json' \
  -d '{"descricao":"   ","valor":10}'
```

Resposta esperada para ambos: `400 Bad Request` com `{"error":"Valor inválido."}`.

### 3.2 Criação de transação vinculada a usuário e conta (`201 Created` com MongoDB ativo)

Substitua `<USUARIO_ID>` e `<CONTA_ID>` por IDs reais existentes no MongoDB:

```bash
curl -i -X POST "$BASE/api/transacoes" \
  -H 'Content-Type: application/json' \
  -d '{"usuarioId":"<USUARIO_ID>","contaId":"<CONTA_ID>","tipo":"despesa","descricao":"Material escolar","valor":89.90,"categoria":"Educação"}'
```

Esperado com MongoDB ativo: `201 Created` com `statusAprovacao: "pendente"`. Sem MongoDB ativo: `503 Service Unavailable` (`{"erro":"Banco indisponível."}`).

## 4. Listar metas — `GET /api/metas`

```bash
curl -i "$BASE/api/metas"
```

Esperado: `200 OK` e um array JSON de metas.

## 5. Criar meta — `POST /api/metas`

```bash
curl -i -X POST "$BASE/api/metas" \
  -H 'Content-Type: application/json' \
  -d '{"usuarioId":"6740ea108c00000000000010","titulo":"Notebook","valorAlvo":2500,"valorAtual":300}'
```

Esperado: `201 Created` com a meta criada (no MongoDB quando conectado ou no fallback em memória quando desconectado). Se `usuarioId`, `titulo` ou `valorAlvo` forem omitidos, retorna `400 Bad Request`.

## 6. Configurar limite diário do dependente — `PATCH /api/aprovacoes/limite/:dependenteId`

Com MongoDB conectado e vínculo `responsavelId` cadastrado no dependente:

```bash
curl -i -X PATCH "$BASE/api/aprovacoes/limite/<DEPENDENTE_ID>" \
  -H 'Content-Type: application/json' \
  -d '{"responsavelId":"<RESPONSAVEL_ID>","limiteDiario":50}'
```

Esperado: `200 OK` com `{"dependenteId":"<DEPENDENTE_ID>","limiteDiario":50}`.

## 7. Listar despesas pendentes — `GET /api/aprovacoes/pendentes`

```bash
curl -i "$BASE/api/aprovacoes/pendentes"
```

Esperado com MongoDB ativo: `200 OK` e array de transações com `statusAprovacao: "pendente"`. Sem MongoDB ativo: `503 Service Unavailable`.

## 8. Aprovar ou negar despesa — `PATCH /api/aprovacoes/:id/aprovar` e `/negar`

### Aprovar (debita `Conta.saldo` e valida limite diário)

```bash
curl -i -X PATCH "$BASE/api/aprovacoes/<ID_PENDENTE>/aprovar" \
  -H 'Content-Type: application/json' \
  -d '{"responsavelId":"<RESPONSAVEL_ID>"}'
```

Esperado: `200 OK` e `{"transacao":{"_id":"<ID>","statusAprovacao":"aprovada",...}}`.

### Negar (rejeita sem debitar saldo)

```bash
curl -i -X PATCH "$BASE/api/aprovacoes/<OUTRO_ID_PENDENTE>/negar" \
  -H 'Content-Type: application/json' \
  -d '{"responsavelId":"<RESPONSAVEL_ID>"}'
```

Esperado: `200 OK` e `{"transacao":{"_id":"<ID>","statusAprovacao":"rejeitada",...}}`.

## 9. Casos de erro nas rotas de aprovação (com MongoDB ativo)

- **ID malformado (`400 Bad Request`):** `PATCH /api/aprovacoes/id-invalido/aprovar` -> `{"erro":"ID inválido."}`
- **Responsável não vinculado (`403 Forbidden`):** `responsavelId` sem vínculo com o dependente -> `{"erro":"Responsável não vinculado ao dependente."}`
- **Transação inexistente (`404 Not Found`):** `ObjectId` válido não encontrado -> `{"erro":"Transação não encontrada."}`
- **Conflito de regra (`409 Conflict`):** transação já processada, limite diário excedido ou saldo insuficiente na conta.
