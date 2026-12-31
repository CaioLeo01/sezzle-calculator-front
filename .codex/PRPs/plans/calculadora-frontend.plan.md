# PRP: Frontend estrutural da calculadora

## Resumo

Implementar o frontend em React, TypeScript e Vite com TanStack Query, services e composição seguindo o projeto Stitch Sezzle. O projeto Stitch já contém Design System, calculadora e histórico; usar essas telas como especificação visual e implementar os componentes no repositório sem CSS inline.

Este plano pertence ao repositório sezzle-calculator-front e fica em .codex/PRPs/plans. O plano foi aprovado e a implementação está autorizada.

## User story

Como pessoa usuária da calculadora, quero executar operações e consultar o histórico por uma interface conectada à API, para acompanhar os resultados sem duplicar a regra matemática no navegador.

## Contexto observado

- O repositório contém README.md, LICENSE e .gitignore, sem app, Design System ou convenções existentes.
- O .gitignore atual tem regras de Go e deverá ser substituído por regras apropriadas ao frontend.
- O repositório estava limpo em develop; origin/develop está disponível.
- Node v24.22.3 e npm via Volta estão disponíveis.
- A API e sua fonte de verdade do contrato estão no repositório sezzle-calculator-api. O plano da API fica em sezzle-calculator-api/.codex/PRPs/plans/calculadora-api-go.plan.md.

## Requisitos confirmados

- React + TypeScript + Vite e TanStack Query.
- Services separam HTTP da UI; queries/mutations mantêm estado remoto e invalidam histórico após cálculo.
- Usar a fonte visual Stitch do projeto 7221592357296259998: Design System Sezzle, tela Calculadora e tela Histórico.
- Implementar componentes e tokens necessários para as telas Stitch aprovadas.
- Nunca usar CSS inline: nenhum atributo style nem prop style; manter estilos em folhas externas/CSS Modules e tokens.
- O backend Go é a única fonte de cálculo.
- Testes unitários amplos para todas as unidades necessárias, mais integração UI/API e E2E do fluxo principal.
- .env é versionado com perfil e nomes das variáveis sem valores de ambiente; profiles locais fornecem valores. Não criar .env.example.
- Somente o plano fica em .codex/PRPs/plans; documentação geral do front fica em docs/.

## Fonte visual Stitch e dependência da API

Projeto Stitch 7221592357296259998: “Calculadora Moderna Minimalista”.
- Design System “Sezzle — Design System”: node node_14559060660576731971.
- Tela “Calculadora — Sezzle”: node node_10264017277929576446.
- Tela “Histórico — Sezzle”: node node_12417763300308694454.

Usar o MCP Stitch para recuperar tokens, componentes e HTML dessas referências. Traduzir Tailwind/export para componentes React e estilos CSS externos; não usar CDN Tailwind ou CSS inline. Centralizar os tokens do projeto em CSS e documentar inventário/decisões em docs/design-system.md. Organizar os demais documentos em docs/ e manter apenas este PRP em .codex/PRPs/plans.

A identidade inclui papel quente, terracota para ações primárias, azul-ardósia para operadores, Manrope, Instrument Sans, Red Hat Mono, escala de espaçamento de 4/6/8/16/24/32px, raios 6/10/14/20/24/9999px e transições curtas.

A API Go da porta 7070 é fonte de verdade do contrato, documentado em Swagger no repo sezzle-calculator-api. O front chama:
- POST /api/v1/calculations com operation e operands;
- GET /api/v1/calculations com limit e offset;
- GET /api/v1/calculations/{id};
- GET /health/live e GET /health/ready para status.

Valores de operation: add, subtract, multiply, divide, power, sqrt e percentage. percentage envia [valor, percentual]; sqrt envia um operando. Apresentar erros 400/422 sem detalhes internos.

## Arquitetura frontend

