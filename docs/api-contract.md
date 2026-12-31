# Contrato consumido da API

A API Go executa e persiste os cálculos. O frontend usa `http://localhost:7070` no profile develop.

## Endpoints consumidos pelo frontend

- `POST /api/v1/calculations`: `{ "operation": "add", "operands": [2, 3] }` retorna o cálculo persistido com `id`, `operation`, `operands`, `result` e `createdAt`.
- `GET /api/v1/calculations?limit=10&offset=0`: `{ "items": [], "pagination": { "limit": 10, "offset": 0, "total": 0 } }`.
- `GET /api/v1/calculations/{id}`: retorna um cálculo sem envelope adicional.

Operações: `add`, `subtract`, `multiply`, `divide`, `power`, `sqrt` e `percentage`. `sqrt` recebe um operando. `percentage` recebe `[valor, percentual]`.

Erros HTTP são representados por `{ "error": { "code": "...", "message": "..." } }`. O frontend fornece mensagens orientadas à pessoa e não mostra detalhes internos.

## Observabilidade da API

A API também expõe `GET /health/live` e `GET /health/ready` para monitoramento operacional. Esses endpoints são reservados à infraestrutura e **não são consumidos pelo frontend**.
