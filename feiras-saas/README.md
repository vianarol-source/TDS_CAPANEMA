# Feiras SaaS — Plataforma de Gestão de Feiras e Eventos

Plataforma SaaS multi-tenant para organizadores de feiras/eventos, com
quatro produtos (Painel Administrativo, Dashboard do Organizador, Portal
do Expositor, App do Visitante) compartilhando uma API própria.

**Decisão de arquitetura central**: o core de evento/ingresso/checkout/
check-in é entregue pelo [Hi.Events](https://github.com/HiEventsDev/Hi.Events)
(self-hosted, open-source), reaproveitado via API/Webhooks. Este
repositório concentra o esforço no que diferencia uma plataforma de FEIRA
de uma plataforma genérica de venda de ingressos: pavilhões, estandes,
expositores, geração e CRM de leads, matchmaking por IA, analytics,
gamificação e marketplace B2B pós-evento. Leia
**[`docs/01-arquitetura.md`](./docs/01-arquitetura.md)** antes de mexer em
qualquer coisa — o resto da decisão de produto está em `docs/02` a `09`.

## Documentação (leia nesta ordem)

1. [`docs/01-arquitetura.md`](./docs/01-arquitetura.md) — decisão híbrida Hi.Events + custom, stack, multi-tenancy
2. [`docs/02-modulos.md`](./docs/02-modulos.md) — todo requisito do enunciado mapeado para um módulo
3. [`docs/03-banco-de-dados.md`](./docs/03-banco-de-dados.md) — modelo de dados (schema real em `apps/api/prisma/schema.prisma`)
4. [`docs/04-fluxos.md`](./docs/04-fluxos.md) — sequence diagrams dos fluxos principais
5. [`docs/05-api.md`](./docs/05-api.md) — contrato de API
6. [`docs/06-wireframes.md`](./docs/06-wireframes.md) — wireframes textuais
7. [`docs/07-casos-de-uso.md`](./docs/07-casos-de-uso.md)
8. [`docs/08-backlog.md`](./docs/08-backlog.md) — épicos priorizados
9. [`docs/09-roadmap.md`](./docs/09-roadmap.md) — fases com critério de saída

## Estrutura

```
feiras-saas/
  docs/                    # planejamento (acima)
  apps/
    api/                   # NestJS + Prisma — módulos custom + integração Hi.Events
    admin-panel/           # Next.js — cadastro do Módulo Feira
    organizer-dashboard/   # Next.js — indicadores do organizador
    exhibitor-portal/      # Next.js — dashboard, leads, CRM do expositor
    visitor-app/           # Expo/React Native — app do visitante
  docker-compose.yml       # Postgres (pgvector), Redis, Meilisearch
```

## Rodando localmente

### 1. Infraestrutura

```bash
npm run infra:up   # Postgres, Redis, Meilisearch
```

O Hi.Events roda como um deploy **separado** (não está neste
docker-compose): clone
[HiEventsDev/hi.events](https://github.com/HiEventsDev/hi.events), rode
`docker/all-in-one` e ele sobe em `http://localhost:8123`. Sem ele no ar,
a API própria funciona em modo dev com um client simulado (ver
`HiEventsClientService`) — suficiente para desenvolver o Módulo Feira sem
depender da integração real.

### 2. API

```bash
cd apps/api
cp .env.example .env        # ajuste DATABASE_URL se necessário
npm install
npm run prisma:migrate
npm run prisma:seed         # cria organização/feira/pavilhões/estandes/expositores demo
npm run start:dev           # http://localhost:3001 — Swagger em /docs
```

### 3. Frontends web

Cada app precisa de `NEXT_PUBLIC_DEMO_EVENT_ID` (e, para o portal do
expositor, `NEXT_PUBLIC_DEMO_EXHIBITOR_ID`) — pegue os ids no log do
`prisma:seed` ou consultando o banco depois de rodar o seed.

```bash
cd apps/admin-panel && cp .env.local.example .env.local && npm install && npm run dev          # :3000
cd apps/organizer-dashboard && cp .env.local.example .env.local && npm install && npm run dev  # :3002
cd apps/exhibitor-portal && cp .env.local.example .env.local && npm install && npm run dev      # :3003
```

### 4. App do Visitante (Expo)

```bash
cd apps/visitor-app
npm install
# edite app.json > expo.extra (apiUrl, supabaseUrl, supabaseAnonKey, demoEventSlug)
npm run start
```

## Autenticação

Todos os produtos próprios usam **Supabase Auth** (JWT). Crie um projeto
Supabase, configure as env vars (`SUPABASE_URL`, `SUPABASE_JWKS_URL` na
API; `NEXT_PUBLIC_SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_ANON_KEY` nos
frontends). Visitantes são auto-provisionados no primeiro login; os
demais papéis (organizer/exhibitor/admin) são criados via convite — ver
`docs/01-arquitetura.md` §3.

## Estado desta entrega

Implementado e validado (build + typecheck passando em todos os apps):
autenticação (guard + RBAC), onboarding de organização, criação de
feira (+ espelho no Hi.Events), CRUD de pavilhões/estandes/expositores/
produtos, captura de leads por QR + pipeline CRM básico, programação
(sessions), webhook receiver do Hi.Events, e as quatro interfaces
navegáveis conectadas a essa API real.

Não implementado ainda (ver `docs/08-backlog.md` para o backlog completo
e `docs/09-roadmap.md` para as fases): IA (busca semântica, assistente,
matchmaking), gamificação, analytics em tempo real/heatmap, notificações
multi-canal, networking, marketplace B2B, modo offline, i18n e
multi-tenancy com Row Level Security. Os pontos de extensão para cada um
desses módulos já existem no schema (`apps/api/prisma/schema.prisma`) e
na arquitetura modular do NestJS.