- **Services:** encapsulam fetch, URL base, serialização, DTOs, erros e cancelamento via AbortSignal; sem lógica aritmética.
- **Queries/mutations:** hooks TanStack Query; history e item por id como queries; cálculo como mutation; invalidar histórico no sucesso.
- **Composição:** features de calculadora e histórico compõem os componentes React do DS Sezzle.
- **Design tokens:** paleta, tipografia, escala, shapes e motion em CSS variables semânticas, com tema light/dark da referência.
- **Componentes:** Button, Card, Toggle, Typography e peças de calculadora/histórico necessárias, acessíveis e com variantes/estados descritos no DS.
- **Provider:** QueryClientProvider na raiz.
- **Telas:** implementar layout e estados da Calculadora e do Histórico a partir das telas Stitch; não inventar telas fora do escopo.

### Política de CSS

Proibido CSS inline em qualquer componente: não usar atributo HTML style nem React style={{...}}. Usar CSS Modules ou arquivos CSS externos e classes que consomem tokens. Esta regra deve constar no AGENTS.md do frontend.

## Requisitos funcionais

- **FE-01:** permitir selecionar uma operação e enviar os operandos esperados à API.
- **FE-02:** enviar sqrt com um operando e as demais operações com dois.
- **FE-03:** apresentar resultado somente depois da resposta da API.
- **FE-04:** apresentar loading e impedir submit duplicado enquanto a mutation estiver pendente.
- **FE-05:** exibir erros de validação/domínio de forma clara e segura.
- **FE-06:** consultar, paginar e atualizar o histórico após cálculo bem-sucedido.
- **FE-07:** buscar um cálculo por id quando o fluxo de tela utilizar essa consulta.
- **FE-08:** obter a base da API por variável de ambiente/profile.

## Requisitos não funcionais

- React/TypeScript legível, tipado e organizado por responsabilidades.
- TanStack Query gerencia estado remoto; componentes não mantêm cópias concorrentes do histórico.
- Services isolam HTTP e permitem mocks em testes.
- Implementar o DS Stitch aprovado; sem CSS inline, inclusive style={{...}} ou atributo style.
- Implementar as telas existentes no Stitch como referência visual aprovada.
- Evitar cálculos no cliente, segredos no bundle e mensagens com detalhes de banco.
- Suportar acessibilidade por teclado e nomes/estados acessíveis nos componentes existentes.

## Estrutura de arquivos proposta

