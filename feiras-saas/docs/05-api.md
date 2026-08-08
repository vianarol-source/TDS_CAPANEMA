# Contrato de API

A API própria (`apps/api`) expõe REST + Swagger em `/docs` (via
`@nestjs/swagger`, gerado automaticamente a partir dos DTOs — não escrito
à mão). Convenções: `snake_case` nunca, sempre `camelCase`; paginação por
cursor (`?cursor=&limit=`) nas listagens de alto volume; todo endpoint
autenticado exige `Authorization: Bearer <supabase JWT>`; escopo de tenant
resolvido do token, nunca aceito por parâmetro de URL/body livre.

Todos os endpoints abaixo estão sob prefixo `/api/v1`.

## Auth / Identidade
```
GET  /me                          perfil + papel + organizationId
GET  /me/credential                credencial digital (ponte Hi.Events)
POST /organizations                 onboarding (cria org + Hi.Events organizer)
POST /organizations/:id/members     convite de equipe
```

## Módulo Feira
```
POST   /events                              cria feira (+ Hi.Events event)
GET    /events/:id
PATCH  /events/:id
GET    /events/:id/pavilions
POST   /events/:id/pavilions
GET    /events/:id/pavilions/:pid/stands
POST   /events/:id/stands
PATCH  /stands/:id
GET    /events/:id/exhibitors?category=&search=
POST   /events/:id/exhibitors
PATCH  /exhibitors/:id
POST   /exhibitors/:id/staff
GET    /exhibitors/:id/products
POST   /exhibitors/:id/products
POST   /exhibitors/:id/promotions
POST   /exhibitors/:id/media
GET    /events/:id/sessions?venue=&type=&startingWithinMinutes=
POST   /events/:id/sessions
POST   /sessions/:id/register
GET    /events/:id/sponsors
GET    /events/:id/service-points?type=
GET    /events/:id/faqs
GET    /events/:id/documents
GET    /events/:id/banners
GET    /events/:id/map
```

## Leads / CRM
```
POST   /leads                           {standId, visitorId, source}
GET    /exhibitors/:id/leads?stage=&from=&to=
GET    /exhibitors/:id/leads/export      (CSV/XLSX)
GET    /exhibitors/:id/pipeline
PATCH  /leads/:id/stage
POST   /leads/:id/activities
GET    /leads/:id/activities
POST   /exhibitors/:id/follow-up-automations
```

## IA
```
POST   /assistant/message               {eventId, message, sessionId}
GET    /assistant/recommendations       recomendações personalizadas do visitante logado
GET    /search?q=&eventId=              busca híbrida (lexical Meilisearch + semântica)
```

## Gamificação
```
GET    /events/:id/leaderboard?type=visitor|exhibitor
GET    /me/points?eventId=
GET    /events/:id/achievements
GET    /events/:id/rewards
POST   /rewards/:id/redeem
```

## Networking
```
POST   /connections                      {receiverId}
POST   /connections/:id/accept
GET    /conversations
POST   /conversations/:id/messages
POST   /favorites                         {entityType, entityId}
POST   /surveys/:id/responses
POST   /reviews
```

## Analytics (organizador)
```
GET    /events/:id/analytics/realtime         WebSocket upgrade
GET    /events/:id/analytics/flow?groupBy=hour|pavilion|stand
GET    /events/:id/analytics/heatmap
GET    /events/:id/analytics/leads-summary
GET    /events/:id/analytics/sessions-ranking
GET    /events/:id/analytics/exhibitors-ranking
GET    /events/:id/analytics/dwell-time
GET    /events/:id/analytics/satisfaction
GET    /events/:id/reports/export?format=pdf|xlsx
```

## Marketplace B2B
```
POST   /marketplace/listings
GET    /marketplace/listings?category=&search=
POST   /marketplace/listings/:id/deals
PATCH  /marketplace/deals/:id/status
GET    /events/:id/analytics/marketplace-roi
```

## Notificações
```
POST   /notification-campaigns          {channels[], segment, scheduledAt, template}
GET    /notification-campaigns/:id/metrics
```

## Webhooks recebidos (Hi.Events → nós)
```
POST /webhooks/hi-events
  order.completed
  order.refunded
  attendee.checked_in
  event.updated
```
Verificado por assinatura HMAC (header `X-HiEvents-Signature`), conforme
padrão de webhook do Hi.Events.

## Sync offline
```
POST   /sync           {items: [{clientGeneratedId, type, payload, occurredAt}]}
```
