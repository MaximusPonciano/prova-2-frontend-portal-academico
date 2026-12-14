# Prova 2 · Frontend · UNIFAAT 2026.2

## Grupo

| Integrante | Nome | RA | GitHub | O que fez |
| --- | --- | --- | --- | --- |
| 1 | Maximus Ponciano | 6325066 | https://github.com/MaximusPonciano | Arquitetura completa Docker/redes, backend REST/JWT/Postgres/Redis/Elasticsearch/RabbitMQ/WebSocket/MCP/Prometheus/Grafana e frontend React + TypeScript (9 views) |

## Tema

**Portal Acadêmico** — gerenciamento de alunos, endereços, cursos, matrículas e salas de chat em tempo real por turma. Entidades: `User` (`users`), `Address` (`addresses`, 1×N com `users`) e `Course` (`courses`). Relação N×N: `User ↔ Course` via tabela pivô `user_courses` (também usada como autorização de entrada nas salas do chat, com histórico em `messages`). Imagem: campo `picture` da entidade `User`.

## Como rodar (do zero)

### Linux / macOS / WSL

```sh
git clone https://github.com/MaximusPonciano/prova-2-frontend-portal-academico.git
cd prova-2-frontend-portal-academico
cp .env.example .env
docker compose up -d --build
docker compose run --rm nodecommand-container node _command.js migrate
docker compose run --rm nodecommand-container node _command.js seed
docker compose run --rm nodecommand-container node _command.js reindex
```

### Windows (PowerShell)

```powershell
git clone https://github.com/MaximusPonciano/prova-2-frontend-portal-academico.git
cd prova-2-frontend-portal-academico
Copy-Item .env.example .env
docker compose up -d --build
docker compose run --rm nodecommand-container node _command.js migrate
docker compose run --rm nodecommand-container node _command.js seed
docker compose run --rm nodecommand-container node _command.js reindex
```

> **Dica**: aguarde ~15 segundos após `docker compose up -d --build` para que o Postgres, RabbitMQ e Elasticsearch concluam a inicialização antes de executar `migrate`, `seed` e `reindex`.

Variáveis do `.env` que **precisam ser preenchidas**: **nenhuma** (o `.env.example` já fornece valores padrão prontos para execução local; ajuste senhas se desejar).

## Endereços

| O que | URL |
| --- | --- |
| Aplicação (Nginx) | http://localhost:8080 |
| Grafana | http://localhost:3002 (usuário `admin`, senha `admin`) |
| Painel do RabbitMQ | http://localhost:15672 (usuário `guest`, senha `guest`) — *apenas painel web publicado para inspeção de filas/exchanges; porta AMQP `5672` fechada ao host* |
| Servidor MCP | http://localhost:3003/mcp |

## Usuário de teste

E-mail: `teste@exemplo.com` · Senha: `123456`

## Como provar cada servidor