- src/services/calculation.service.ts e history.service.ts — chamadas HTTP.
- src/queries/calculation.queries.ts e history.queries.ts — queries e mutation TanStack.
- src/features/calculator/ — composição estrutural do fluxo de cálculo.
- src/features/history/ — composição estrutural de histórico e paginação.
- src/components/ — componentes React reutilizáveis do DS Sezzle aprovado, com estilos em CSS Modules/arquivos externos.
- src/types/ — DTOs da API.
- src/test/ — setup e utilitários de testes.
- .env versionado, .gitignore, AGENTS.md, README.md, package.json e configurações Vite/TypeScript/Vitest.
- src/styles/tokens.css e globals.css; components/*/*.module.css para estilos, sem inline CSS.
- docs/design-system.md, docs/stitch-reference.md, docs/architecture.md e docs/testing.md.

## Profiles .env

- .env versionado conterá APP_PROFILE=develop e VITE_API_BASE_URL= sem valores de profile.
- O bootstrap Vite lê APP_PROFILE do .env, carrega .env.<profile> e mescla placeholders vazios sem sobrepor os valores do profile; variáveis do processo têm precedência.
- Criar .env.develop local com VITE_API_BASE_URL=http://localhost:7070. .env.homol e .env.prod também ficam locais.
- .gitignore ignora .env.* e mantém .env rastreável. Não criar .env.example.
- O front não armazena segredos.

## Conteúdo obrigatório do AGENTS.md

O AGENTS.md do frontend deve registrar:
- apenas o plano fica em .codex/PRPs/plans; documentação restante fica em docs/;
- .env é versionado sem valores de profile; somente .env.<profile> contém valores e fica local;
- services isolam HTTP e TanStack Query controla estado remoto/cache;
- seguir o DS/telas Stitch e reutilizar componentes;
- nunca usar CSS inline (atributo style ou prop style); somente CSS externo/CSS Modules com tokens;
- executar lint, typecheck, testes unitários/integrados/E2E e build.

O AGENTS.md da API deve declarar que só o plano fica em .codex/PRPs/plans e os demais documentos ficam em docs/.

## Plano TDD

1. **Fundação:** criar feature/calculadora-aritmetica a partir de develop neste repo; configurar React/Vite/TypeScript, TanStack Query, Vitest, lint, .env versionado, docs/ e AGENTS.md.
2. **Tokens e componentes:** extrair dados pelo Stitch MCP e escrever testes de tokens/variantes/comportamento/accessibility antes de implementar componentes React e CSS externo.
3. **Services:** testes de request/response por endpoint, errors, timeout, cancellation e serialization; implementar services.
4. **Queries/mutations:** testes de query keys, cache, loading/error/success, paginação e invalidação; implementar hooks TanStack.
5. **Telas:** integrar os componentes às referências Calculator/History do Stitch; testar teclado, inputs, erros, operação, histórico e viewport.
6. **Integração:** ligar ao backend em 7070, rodar Playwright E2E de cálculo/histórico, revisar acessibilidade e documentar em docs/.

## Cobertura de testes necessária

- **Services:** cada endpoint, query string, serialização, resposta inválida, erros 400/422/500, timeout, abort/cancelamento e falha de rede.
- **Queries e mutations:** keys por parâmetros, cache, retry configurado, loading/error/success, paginação e invalidação após cálculo.
- **Componentes:** campos/operações, teclado, submit duplicado, resultado, mensagens de erro e estados vazios; usar queries acessíveis e user-event.
- **Design System:** variantes/tokens essenciais, estados disabled/focus e acessibilidade dos componentes interativos.
- **Ambiente:** profile selecionado, variáveis vazias no .env base, valores do .env.<profile>, precedência de process.env e base URL inválida.
- **Integração/E2E:** fluxo cálculo → resposta da API → histórico atualizado; navegação entre telas calculadora/histórico e falha/readiness da API.
- **Qualidade visual:** verificar ambas as telas Stitch com viewport desktop e responsivo; confirmar ausência de atributos/props de CSS inline.
- **Responsividade:** a calculadora e seu teclado ficam inteiros no viewport sem rolagem vertical em telas desktop e mobile comuns.
## Comandos de validação previstos

- npm ci.
- npm run lint.
- npm run typecheck.
- npm test -- --run.
- npm test -- --run --coverage.
- Playwright E2E para os fluxos API/frontend e validação visual nos viewports das telas Stitch.
- npm run build.
- Smoke test com API em http://localhost:7070.

Node/npm estão disponíveis via Volta para executar os comandos. Nenhum teste foi executado nesta etapa de planejamento.

## Critérios de aceite

- React + TypeScript + Vite está estruturado e usa TanStack Query.
- Services encapsulam HTTP; queries e mutations gerenciam estado remoto/cache.
- O front usa o contrato da API Go e apresenta resultado e histórico sem calcular localmente.
- .env versionado declara as chaves sem valores de profile; os perfis locais fornecem os valores e não há .env.example.
- O .gitignore usa regras do frontend e ignora arquivos .env.* de profile, node_modules e artefatos de build; o .env base permanece rastreável.
- As telas Calculator/History seguem os protótipos Stitch e usam o DS Sezzle implementado no projeto.
- A tela de calculadora usa proporção vertical, com expressão no topo e teclado de quatro colunas abaixo; todos os controles ficam visíveis sem rolagem em viewports desktop/mobile padrão.
- Componentes do DS e das telas Stitch estão autorizados; CSS inline nunca é usado.
- Há testes unitários de services, queries, mutation e composição.
- README aponta para docs/; AGENTS.md documenta setup, ambiente, Design System e proibição de CSS inline.
- O AGENTS.md registra que planos ficam em .codex/PRPs/plans.
- lint, typecheck, testes e build passam quando npm e a API estão disponíveis.

## Fora de escopo

- Backend Go, schema Postgres, migrations e Swagger.
- Telas e componentes fora do escopo das referências Calculadora/Histórico do Stitch.
- CSS inline de qualquer tipo.
- Calcular operações no frontend, autenticação e dados de usuários.
- Deploy, publicação e push de branch.

## Gate

Plano aprovado pelo usuário com as ponderações registradas. Implementar agora seguindo TDD, o DS/screens Stitch e as skills ECC relevantes. .env é versionado sem valores do profile; perfis locais nunca são commitados.
