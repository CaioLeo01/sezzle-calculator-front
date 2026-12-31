# Gate de testes do Railway — frontend

O workflow [`frontend-tests.yml`](../.github/workflows/frontend-tests.yml) roda em pull requests e pushes para a branch `homolog`.

Antes do Railway publicar o frontend, o workflow instala as dependências travadas com `npm ci` e executa lint/CSS, typecheck, testes unitários e build. Qualquer etapa diferente de zero falha o workflow. Não há segredo de deploy no GitHub Actions.

## Ativar o bloqueio de deploy

No serviço do frontend no Railway, abra **Settings → Deploy → Wait for CI** e habilite a opção. Sem esse ajuste no Railway, o workflow informa a falha no GitHub, mas o autodeploy pode continuar. Com **Wait for CI**, o Railway aguarda as check suites do commit: workflow falho cancela o deploy; workflow concluído com sucesso permite o deploy. A opção exige que a integração GitHub do Railway tenha as permissões atualizadas.

Não adicione grupos de concorrência que cancelem execuções deste workflow: o Railway usa a conclusão do workflow no commit para decidir o deploy.
