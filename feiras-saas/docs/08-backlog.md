# Backlog (épicos → histórias, priorizado)

Prioridade: **P0** bloqueia lançamento com 1 feira piloto · **P1** essencial
para vender como SaaS multi-organizador · **P2** diferencial competitivo ·
**P3** expansão.

## Épico A — Fundação (P0)
- [x] Definir arquitetura híbrida Hi.Events + custom (este doc set)
- [x] Modelar banco de dados custom completo
- [ ] Provisionar Hi.Events self-hosted (Docker) em ambiente de dev/staging
- [ ] Autenticação Supabase + RBAC próprio + `identity_link`
- [ ] CI (lint, test, build) + CD (deploy staging automático)

## Épico B — Módulo Feira / Admin (P0)
- [ ] CRUD: pavilhão, estande, expositor, produto, categoria
- [ ] CRUD: sessão, palestrante, auditório/venue
- [ ] CRUD: patrocinador, parceiro, service point, FAQ, documento, banner
- [ ] Mapa: importar/editar `MapLayer`, posicionar pins
- [ ] Auditoria (log de todas as escritas do admin)

## Épico C — Integração Hi.Events (P0)
- [ ] Client HTTP tipado para API do Hi.Events
- [ ] Webhook receiver + verificação de assinatura
- [ ] Onboarding automatizado (cria Organizer Account + Event)
- [ ] Ponte de credencial digital no app (UC-03)

## Épico D — App do Visitante MVP (P0)
- [ ] Login, perfil, credencial digital
- [ ] Mapa + busca + detalhe de estande/expositor/produto
- [ ] Agenda + inscrição em sessão
- [ ] Favoritos
- [ ] Push notifications (FCM)

## Épico E — Portal do Expositor MVP (P0)
- [ ] Dashboard básico (contagem de leads)
- [ ] Captura de lead via scan (endpoint + scanner mobile web)
- [ ] Kanban de CRM simples (sem automação ainda)
- [ ] Exportação de leads (CSV)

## Épico F — Dashboard do Organizador MVP (P1)
- [ ] KPIs agregados (visitantes, leads, receita vinda do Hi.Events)
- [ ] Fluxo por horário/pavilhão (gráfico)
- [ ] Exportação de relatório (PDF/Excel)

## Épico G — Multi-tenant real (P1)
- [ ] Row Level Security no Postgres por `organizationId`/`eventId`
- [ ] Branding dinâmico (logo/cores/domínio) por evento
- [ ] Billing do SaaS (plano por organização — Stripe, separado do
      checkout de ingresso que já é do Hi.Events)

## Épico H — Multi-idioma e Offline (P1)
- [ ] i18n pt-BR/en-US/es-ES nos 4 produtos
- [ ] Cache offline (SQLite/WatermelonDB) + fila de sync no app

## Épico I — IA (P2)
- [ ] Pipeline de embeddings (expositor/produto/sessão)
- [ ] Busca semântica (pgvector) integrada à busca lexical (Meilisearch)
- [ ] Assistente conversacional com function calling
- [ ] Recomendação personalizada (matchmaking visitante ↔ expositor)

## Épico J — Gamificação (P2)
- [ ] Motor de regras de pontuação por evento
- [ ] Ranking (visitante e expositor)
- [ ] Loja de brindes + fluxo de resgate

## Épico K — CRM avançado / Automação (P2)
- [ ] Follow-up automático (WhatsApp Business API + e-mail)
- [ ] Pipeline configurável por expositor
- [ ] Métricas de funil (tempo em cada estágio, taxa de conversão)

## Épico L — Analytics avançado / Heatmap (P2)
- [ ] Stream de eventos em tempo real (WebSocket)
- [ ] Heatmap por densidade de posição (mapa)
- [ ] Ranking de expositores/palestras
- [ ] Tempo médio de permanência por estande/pavilhão

## Épico M — Networking (P2)
- [ ] Cartão digital + conexões
- [ ] Chat entre visitantes / visitante-expositor

## Épico N — Marketplace B2B pós-evento (P3)
- [ ] Listagens que sobrevivem ao fim do evento
- [ ] Negociação/deal tracking
- [ ] ROI atribuído (ligação lead → deal → evento de origem)

## Épico O — Segurança e Compliance (transversal, P1)
- [ ] LGPD: consentimento, exportação e exclusão de dados pessoais
- [ ] Rate limiting por rota sensível
- [ ] Backup automatizado + teste de restore
- [ ] 2FA para papéis admin/organizer

## Épico P — Notificações avançadas (P2)
- [ ] Segmentação por audiência (`AudienceSegment`)
- [ ] Geolocalizada (raio a partir de um pin)
- [ ] Métricas de entrega/abertura por campanha
