# Banco de Dados — Modelo custom (schema `feiras`)

O banco do Hi.Events (schema separado, propriedade do serviço Hi.Events) não
é acessado diretamente por nós — apenas via API/Webhooks (ver
`01-arquitetura.md` §1.1 e §3). O que segue é o schema **próprio**,
implementado em `apps/api/prisma/schema.prisma` (fonte de verdade — este
documento é a leitura humana dele, gerada a partir do mesmo modelo).

## Convenções

- Todas as tabelas têm `id` (uuid), `createdAt`, `updatedAt`; entidades do
  Módulo Feira têm `deletedAt` (soft delete) para permitir "lixeira" e
  auditoria.
- Tudo que pertence a uma feira específica carrega `eventId` (FK), e tudo
  que pertence a um tenant carrega `organizationId` — reforçado por Row
  Level Security no Postgres.
- `hiEventsEventId` / `hiEventsAttendeeId` / `hiEventsOrderId` são as
  chaves estrangeiras "fracas" (não há FK real cross-database) que ligam
  nosso registro ao recurso equivalente no Hi.Events.

## Diagrama ER (visão macro)

```mermaid
erDiagram
    ORGANIZATION ||--o{ EVENT : possui
    ORGANIZATION ||--o{ USER_PROFILE : emprega
    EVENT ||--o{ PAVILION : contem
    EVENT ||--o{ EXHIBITOR : recebe
    EVENT ||--o{ SESSION : programa
    EVENT ||--o{ SPONSOR : patrocinado_por
    EVENT ||--o{ SERVICE_POINT : oferece
    EVENT ||--o{ MAP_LAYER : possui
    PAVILION ||--o{ STAND : contem
    PAVILION ||--o{ VENUE : contem
    EXHIBITOR ||--o{ STAND : ocupa
    EXHIBITOR ||--o{ PRODUCT : cataloga
    EXHIBITOR ||--o{ EXHIBITOR_STAFF : tem
    EXHIBITOR ||--o{ PROMOTION : cria
    EXHIBITOR ||--o{ MEDIA_ASSET : anexa
    EXHIBITOR ||--o{ LEAD : recebe
    VENUE ||--o{ SESSION : sedia
    SESSION }o--o{ SPEAKER : apresentada_por
    USER_PROFILE ||--o{ LEAD : gera
    USER_PROFILE ||--o{ FAVORITE : marca
    USER_PROFILE ||--o{ SESSION_REGISTRATION : inscreve
    USER_PROFILE ||--o{ POINTS_LEDGER : acumula
    USER_PROFILE ||--o{ SURVEY_RESPONSE : responde
    LEAD ||--o{ CRM_ACTIVITY : historico
    LEAD }o--|| CRM_PIPELINE_STAGE : esta_em
    EXHIBITOR ||--o{ CRM_PIPELINE_STAGE : define
    CATEGORY ||--o{ PRODUCT : classifica
    CATEGORY ||--o{ EXHIBITOR : classifica
    CATEGORY ||--o{ SESSION : classifica
```

## Tabelas por domínio

### Identidade / Tenant

- `organization` (tenant) — nome, slug, plano, branding (logo, cores,
  domínio custom).
- `user_profile` — `supabaseUserId` (unique), papel (`Role` enum:
  admin/organizer/exhibitor/exhibitor_staff/visitor/speaker/sponsor),
  `organizationId` nullable (visitante não pertence a uma organization).
- `identity_link` — `userProfileId`, `hiEventsAttendeeId`,
  `hiEventsOrganizerId`, ambos nullable, unique composto.
- `permission` / `role_permission` — RBAC granular além do papel base
  (ex.: expositor A pode dar acesso de "somente leitura de leads" a um
  funcionário).

### Feira / Evento (estrutura física e catálogo)

- `event` — `hiEventsEventId` (unique), `organizationId`, nome, slug,
  datas, status, config i18n padrão.
- `pavilion` — `eventId`, nome, ordem, `mapLayerId`.
- `venue` — `pavilionId` nullable, nome (auditório/sala), capacidade.
- `stand` — `eventId`, `pavilionId`, `exhibitorId` nullable (pode existir
  estande vago), código, área m², posição no mapa (geoJSON point/polygon).
- `map_layer` — `eventId`, tipo (mapbox_style_url | geojson), dados.
- `category` — `eventId` nullable (categoria global vs específica do
  evento), nome, tipo (`product`|`exhibitor`|`session`), `parentId`
  (hierarquia).
- `exhibitor` — `eventId`, razão social, nome fantasia, CNPJ, descrição,
  logo, `categoryIds[]`, `embedding` (vector, para busca semântica).
- `exhibitor_staff` — `exhibitorId`, `userProfileId`, papel
  (owner/manager/staff).
- `product` — `exhibitorId`, `categoryId`, nome, descrição, preço
  opcional, mídia, `embedding`.
