# Arquitetura — Plataforma SaaS de Feiras e Eventos

## 1. Decisão estratégica: não reinventar a base de ticketing/admin

Construir do zero autenticação, cadastro de eventos, emissão de ingressos,
checkout, check-in e um painel administrativo genérico é ~60-70% do esforço
de qualquer plataforma de eventos e **não é o diferencial competitivo** deste
produto. A decisão de arquitetura central é:

> **Reaproveitar o [Hi.Events](https://github.com/HiEventsDev/Hi.Events)
> (self-hosted, open-source, Apache-2.0) como camada "core" de eventos,
> ingressos, checkout e check-in, e construir por cima os módulos que fazem
> uma plataforma de FEIRA (com estandes, expositores, leads, CRM,
> matchmaking por IA, analytics de negócio) diferente de uma plataforma
> genérica de venda de ingressos.**

Isso muda o critério de sucesso do projeto: em vez de "reconstruir o que já
existe", o time foca 100% do esforço próprio no que gera diferenciação e
receita recorrente (SaaS fee sobre resultado comercial gerado, não só sobre
ingresso vendido).

### 1.1 O que vem do Hi.Events (core, reaproveitado)

| Capacidade | Hi.Events cobre? |
|---|---|
| Conta do Organizador, múltiplos eventos | Sim |
| Cadastro de evento, identidade visual, datas | Sim |
| Ingressos (tipos, lotes, preços, cupons, taxas) | Sim |
| Checkout, Stripe Connect, faturas em PDF | Sim |
| Página pública do evento | Sim |
| Check-in via QR Code (app de check-in) | Sim |
| Exportação de participantes, relatórios de vendas | Sim |
| Multi-idioma (i18n via LinguiJS, 13+ locales) | Sim |
| Webhooks de eventos (order.completed, attendee.checked_in, ...) | Sim |
| API REST documentada | Sim |

Stack do Hi.Events (upstream): backend PHP 8.2+/Laravel 12 + PostgreSQL
(Eloquent + repository pattern) + Redis; frontend React 18 + Vite + Mantine
v7. É hospedado como um serviço próprio (Docker), **não é reescrito** — é
consumido via API REST e Webhooks, e pode receber um fork com customizações
pontuais (branding, campos extras) mantendo compatibilidade de upstream via
rebase periódico.

### 1.2 O que é construído por nós (diferencial do produto)

Este é o escopo real de engenharia deste repositório (`feiras-saas/`):

1. **Módulo Feira** — o que o Hi.Events não modela: pavilhões, mapa do
   evento, estandes, expositores (empresa, não pessoa física), produtos e
   catálogo, palestras/workshops/auditórios/trilhas, patrocinadores por
   cota, parceiros, e a "infraestrutura de apoio" (restaurantes,
   estacionamento, hotéis, transporte, sanitários, primeiros socorros,
   segurança, FAQs, documentos).
2. **Geração e gestão de Leads** — QR Code por estande (diferente do QR de
   check-in do Hi.Events, que autentica o visitante; este identifica
   "visitante X esteve/demonstrou interesse no estande Y") com
   qualificação automática.
3. **CRM integrado ao expositor** — pipeline de vendas, notas, follow-up,
   automações de WhatsApp/E-mail, disparadas pelo scan do lead.
4. **IA de Matchmaking e Assistente Virtual** — busca semântica, chatbot,
   recomendação personalizada de estandes/palestras/produtos, matchmaking
   visitante ↔ expositor.
5. **Analytics e Heatmap do organizador** — fluxo por horário/pavilhão/
   estande, tempo de permanência, ranking, funil de leads até negócio
   fechado, ROI do evento.
6. **Gamificação** — pontos, conquistas, ranking, troca por brindes.
7. **Marketplace B2B pós-evento** — o diferencial de longo prazo: o
   relacionamento entre visitante e expositor continua depois que a feira
   acaba, com funil de vendas e atribuição de receita ao evento de origem.
8. **App do Visitante (mobile)** — construído com Expo/React Native,
   usando como *referência de UX* apps de conferência open-source (ex.
   [Thinkmill/react-conf-app](https://github.com/Thinkmill/react-conf-app))
   para o padrão de agenda/palestras/speakers, mas como app **próprio**
   (o ecossistema de "conference apps" open-source está desatualizado e
   não é mantido — serve de inspiração de navegação, não de fork).
9. **Portal do Expositor** e **Dashboard do Organizador** dedicados —
   telas que o Hi.Events não tem porque ele não modela "expositor" nem
   "geração de negócio".
10. **Painel Administrativo** próprio para as entidades do Módulo Feira
    (pavilhões, estandes, palestras etc.), operando lado a lado com o
    admin nativo do Hi.Events (que continua sendo o dono de evento/
    ingresso/checkout).

## 2. Visão macro da arquitetura

```mermaid
flowchart LR
    subgraph Core["Core reaproveitado — Hi.Events (Laravel/PHP)"]
        HE_API["Hi.Events REST API"]
        HE_DB[(Hi.Events PostgreSQL)]
        HE_WEBHOOK["Webhooks"]
    end

    subgraph Custom["Plataforma de Feiras (este repo) — Node/TS"]
        GATEWAY["API Gateway / BFF\nNestJS"]
        SVC_FAIR["Fair Service\n(pavilhões, estandes, expositores,\nprodutos, agenda, patrocinadores)"]
        SVC_LEAD["Lead & CRM Service"]
        SVC_AI["AI Service\n(matchmaking, busca semântica, chat)"]
        SVC_ANALYTICS["Analytics Service\n(fluxo, heatmap, KPIs)"]
        SVC_GAMIF["Gamification Service"]
        SVC_MKT["Marketplace B2B Service"]
        SVC_NOTIF["Notification Service\n(Push/WhatsApp/Email/SMS)"]
        BUS[["Event Bus (Redis Streams / BullMQ)"]]
        PG[(PostgreSQL — schema próprio)]
        MEILI[(Meilisearch)]
        VECTOR[(pgvector — embeddings)]
    end

    subgraph Apps["Frontends"]
        ADMIN["Painel Administrativo\nNext.js"]
        ORG["Dashboard do Organizador\nNext.js"]
        EXPO_PORTAL["Portal do Expositor\nNext.js"]
        MOBILE["App do Visitante\nExpo/React Native"]
    end

    HE_WEBHOOK -->|order.completed\nattendee.checked_in| GATEWAY
    GATEWAY <--> HE_API
    GATEWAY --> SVC_FAIR & SVC_LEAD & SVC_AI & SVC_ANALYTICS & SVC_GAMIF & SVC_MKT & SVC_NOTIF
    SVC_FAIR & SVC_LEAD & SVC_ANALYTICS & SVC_GAMIF & SVC_MKT --> PG
    SVC_AI --> VECTOR
    SVC_FAIR --> MEILI
    SVC_LEAD -.->|evento: lead.criado| BUS --> SVC_NOTIF
    SVC_LEAD -.-> BUS --> SVC_GAMIF
    ADMIN & ORG & EXPO_PORTAL & MOBILE --> GATEWAY
```

## 3. Identidade e autenticação

- **Supabase Auth** é o provedor de identidade de todos os produtos
  próprios (Admin, Organizador, Expositor, Visitante). Emite JWT (RS256),
  válido em toda a API custom via `AuthGuard` do NestJS.
- O Hi.Events mantém seu próprio login para o fluxo de compra de ingresso
  (o comprador não precisa necessariamente ter conta na nossa plataforma).
- **Ponte de identidade**: tabela `identity_link` no schema custom associa
  `supabase_user_id` ↔ `hi_events_attendee_id` / `hi_events_organizer_id`
  por e-mail verificado, resolvida no primeiro login pós-compra ("Meu
  Ingresso" no app do visitante busca o attendee do Hi.Events pelo e-mail
  autenticado). RBAC próprio (papéis: `admin`, `organizer`, `exhibitor`,
  `exhibitor_staff`, `visitor`, `speaker`, `sponsor`) fica no schema
  custom e é o que os middlewares dos serviços próprios verificam.

## 4. Por que microsserviços modulares (e não um monólito)

Módulos como IA (matchmaking), Analytics (heatmap em tempo real) e
Notificações (filas de WhatsApp/Email) têm perfis de carga e de deploy
muito diferentes do CRUD de cadastro (pavilhões, estandes). Cada "Service"
do diagrama acima é um módulo NestJS independente (pode rodar como
processo único para PMEs/MVP — *modular monolith* — ou ser extraído para
serviço próprio quando o volume justificar). A regra de ouro: **módulos se
comunicam por contratos de API/eventos, nunca por acesso direto ao banco
de outro módulo** — isso é o que permite extrair um serviço no futuro sem
reescrever nada.

## 5. Stack final (produtos próprios)

| Camada | Tecnologia |
|---|---|
| Admin / Organizador / Expositor | Next.js 14 (App Router) + TypeScript + TailwindCSS + shadcn/ui |
| App do Visitante | Expo (React Native) + TypeScript + Expo Router |
| API | NestJS + TypeScript, arquitetura modular DDD |
| ORM | Prisma |
| Banco | PostgreSQL 16 (+ extensão `pgvector`) |
| Cache / Filas | Redis + BullMQ |
| Autenticação | Supabase Auth (JWT) |
| Storage | Supabase Storage (imagens, PDFs, vídeos, catálogos) |
| Busca | Meilisearch |
| IA | OpenAI API (embeddings `text-embedding-3-small`, chat `gpt-4.1`) |
| Notificações push | Firebase Cloud Messaging |
| Notificações WhatsApp | WhatsApp Business Cloud API |
| Mapas | Mapbox (mapa do evento + GPS interno via posicionamento por estande/beacon) |
| Observabilidade | OpenTelemetry + logs estruturados (Pino) |
| CI/CD | GitHub Actions + Docker |
| Infra local | Docker Compose (Postgres, Redis, Meilisearch, Hi.Events) |

## 6. Multi-tenancy

Um único deploy da plataforma atende **múltiplos organizadores e múltiplas
feiras**, sem alteração de código:

- Tabela raiz `organization` (tenant) → `event` (1 feira/edição) → todas as
  entidades do Módulo Feira são filhas de `event_id`.
- Isolamento lógico (row-level, via `event_id`/`organization_id` em toda
  query — enforced por `PrismaService` com middleware de tenant, e por
  Row Level Security no Postgres como segunda camada de defesa).
- Identidade visual (logo, cores, domínio custom) por `organization` e por
  `event`, resolvida em runtime (sem rebuild).
- Do lado do Hi.Events: cada `organization` nossa mapeia para uma
  "Organizer Account" no Hi.Events (via API, criada automaticamente no
  onboarding).

## 7. Arquitetura interna de cada serviço NestJS (DDD + SOLID)

```
apps/api/src/modules/<modulo>/
  domain/            # Entidades, Value Objects, regras de negócio puras
  application/        # Use cases / handlers (CQRS quando o módulo pedir)
    commands/
    queries/
  infra/
    repositories/     # Implementação Prisma dos contratos de repositório
    external/          # Clients (Hi.Events API, OpenAI, Meilisearch, FCM)
  interface/
    http/              # Controllers REST + DTOs + validação (class-validator)
    events/             # Listeners de fila/eventos
  <modulo>.module.ts
```

- **Repository Pattern**: `domain` nunca importa Prisma diretamente — só
  interfaces (`IStandRepository`), implementadas em `infra/repositories`.
- **CQRS** aplicado onde leitura e escrita têm formatos/carga muito
  diferentes (Analytics, Leads) usando `@nestjs/cqrs`; módulos de cadastro
  simples (pavilhão, estande) usam service/repository direto — CQRS não é
  aplicado por dogma, só onde reduz complexidade real.
- Testes: unitários em `domain`/`application` (Jest, sem infra), e2e por
  módulo contra banco de teste via Docker.

## 8. Observação sobre "produção" nesta primeira entrega

Este repositório entrega, nesta fase: (a) toda a documentação de
arquitetura/banco/fluxos/API/backlog/roadmap definida antes do código,
conforme solicitado; (b) um **scaffold real e executável** do backend
(NestJS + Prisma, schema completo, módulos de Pavilhões/Estandes/
Expositores/Leads funcionando de ponta a ponta com testes) e dos quatro
frontends (Next.js × 3 + Expo), prontos para receber os módulos restantes
(IA, Gamificação, Marketplace, Analytics em tempo real) descritos no
roadmap. Não inclui, ainda, a integração real com credenciais de produção
(Stripe, OpenAI, Mapbox, FCM, WhatsApp) — os pontos de integração estão
prontos e isolados atrás de interfaces, exigindo apenas configuração de
`.env`.
