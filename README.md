# Sezzle Calculator — Frontend

Frontend React + TypeScript + Vite da calculadora Sezzle. Usa TanStack Query para estado remoto, services para HTTP e o Design System consultado no Stitch.

## Início rápido

1. Instale Node.js e npm.
2. Ajuste `VITE_API_BASE_URL` no `.env.develop` para a API local (por padrão, `http://localhost:7070`).
3. Rode `npm install` e `npm run dev`.

Para iniciar PostgreSQL, frontend e API em containers juntos, rode `docker compose up --build -d` na raiz de `sezzle-calculator-api`. Não é necessário configurar `.env.develop` para esse fluxo; veja [Docker](docs/docker.md).

O arquivo `.env` versionado seleciona o profile e declara as chaves sem valores. `.env.<profile>` é local e contém os valores. Não há `.env.example`.

## Documentação

- [Arquitetura e fluxos](docs/architecture.md)
- [Design System Sezzle](docs/design-system.md)
- [Acessibilidade](docs/accessibility.md)
- [Referências Stitch](docs/stitch-reference.md)
- [Contrato consumido e estados da API](docs/api-contract.md)
- [Testes e validação](docs/testing.md)
- [Docker](docs/docker.md)