- `promotion` — `exhibitorId`, título, descrição, validade.
- `media_asset` — polimórfico (`ownerType`, `ownerId`), tipo
  (image/video/pdf/catalog), `storagePath` (Supabase Storage).
- `sponsor` + `sponsor_tier` — `eventId`, nome, cota, valor do contrato
  (`Sponsorship`), benefícios.
- `partner` — `eventId`, nome, tipo, link.
- `service_point` — `eventId`, tipo (enum: restaurant/parking/hotel/
  transport/restroom/first_aid/security), nome, posição no mapa, horário.
- `faq` — `eventId`, pergunta, resposta, ordem.
- `document` — `eventId`, título, `storagePath`, público/restrito.
- `banner` — `eventId`, imagem, link, posição, prioridade, vigência.

### Programação

- `session` — `eventId`, `venueId`, tipo (talk/workshop), título,
  descrição, início/fim, capacidade, `categoryIds[]`, `embedding`.
- `speaker` — `eventId`, nome, bio, foto, empresa.
- `session_speaker` — N:N `session` × `speaker`.
- `session_registration` — `sessionId`, `userProfileId`, status
  (registered/attended/no_show) — attended é o gatilho de gamificação.

### Leads / CRM

- `lead` — `exhibitorId`, `standId`, `userProfileId` (visitante),
  origem (qr_scan/manual/chat), `qualificationScore` (preenchido por IA),
  `capturedAt`.
- `crm_pipeline_stage` — `exhibitorId`, nome, ordem (kanban configurável
  por expositor: Novo → Qualificado → Reunião → Proposta → Fechado).
- `crm_activity` — `leadId`, tipo (note/call/email/whatsapp/meeting),
  autor (`exhibitorStaffId`), conteúdo, `nextFollowUpAt`.
- `follow_up_automation` — `exhibitorId`, gatilho (lead.captured,
  stage.changed), canal, template, delay.

### Networking / Visitante

- `favorite` — polimórfico (`entityType`, `entityId`), `userProfileId`.
- `connection` — `requesterId`, `receiverId` (dois `userProfileId`),
  status (pending/accepted), "cartão digital" trocado.
- `message` — `conversationId`, `senderId`, conteúdo, lida em.
- `survey` / `survey_question` / `survey_response` — pesquisas de
  satisfação configuráveis por evento.
- `review` — `userProfileId`, entidade avaliada (estande/palestra/evento),
  nota, comentário.

### Gamificação

- `point_rule` — `eventId`, ação (enum), pontos, limite por dia.
- `points_ledger` — `userProfileId`, `eventId`, delta, motivo, referência.
- `achievement` — `eventId`, critério, ícone.
- `user_achievement` — `userProfileId`, `achievementId`, `unlockedAt`.
- `reward` — `eventId`, nome, custo em pontos, estoque.
- `reward_redemption` — `userProfileId`, `rewardId`, status.

### Marketplace B2B (pós-evento)

- `marketplace_listing` — `exhibitorId`, `productId` opcional, título,
  descrição, visível além do período do evento.
- `marketplace_deal` — `listingId`, `buyerUserProfileId`, `leadId`
  opcional (rastreia a origem: "negócio nascido no evento X"), status,
  valor — é o dado que sustenta o cálculo de ROI do organizador.

### Analytics / Auditoria / Notificações

- `analytics_event` — `eventId`, `userProfileId` nullable, tipo, payload
  jsonb, `occurredAt`, `source` (app/portal/dashboard) — tabela de alto
  volume, particionada por mês.
- `audit_log` — `actorUserProfileId`, ação, entidade, `diff` jsonb, ip.
- `notification_campaign` — `eventId`, canal(is), segmento, agendamento,
  template, métricas de entrega/abertura.
- `audience_segment` — `eventId`, regras (jsonb) para segmentação.

## Extensões Postgres necessárias

- `pgcrypto` — criptografia de campos sensíveis (CPF/CNPJ quando
  aplicável).
- `pgvector` — colunas `embedding vector(1536)` em `exhibitor`, `product`,
  `session` para busca semântica/matchmaking.
- Particionamento nativo por range de data em `analytics_event`.

## Migrations e Seed

- Migrations geradas via `prisma migrate dev` (dev) / `prisma migrate
  deploy` (CI/CD), versionadas em `apps/api/prisma/migrations/`.
- Seed (`apps/api/prisma/seed.ts`) cria: 1 organization demo, 1 event
  demo, 2 pavilhões, 10 estandes, 6 expositores com produtos, 8 sessões
  em 2 auditórios, categorias, service points de cada tipo, FAQs,
  point rules e um usuário admin/organizer/exhibitor/visitor de teste —
  suficiente para rodar todos os frontends localmente sem depender do
  Hi.Events estar no ar (mock do client Hi.Events em modo dev).