| Item | Comando ou clique | Resultado esperado |
| --- | --- | --- |
| **Redes (fronteira e dados)** | `docker network inspect prova-2-frontend-portal-academico_edge-network` e `docker network inspect prova-2-frontend-portal-academico_data-network` | `edge-network`: `nginx`, `nodeweb`, `nodewebsocket`, `nodemcp`, `grafana`. `data-network`: `postgres`, `redis`, `elasticsearch`, `rabbitmq`, `prometheus`, workers e pontes (`nodeweb`, `nodewebsocket`, `nodemcp`, `grafana`). `nodevitecompiler` não está em nenhuma rede (`network_mode: none`). |
| **Bancos/cache escondidos no host** | Linux/WSL: `nc -zv localhost 5432`, `nc -zv localhost 9200`, `nc -zv localhost 6379`, `nc -zv localhost 5672`, `nc -zv localhost 9090` · PowerShell: `Test-NetConnection localhost -Port 5432` (repetir para `9200`, `6379`, `5672`, `9090`) | Conexão recusada em todas as 5 portas (`TcpTestSucceeded : False`). |
| **Isolamento Nginx vs. Ponte `nodeweb`** | `docker compose exec -T nginx-container nc -zv postgres_host 5432` e `docker compose exec -T nodeweb-container nc -zv postgres_host 5432` | `nginx-container` **falha** (não enxerga a `data-network`); `nodeweb-container` **conecta** (`open` / `succeeded`). |
| **Volume de estáticos (`public-volume`)** | `docker compose down -v && docker compose up -d --build` (depois `migrate`, `seed`, `reindex`) | O `nodevitecompiler-container` recompila automaticamente todas as 9 views em `public-volume` e `http://localhost:8080/login.html` volta sozinho (HTTP 200). |
| **Filas e Workers** | `docker compose logs --tail=30 nodeworkersyncelastic-container` e `docker compose logs --tail=30 nodeworkersavemessage-container` | `SyncElasticJob` processando indexações na fila `sync-elastic` e `SaveMessageJob` persistindo mensagens do chat na fila `save-message`. |
| **WebSocket (Chat por Sala)** | Abrir `http://localhost:8080/chat.html` em duas abas autenticadas na mesma sala (curso matriculado) | Presença online atualizada, indicador `"está digitando…"` e mensagens em tempo real restritas à sala, persistidas no Postgres via `SaveMessageJob`. |
| **Elasticsearch (Busca Fuzzy)** | Abrir `http://localhost:8080/search.html` e digitar `Maxmus` (erro proposital) ou `curl -b cookies.txt "http://localhost:8080/api/search/users?q=Maxmus"` | Retorna o usuário `Maximus Ponciano` paginado e sem expor `password`. |
| **Cache Redis (`MISS` → `HIT`)** | Fazer login salvando o cookie e rodar `curl -i -b cookies.txt "http://localhost:8080/api/users?page=1&limit=10"` duas vezes (idem `/api/courses`) | 1ª chamada: `X-Cache: MISS`; 2ª chamada: `X-Cache: HIT`; após mutação (`POST`/`PUT`/`DELETE`), volta para `X-Cache: MISS`. |
| **MCP (`tools/list`, `tools/call` e IA)** | Ver comandos abaixo para `tools/list` e `tools/call` em `http://localhost:3003/mcp` | Lista as 3 tools (`buscar_usuarios`, `listar_cursos`, `ultimas_mensagens_da_sala`) e retorna dados reais do stack sem expor `password`. |
| **Observabilidade (Prometheus & Grafana)** | `curl -i http://localhost:8080/metrics` e `curl -i http://localhost:8080/api/metrics`; abrir `http://localhost:3002` (dashboard **Portal Acadêmico — Observabilidade**) | Nginx retorna `404` em `/metrics` e `/api/metrics`; Grafana exibe gráficos reais de RPS por rota, taxa de erros `4xx`/`5xx`, latência p95, taxa de acerto do cache Redis e jobs despachados. |

### Comandos rápidos de prova (MCP e Redis)

```sh
# 1. Login salvando cookie auth_token
curl -s -c cookies.txt -X POST http://localhost:8080/api/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@exemplo.com","password":"123456"}'

# 2. Redis cache-aside (execute duas vezes: MISS -> HIT)
curl -i -b cookies.txt "http://localhost:8080/api/users?page=1&limit=10"

# 3. MCP — listar tools disponíveis
curl -s -X POST http://localhost:3003/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'

# 4. MCP — chamar tool de busca no Elasticsearch
curl -s -X POST http://localhost:3003/mcp \
  -H "Content-Type: application/json" \
  -H "Accept: application/json, text/event-stream" \
  -d '{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"buscar_usuarios","arguments":{"q":"Maxmus"}}}'
```

**Exemplo de pergunta para um cliente de IA conectado ao servidor MCP (`http://localhost:3003/mcp`)**:
> *"Quais cursos estão disponíveis no Portal Acadêmico e quais foram as últimas mensagens enviadas na sala do curso 1?"*
> O cliente de IA aciona `listar_cursos` e `ultimas_mensagens_da_sala` (`courseId: 1`) e responde com os dados reais do Postgres.

## Diagramas

- Modelo de dados: [docs/modelo.md](docs/modelo.md)
- Arquitetura: [docs/arquitetura.md](docs/arquitetura.md)

## O que não ficou pronto

Nada — todos os 10 itens obrigatórios do briefing da Prova 2 foram implementados e validados.
