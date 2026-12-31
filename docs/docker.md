# Docker

O Dockerfile do frontend faz o build de produção do Vite e serve os arquivos estáticos com NGINX sem privilégios de root. O valor de `VITE_API_BASE_URL` é incorporado durante o build e fica público no JavaScript entregue ao navegador; use apenas uma URL pública sem segredos.

## Iniciar com API e frontend

O Compose que coordena os serviços fica no repositório da API. Mantenha `sezzle-calculator-api` e `sezzle-calculator-front` em diretórios irmãos e execute, na raiz da API:

```powershell
docker compose up --build -d
```

O Compose também inicia um Postgres local com volume persistente e a API aplica migrations no startup. O frontend abre em `http://localhost:5173` e consome a API em `http://localhost:7070`. Consulte a [documentação do Compose no repositório da API](https://github.com/CaioLeo01/sezzle-calculator-api/blob/develop/docs/docker-compose.md).

## Executar somente o frontend

Na raiz deste repositório:

```powershell
docker build --build-arg VITE_API_BASE_URL=http://localhost:7070 -t sezzle-calculator-front:local .
docker run --rm -p 127.0.0.1:5173:8080 sezzle-calculator-front:local
```

Para outro endereço de API, informe a URL no `--build-arg` e configure a API para permitir `http://localhost:5173` em `CORS_ALLOWED_ORIGINS`.
