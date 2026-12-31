# Design System Sezzle

## Fonte

O sistema visual foi consultado pela conexão MCP Stitch no projeto privado [Calculadora Moderna Minimalista](https://stitch.google.com/projects/7221592357296259998?node-id=node_14559060660576731971). O projeto contém Button, Card, Toggle e Typography. A implementação React correspondente fica em `src/components/`.

## Tokens

| Token | Light | Dark | Uso |
| --- | --- | --- | --- |
| Primary | `#983224` | `#FFB4A7` | ação de cálculo e estado ativo |
| Secondary | `#376477` | `#A0CDE3` | operadores e navegação secundária |
| Background | `#FFF8F6` | `#1B110F` | página |
| Surface low | `#FFF0EE` | `#241917` | cartão da calculadora |
| Surface lowest | `#FFFFFF` | `#150C0A` | teclas e áreas de leitura |
| On surface | `#241917` | `#F3DEDA` | texto principal |
| Tertiary | `#005F5E` | `#7AD5D4` | confirmação |

Manrope cuida de títulos, Instrument Sans de conteúdo e Red Hat Mono do visor. Os números usam recursos de algarismos tabulares. O espaçamento inclui 4, 6, 8, 16, 24 e 32 px. Os raios usam 6, 10, 14, 20, 24 px e cápsula.

## Componentes

- `Button`: primary, secondary, quiet, key e danger, com foco visível e estado desabilitado nativo.
- `Card`: elevated, action e interactive.
- `Toggle`: switch semântico com `aria-checked`.
- `Typography`: display, headline, title, body, label e mono.
- `Toast`: notificação abaixo do header e alinhada ao canto superior direito, inspirada no componente de notificações do Stitch, com estados `default`, `success` e `error`, ícone, título, descrição e botão acessível para fechar. Entra deslizando da direita para a esquerda, permanece por 5 segundos e sai com uma animação curta. O estado padrão informa que a API está processando o cálculo; sucesso confirma o resultado salvo no histórico; erro apresenta mensagens seguras para validações e falhas da API. A animação respeita `prefers-reduced-motion`.
- Navegação: segmented control com indicador deslizante de 300 ms entre Calculadora e Histórico; a transição respeita `prefers-reduced-motion`.
- Calculadora: visor e expressão no topo, teclado vertical de quatro colunas logo abaixo e painel dimensionado em proporção mais alta que larga.

As telas importam os mesmos componentes e as mesmas variáveis CSS. CSS inline é proibido; o lint executa uma verificação dedicada de atributos/props `style` nos arquivos TSX.

## Estados visuais

As transições seguem o Stitch: acionamento curto (~90 ms), alternância de painel (~220 ms), indicador de navegação suave (300 ms) e respeito a `prefers-reduced-motion`. A implementação troca o modo padrão por operações avançadas compatíveis com a API, sem mostrar trigonometria ou funções que a API não oferece.
