# Arquitetura frontend

## Camadas

- `src/services/`: serializa requests, valida resposta HTTP, expõe erros seguros e encaminha `AbortSignal`.
- `src/queries/`: define query keys, queries e mutation TanStack Query; uma mutation bem-sucedida invalida todas as páginas do histórico.
- `src/features/`: compõe as telas Calculadora e Histórico, mantendo estado transitório de formulário perto da tela.
- `src/components/app-shell/`: mantém a moldura comum das rotas. `AppShell` monta um único `AppHeader` acima da tela ativa, sem duplicar o cabeçalho na Calculadora e no Histórico.
- `src/components/`: peças reutilizáveis do DS Sezzle, com variantes de botão, card, toggle e tipografia.
- `src/styles/`: tokens semânticos e regras globais. Os módulos de cada componente e feature guardam seus estilos; o gutter estável da barra vertical preserva o alinhamento do cabeçalho entre rotas com alturas diferentes.

## Fluxo de cálculo

1. A tela mantém os caracteres que a pessoa está digitando e a operação escolhida.
2. Ao acionar `Calcular`, converte os operandos para números e envia `POST /api/v1/calculations`.
3. A API valida e executa a operação. O frontend apresenta o resultado retornado sem calcular novamente.
4. A mutation invalida a cache do histórico; a lista de recentes recebe os dados atualizados.

Raiz quadrada envia um único operando. Percentual envia `[valor, percentual]`, conforme o contrato da API.

## Fluxo de histórico

`GET /api/v1/calculations` retorna itens e metadados de paginação. A tela usa `limit=10`, mostra resultados recentes e permite abrir `GET /api/v1/calculations/{id}` por meio da rota `/history/:id`.

## Profiles

`vite.config.ts` lê o `.env` versionado para obter `APP_PROFILE`, carrega `.env.<profile>` e aplica variáveis de processo por último. A resolução aceita apenas `develop`, `homol` e `prod`. A URL de API é validada como URL absoluta antes de ser injetada no bundle.
