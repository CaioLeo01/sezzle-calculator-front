# Prompts relevantes — Frontend Sezzle Calculator

Este documento reúne os prompts que definiram o frontend e sua integração. O texto foi consolidado a partir do histórico: repetições, mensagens de status e depuração pontual foram removidas; quando houve revisão de requisito, foi mantida a decisão mais recente.

## 1. Stack, arquitetura e regras de UI

> Crie o frontend em React, TypeScript e Vite para consumir a API Go da calculadora. Organize o acesso a dados com TanStack Query e separe services, composição e componentes de UI. Mantenha responsabilidades claras e código legível.

> Ao iniciar o frontend, utilize minha conexão MCP do Stitch e acesse o Design System e as telas que prototipei neste projeto: [Stitch — Sezzle Calculator](https://stitch.google.com/projects/7221592357296259998?node-id=node_14559060660576731971). Desenvolva os componentes e o Design System no projeto de acordo com essa referência.

> Reutilize os componentes do DS e os componentes já existentes; só crie um componente novo quando eu aprovar. Não use CSS inline. Registre essas regras no `AGENTS.md` do frontend.

> Mantenha as instruções do frontend no `AGENTS.md` próprio do repositório. Guarde planos em `.codex/PRPs/plans` e os outros documentos em `docs/`.

## 2. Calculadora e layout responsivo

> Desenvolva a interface usando o DS do Stitch. A calculadora deve ter identidade visual Sezzle, oferecer as operações aritméticas definidas para o projeto e funcionar em desktop e mobile. Organize-a verticalmente, com a expressão ou valor atual na parte superior e o teclado abaixo, como em uma calculadora convencional. Ajuste o layout para que a calculadora inteira fique acessível sem rolagem desnecessária; mantenha proporções mais altas do que largas quando o espaço permitir.

> Mantenha o logo Sezzle em uma extremidade do header e a navegação entre Calculadora e Histórico na outra. Reutilize o mesmo header nas duas telas para que o logo não mude de posição ao navegar. Garanta que o botão Histórico não seja cortado em telas estreitas, usando espaçamento interno adequado.

> A navegação Calculadora/Histórico deve usar um segmented control animado. Faça o indicador deslizar suavemente entre as opções.

## 3. Respostas da API e histórico

> Remova o botão extra que ficava acima da calculadora e o rótulo “Expressão atual”. Apresente as respostas da API com componentes de toast baseados nos cenários prototipados no Stitch: Default, Success e Error.

> Posicione os toasts no canto superior direito, abaixo do header. Faça cada toast entrar deslizando da direita para a esquerda, permanecer visível por 5 segundos e desaparecer em seguida. Use-os para comunicar resultados e erros da API sem bloquear o fluxo da calculadora.

> Mostre o histórico consumindo a API pelo service do frontend. Não faça requests do frontend para `/health/live` ou `/health/ready`; esses endpoints são destinados ao monitoramento da aplicação.

## 4. Acessibilidade, testes e integração

> Verifique se o frontend tem acessibilidade para pessoas com deficiência visual e documente em `docs/` os recursos existentes e suas limitações.

> Escreva testes unitários para todos os comportamentos necessários do frontend. Use o plugin ECC para validar cada funcionalidade, registre bugs como Issues no repositório do frontend, corrija-os e encerre as Issues após validar. Documente os resultados em Markdown.

> No GitHub Actions, execute os testes com cobertura e publique o relatório como artefato em cada pipeline aplicável. Se os testes falharem, o deploy no Railway não deve prosseguir. Não configure a branch `homol`; use a branch existente `homolog`.

> Para alterações versionadas, crie uma branch de trabalho a partir da branch adequada e faça commits usando a skill de commits convencionais. Mantenha Issues no repositório correspondente e não altere o GitHub Project ao atualizar Issues.
