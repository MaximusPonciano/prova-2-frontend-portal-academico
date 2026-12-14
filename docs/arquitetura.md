# Arquitetura — Portal Acadêmico (Prova 2)

Este documento descreve a topologia de containers, redes, volumes, entrypoints e fluxos de comunicação do **Portal Acadêmico**, espelhando **1:1** o arquivo [docker-compose.yml](../docker-compose.yml).

---

## 1. Diagrama de Containers, Redes e Volumes (`flowchart`)

```mermaid
flowchart LR
    User["Navegador / Cliente HTTP / Cliente MCP"]

    subgraph HostPorts["Portas Publicadas no Host"]
        P8080["localhost:8080"]
        P3002["localhost:3002"]
        P3003["localhost:3003/mcp"]
        P15672["localhost:15672 (painel web)"]
    end

    User --> P8080
    User --> P3002
    User --> P3003
    User --> P15672

    subgraph IsolatedBuild["Isolado (network_mode: none)"]
        Vite["nodevitecompiler-container<br/>(vite build --watch)"]
    end

    PublicVol[("public-volume")]
    Vite -- "escreve bundle" --> PublicVol

    subgraph EdgeNet["edge-network (Fronteira)"]
        Nginx["nginx-container<br/>(:80 · /api/ · /socket.io/ · estáticos)<br/>/metrics -> 404"]
        Hmr["nodevitehmr-container<br/>(profile: dev · :5172)"]
    end

    subgraph Bridges["Containers Ponte (edge-network + data-network)"]
        Web["nodeweb-container<br/>(_web.js · :3000)"]
        Ws["nodewebsocket-container<br/>(_websocket.js · :3001)"]
        Mcp["nodemcp-container<br/>(_mcp.js · :3003)"]
        Grafana["grafana-container<br/>(:3000 -> 3002)"]
    end

    subgraph DataNet["data-network (Dados & Workers — sem portas de dados no host)"]
        Pg[("postgres-container<br/>(postgres_host:5432)")]
        Redis[("redis-container<br/>(redis_host:6379)")]
        Elastic[("elasticsearch-container<br/>(elasticsearch_host:9200)")]
        Rabbit["rabbitmq-container<br/>(rabbitmq_host:5672 · painel :15672)"]
        Prom["prometheus-container<br/>(prometheus_host:9090)"]
        WElastic["nodeworkersyncelastic-container<br/>(_worker.js --queue sync-elastic)"]
        WMsg["nodeworkersavemessage-container<br/>(_worker.js --queue save-message)"]
        Cmd["nodecommand-container<br/>(_command.js · profile: cli)"]
    end

    PublicVol -- "montado :ro" --> Nginx
    P8080 --> Nginx
    P3002 --> Grafana
    P3003 --> Mcp
    P15672 --> Rabbit

    Nginx -- "/api/* (strip prefix)" --> Web
    Nginx -- "/socket.io/* (Upgrade WS)" --> Ws

    Web --> Pg
    Web --> Redis
    Web --> Elastic
    Web --> Rabbit

    Ws --> Pg
    Ws --> Rabbit

    Mcp --> Pg
    Mcp --> Redis
    Mcp --> Elastic

    WElastic --> Rabbit
    WElastic --> Elastic
    WMsg --> Rabbit
    WMsg --> Pg

    Cmd --> Pg
    Cmd --> Rabbit
    Cmd --> Elastic
    Cmd --> Redis

    Prom -- "scrape /metrics" --> Web
    Grafana -- "datasource Prometheus" --> Prom
```

---

## 2. Os 5 Entrypoints e suas Unidades de Execução

| Entrypoint | Container(s) | Pasta de Unidades | Unidades Implementadas |
| :--- | :--- | :--- | :--- |
| `src/_web.js` | `nodeweb-container` | `src/app/Http/Controllers/**` | Controllers organizados por domínio (`Auth/`, `Me/`, `Users/`, `Addresses/`, `Courses/`, `Enrollments/`, `Search/`, `Messages/`, `Metrics/`), `ParseCookiesMiddleware`, `MetricsMiddleware`, `AuthMiddleware` |
| `src/_command.js` | `nodecommand-container` (`profile: cli`) | `src/app/Commands/` | `MigrationCommand` (`migrate`), `SeedCommand` (`seed`), `ReindexCommand` (`reindex`) |
| `src/_worker.js` | `nodeworkersyncelastic-container`, `nodeworkersavemessage-container` | `src/app/Jobs/` | `SyncElasticJob` (fila `sync-elastic` — único escritor do Elasticsearch), `SaveMessageJob` (fila `save-message` — único persistidor de mensagens do chat) |
| `src/_websocket.js` | `nodewebsocket-container` | `src/app/Events/Chat/` | `ChatJoinEvent` (`chat:join`), `ChatMessageEvent` (`chat:message`), `ChatTypingEvent` (`chat:typing`) |
| `src/_mcp.js` | `nodemcp-container` | `src/app/Tools/` | `BuscarUsuariosTool` (`buscar_usuarios`), `ListarCursosTool` (`listar_cursos`), `UltimasMensagensDaSalaTool` (`ultimas_mensagens_da_sala`) |

---

## 3. Fluxo Completo de uma Mensagem do Chat (`sequenceDiagram`)

```mermaid
sequenceDiagram
    autonumber
    participant Browser as Navegador (chat.html)
    participant Nginx as nginx-container (/socket.io/)
    participant WS as nodewebsocket-container
    participant Rabbit as rabbitmq-container
    participant Worker as nodeworkersavemessage-container
    participant PG as postgres-container

    Browser->>Nginx: Handshake Socket.IO + cookie auth_token
    Nginx->>WS: Proxy Upgrade WebSocket
    WS->>WS: io.use valida JWT do cookie auth_token
    Browser->>WS: emit("chat:join", { roomId })
    WS->>PG: Verifica matrícula em user_courses
    WS-->>Browser: Entra em room:<roomId> + emit("presence:list")

    Browser->>WS: emit("chat:message", { roomId, text })
    par Broadcast em tempo real (fanout)
        WS->>Rabbit: Publish no exchange fanout "notifications"
        Rabbit->>WS: Entrega na fila dinâmica exclusiva da instância
        WS-->>Browser: io.to("room:" + roomId).emit("chat:message", payload)
    and Persistência assíncrona (worker)
        WS->>Rabbit: Enfileira SaveMessageJob na fila "save-message"
        Rabbit->>Worker: Consome SaveMessageJob
        Worker->>PG: INSERT INTO messages (course_id, user_id, text)
    end
```

---

## 4. Política de Isolamento de Rede e Portas

- **Portas fechadas ao host** (acesso recusado em `localhost`): Postgres (`5432`), Elasticsearch (`9200`), Redis (`6379`), RabbitMQ AMQP (`5672`) e Prometheus (`9090`).
- **Portas publicadas no host**: Nginx (`8080`), Grafana (`3002`), MCP (`3003`) e painel web do RabbitMQ (`15672` — somente interface de gerenciamento para inspeção de filas e exchanges).
- **Nginx isolado**: participa apenas da `edge-network`, monta `public-volume` em modo somente leitura (`:ro`), bloqueia `autoindex` e retorna `404` em `/metrics` e `/api/metrics`.
- **Compilador Vite isolado**: `nodevitecompiler-container` executa com `network_mode: "none"` e escreve exclusivamente no volume `public-volume`.
