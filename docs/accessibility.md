# Acessibilidade

## Suporte implementado

A interface inclui recursos que ajudam pessoas cegas ou com baixa visão e também facilitam o uso por teclado:

- Estrutura com cabeçalho, navegação identificada, conteúdo principal e rodapé; os títulos das telas usam hierarquia semântica.
- Navegação feita por links nativos. O React Router informa a tela atual com `aria-current="page"`, e o indicador visual do menu é ignorado pelo leitor de tela.
- Botões de ícone e operações têm nomes acessíveis; o switch de operações avançadas expõe seu estado. O visor tem nome acessível sem texto visual adicional. As notificações padrão e de sucesso usam `role="status"` com anúncio educado; erros usam `role="alert"` com anúncio imediato. Cada toast fecha manualmente por um botão nomeado “Fechar notificação” ou automaticamente após 5 segundos; a transição respeita `prefers-reduced-motion`.
- O campo de busca do histórico tem um rótulo associado, e cada registro informa a expressão e o resultado ao leitor de tela.
- Links, botões e campos podem ser percorridos com a ordem de foco do navegador. Os componentes exibem foco visual; a maioria dos botões tem 44 px de altura, e os controles compactos continuam acima do alvo mínimo de 24 × 24 px da WCAG 2.2 AA.
- A calculadora aceita teclado: números, vírgula ou ponto, `+`, `-`, `*`, `/`, `Enter` ou `=`, `Esc`, `Backspace` e `F` para alternar operações avançadas. Os atalhos globais não interceptam teclas enquanto o foco está em controles de formulário.
- As cores seguem o tema claro ou escuro indicado pelo sistema operacional. A interface reduz as transições e desativa a rolagem suave quando o sistema indica `prefers-reduced-motion`.

## Verificação automática

Os testes E2E executam axe-core nas telas da calculadora e do histórico, em temas claro e escuro, cobrindo regras WCAG 2.0, 2.1 e 2.2 nos níveis A e AA. Os testes também verificam a duração suave de 300 ms do indicador do menu e confirmam que a preferência por movimento reduzido a encurta.

Para executar a verificação:

```powershell
npm run e2e
```

## Limites conhecidos

Os testes automatizados verificam o DOM e regras comuns, mas não comprovam conformidade completa com WCAG e não substituem navegação manual com leitores de tela. Ainda não foi feita uma validação manual com NVDA, Narrator, JAWS ou VoiceOver, nem teste com pessoas usuárias de tecnologia assistiva. Contraste e estados interativos são cobertos apenas nas telas e cenários automatizados descritos acima.

Por isso, o estado atual deve ser descrito como suporte de acessibilidade implementado e verificado automaticamente nos cenários cobertos, sem alegar certificação ou conformidade integral.
