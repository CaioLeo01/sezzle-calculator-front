# Referências Stitch

Projeto: [Calculadora Moderna Minimalista](https://stitch.google.com/projects/7221592357296259998?node-id=node_14559060660576731971)

| Referência | Node | Aplicação |
| --- | --- | --- |
| Sezzle — Design System | `node_14559060660576731971` | tokens, Button, Card, Toggle e Typography |
| Calculadora — Sezzle | `node_10264017277929576446` | visor, operações, teclado, área de recentes e atalhos |
| Histórico — Sezzle | `node_12417763300308694454` | busca por ID, lista, detalhe de cálculo e navegação |

O HTML exportado pelo Stitch usa Tailwind e inclui algumas operações científicas fora do escopo do backend. O app converte o visual e os componentes em CSS externo/CSS Modules e mantém apenas add, subtract, multiply, divide, power, sqrt e percentage, que são os valores aceitos pela API.

O projeto foi consultado pelo MCP Stitch para a implementação. Nenhum estilo exportado é carregado como HTML bruto, CSS inline ou Tailwind CDN.
