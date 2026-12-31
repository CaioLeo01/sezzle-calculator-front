# Testes e validação

## Unitários e integração de UI

Vitest e Testing Library cobrem o contrato dos services (todos os endpoints, body, query string, erros, respostas inválidas, URL ausente e cancelamento), seleção de profile, query keys, paginação, invalidação, componentes do DS (incluindo os três estados de Toast e fechamento acessível) e estados/fluxos de Calculadora e Histórico.

## E2E e acessibilidade

Playwright cobre o fluxo cálculo → resposta simulada da API → histórico atualizado, acessibilidade automática com axe-core na calculadora e no histórico (temas claro e escuro), transições do menu, suporte à preferência por movimento reduzido, alinhamento do cabeçalho entre rotas, encaixe completo da navegação em viewports de 320, 335, 360 e 390 px e ausência de requests do frontend para `/health/*`. A API é simulada por rota interceptada, mantendo os testes reproduzíveis sem uma base de dados. Consulte [Acessibilidade](accessibility.md) para o escopo e as limitações dessa verificação.

## Comandos

Vitest 4 e jsdom 31 exigem Node.js `^22.22.2`, `^24.15.0` ou `>=26`; o ambiente validado nesta auditoria usa Node.js 24.21.0.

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
