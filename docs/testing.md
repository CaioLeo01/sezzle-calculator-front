# Testes e validação

## Unitários e integração de UI

Vitest e Testing Library cobrem o contrato dos services (todos os endpoints, body, query string, erros, respostas inválidas, URL ausente e cancelamento), seleção de profile, query keys, paginação, invalidação, componentes do DS e estados/fluxos de Calculadora e Histórico.

## E2E e acessibilidade

Playwright cobre o fluxo cálculo → resposta simulada da API → histórico atualizado e executa axe-core na tela da calculadora. A API é simulada por rota interceptada, mantendo os testes reproduzíveis sem uma base de dados.

## Comandos

```powershell
npm install
npm run lint
npm run typecheck
npm test -- --run
npm run test:coverage
npm run e2e
npm run build
```

Para validar integração real, inicie a API Go em `localhost:7070`, defina `VITE_API_BASE_URL` no profile local e use a UI ou a documentação Swagger da API.

O E2E Playwright exige Chromium. Instale o navegador uma vez antes de rodar a suíte:

```powershell
npx playwright install chromium
```
