# AGENTS.md — Frontend Sezzle

## Escopo e organização

- Este repositório contém somente o frontend React/TypeScript/Vite.
- Apenas o PRP aprovado fica em `.codex/PRPs/plans/`. Guias, decisões e documentação ficam em `docs/`.
- Mantenha `README.md` como índice curto e atualize os documentos de `docs/` quando o contrato ou a estrutura mudar.
- O backend em Go é a única fonte de cálculo. Não implemente operações aritméticas no navegador.
- `/health/live` e `/health/ready` são endpoints operacionais para monitoramento externo. O frontend não deve chamá-los nem mostrar estado de API derivado deles.

## Arquitetura

- Encapsule HTTP, DTOs, erros e cancelamento em `src/services/`.
- Use TanStack Query para estado remoto, queries, mutations, cache, paginação e invalidação.
- Componha telas e fluxos em `src/features/`; mantenha as responsabilidades separadas.
- Reutilize os componentes aprovados do Design System Sezzle. Crie um componente de Design System novo somente depois de aprovação explícita do usuário.
- Siga o projeto Stitch `7221592357296259998` para os tokens e telas de Calculadora e Histórico.

## Estilos

- CSS inline é proibido. Não use atributo HTML `style`, prop React `style={{...}}` ou qualquer outra forma de CSS inline.
- Use CSS Modules ou arquivos CSS externos e consuma os tokens semânticos de `src/styles/tokens.css`.
- Não carregue Tailwind por CDN. Preserve estados de foco visíveis, responsividade e `prefers-reduced-motion`.
- Mantenha a calculadora em coluna, com expressão acima do teclado e proporção vertical. Deixe todos os controles visíveis em viewports desktop e mobile comuns, sem rolagem vertical para alcançar o teclado; ajuste o espaçamento para alturas menores sem esconder controles.

## Configuração

- Versione `.env` com o seletor `APP_PROFILE` e os nomes das variáveis sem valores específicos de profile.
- Não crie `.env.example`.
- Arquivos `.env.develop`, `.env.homol` e `.env.prod` contêm valores locais e ficam ignorados pelo Git.
- Não coloque segredos em variáveis Vite: toda variável `VITE_*` é enviada ao navegador.

## Testes e qualidade

- Cubra services, queries, configuração, componentes, acessibilidade e fluxos de tela com testes.
- Use nomes e roles acessíveis nos testes e nos controles interativos.
- Valide com `npm run lint`, `npm run typecheck`, `npm test -- --run`, `npm run test:coverage`, `npm run e2e` e `npm run build`.
- A verificação `npm run lint` também garante a ausência de CSS inline em TSX.
