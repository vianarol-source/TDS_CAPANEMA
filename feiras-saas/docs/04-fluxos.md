# Fluxos principais

## 1. Compra de ingresso → credencial digital no app

```mermaid
sequenceDiagram
    actor Visitante
    participant Mobile as App Visitante
    participant HE as Hi.Events
    participant GW as API Gateway (nosso)
    participant DB as Postgres (custom)

    Visitante->>HE: Compra ingresso (checkout Hi.Events, web ou embutido)
    HE-->>Visitante: E-mail de confirmação + ticket QR
    HE-->>GW: Webhook order.completed {attendee, ticket, email}
    GW->>DB: upsert identity_link (por e-mail, hiEventsAttendeeId)
    Visitante->>Mobile: Login (Supabase Auth, mesmo e-mail da compra)
    Mobile->>GW: GET /me/credential
    GW->>DB: resolve identity_link -> hiEventsAttendeeId
    GW->>HE: GET /attendees/{id} (ticket/QR)
    GW-->>Mobile: credencial digital (QR unificado + dados do evento)
```

## 2. Scan de estande → lead qualificado → follow-up automático

```mermaid
sequenceDiagram
    actor Visitante
    participant Mobile as App Visitante
    participant GW as API Gateway
    participant Lead as Lead Service
    participant AI as AI Service
    participant Bus as Event Bus
    participant CRM as CRM Service
    participant Notif as Notification Service
    actor Expositor

    Visitante->>Mobile: Escaneia QR do estande
    Mobile->>GW: POST /leads {standId, visitorId}
    GW->>Lead: criar lead
    Lead->>AI: qualificar(perfil visitante, histórico)
    AI-->>Lead: qualificationScore
    Lead->>Bus: publish lead.captured
    Bus->>CRM: cria card no pipeline (estágio "Novo")
    Bus->>Notif: dispara automação (WhatsApp/e-mail de boas-vindas)
    Bus-->>Mobile: (via gamificação) pontos por visita ao estande
    Expositor->>CRM: acompanha funil, adiciona notas, avança estágio
    CRM->>Notif: follow-up agendado (regra do expositor)
```

## 3. Assistente de IA (pergunta em linguagem natural)

```mermaid
sequenceDiagram
    actor Visitante
    participant Mobile as App Visitante
    participant AI as AI Service
    participant Tools as Ferramentas determinísticas
    participant DB as Postgres/Meilisearch

    Visitante->>Mobile: "Onde fica o banheiro mais próximo?"
    Mobile->>AI: POST /assistant/message
    AI->>AI: decide function call: buscar_service_point(type=restroom, near=userLocation)
    AI->>Tools: executa
    Tools->>DB: query por proximidade geoespacial
    DB-->>Tools: lista ordenada por distância
    Tools-->>AI: resultado estruturado
    AI-->>Mobile: resposta em linguagem natural + pin no mapa
```

## 4. Dashboard do organizador em tempo real

```mermaid
sequenceDiagram
    participant Mobile as App Visitante
    participant GW as API Gateway
    participant Analytics as Analytics Service
    participant Bus as Event Bus
    participant Dash as Dashboard Organizador (WebSocket)

    Mobile->>GW: eventos de uso (check-in, scan, view) o tempo todo
    GW->>Analytics: grava analytics_event
    Analytics->>Bus: publish aggregate.updated (throttled, 1x/5s)
    Bus->>Dash: push via WebSocket (fluxo, heatmap, contadores)
```

## 5. Onboarding de um novo organizador (self-service SaaS)

```mermaid
sequenceDiagram
    actor Organizador
    participant Admin as Painel Admin
    participant GW as API Gateway
    participant HE as Hi.Events

    Organizador->>Admin: Cria conta (Supabase Auth) + dados da organização
    Admin->>GW: POST /organizations
    GW->>HE: cria Organizer Account (API Hi.Events)
    GW-->>Admin: organizationId + hiEventsOrganizerId salvos
    Organizador->>Admin: Cria a feira (nome, datas, identidade visual)
    Admin->>GW: POST /events
    GW->>HE: cria Event no Hi.Events
    GW-->>Admin: event pronto -> próximo passo: pavilhões/estandes/ingressos
```

## 6. Modo offline do app do visitante

```mermaid
sequenceDiagram
    participant Mobile as App Visitante (offline)
    participant Local as SQLite local
    participant GW as API Gateway

    Note over Mobile: Sem internet
    Mobile->>Local: favoritar estande / responder pesquisa
    Local->>Local: grava em SyncQueue (clientGeneratedId)
    Note over Mobile: Conexão volta
    Mobile->>GW: POST /sync {items: SyncQueue}
    GW->>GW: idempotência por clientGeneratedId
    GW-->>Mobile: ack + estado atualizado (merge)
    Mobile->>Local: limpa SyncQueue processada
```
