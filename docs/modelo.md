# Modelo de Dados — Portal Acadêmico (Prova 2)

Domínio escolhido: **Portal Acadêmico**, com 3 entidades principais (`users`, `addresses`, `courses`), tabela pivô N×N (`user_courses`), tabela de mensagens do chat por curso (`messages`) e upload de imagem no campo `users.picture`.

## Diagrama Entidade-Relacionamento

```mermaid
erDiagram
    USERS {
        int id PK
        string name
        string email UK
        string password "Hash bcrypt (nunca exposto)"
        string picture "Nome do arquivo de imagem (nullable)"
        timestamp created_at
        timestamp updated_at
    }

    ADDRESSES {
        int id PK
        int user_id FK
        string name
        string district
        string city
        timestamp created_at
        timestamp updated_at
    }

    COURSES {
        int id PK
        string name
        string professor
        text description
        timestamp created_at
        timestamp updated_at
    }

    USER_COURSES {
        int user_id PK,FK
        int course_id PK,FK
        timestamp created_at
    }

    MESSAGES {
        int id PK
        int course_id FK "Sala do chat (curso)"
        int user_id FK "Autor vindo do JWT"
        text text
        timestamp created_at
    }

    USERS ||--o{ ADDRESSES : "1xN possui"
    USERS ||--o{ USER_COURSES : "matricula"
    COURSES ||--o{ USER_COURSES : "tem matriculados"
    COURSES ||--o{ MESSAGES : "1xN sala de chat"
    USERS ||--o{ MESSAGES : "1xN envia"
```

## Resumo de Conformidade com a Prova 2

| Requisito | Implementação no Modelo |
| :--- | :--- |
| **≥ 3 Entidades com Model, Migration e CRUD** | `User` (`users`), `Address` (`addresses`), `Course` (`courses`) |
| **≥ 1 Relação 1×N** | `users` 1×N `addresses` (`addresses.user_id → users.id`) |
| **≥ 1 Relação N×N com Tabela e Model Pivô** | `users` N×N `courses` via `user_courses` (`UserCourse`) |
| **Upload e Download de Imagem** | Campo `users.picture` (`POST /me/picture` e `GET /me/picture`) |
| **Sala de Chat (WebSocket + Worker)** | `courses` como sala; somente usuários com registro em `user_courses` entram; mensagens persistidas em `messages` pelo `SaveMessageJob` |
| **Índice Elasticsearch** | Índice `users` com `id`, `name` e `email` (sem `password`) |
| **Cache Redis (≥ 2 listagens)** | `GET /users` e `GET /courses` com TTL, `X-Cache: HIT|MISS` e invalidação em mutações |
