# Auditoria de segurança — frontend

Data: 31/12/2026
Branch: `security/audit-hardening`

## Escopo e método

O ECC `security-review` foi aplicado ao fluxo React, serviços HTTP, configuração Vite, renderização de conteúdo, arquivos de ambiente e dependências. Foram executados `npm audit --audit-level=low`, lint, typecheck, testes unitários/UI, build e uma busca local por padrões de credenciais de alta confiança.

A inspeção não encontrou `dangerouslySetInnerHTML`, `innerHTML`, `eval` nem chaves Vite destinadas a segredos. O endereço `VITE_API_BASE_URL` é configuração pública, enviada ao navegador pelo Vite, e não deve conter credenciais. O `.env` versionado mantém as chaves sem valores por profile; `.env.develop`, `.env.homol` e `.env.prod` são ignorados pelo Git. O conteúdo dos arquivos de profile não foi exibido nem analisado. A busca de segredos encontrou zero correspondências de alta confiança no worktree; o histórico Git não foi varrido.

## Achado registrado e corrigido

[Issue #14 — dependências com alertas npm](https://github.com/CaioLeo01/sezzle-calculator-front/issues/14) registrou 12 alertas no lockfile inicial: 4 críticos, 2 altos e 6 moderados, incluindo caminhos por Vitest/tinypool, Vite/esbuild e jsdom/parse5.

Vitest e `@vitest/coverage-v8` foram atualizados para `4.1.12`, e jsdom para `31.3.0`. O lockfile foi regenerado; as versões transitivas corrigidas foram resolvidas pelo npm.

## Verificações

- `npm audit --audit-level=low`: **0 vulnerabilidades** após a correção.
- `npm run lint`: passou, incluindo a verificação de CSS inline.
- `npm run typecheck`: passou.
- `npm test -- --run`: passaram 8 arquivos e 44 testes.
- `npm run test:coverage`: passou; cobertura de linhas de 81,84%.
- `npm run e2e`: passaram 7 testes Playwright, incluindo acessibilidade automatizada, cálculo/histórico e viewports responsivos.
- `npm run build`: passou com Vite 6.4.6.

Os arquivos locais de ambiente não foram alterados. A Issue #14 foi fechada após essas verificações.
