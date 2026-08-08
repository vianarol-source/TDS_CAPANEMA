# Módulos — Mapeamento completo de funcionalidades

Legenda: **[HE]** entregue pelo Hi.Events (core reaproveitado) · **[NEW]**
construído neste repositório · **[HE+NEW]** o cadastro básico é do
Hi.Events, mas exige extensão própria (campos/telas adicionais).

## 1. Administrativo

| Funcionalidade do enunciado | Origem | Observação |
|---|---|---|
| Cadastrar eventos | [HE] | Organizer Account + Event no Hi.Events |
| Cadastrar feiras | [HE+NEW] | "feira" = Event do Hi.Events + metadados próprios (tipo de feira, setor) |
| Cadastrar pavilhões | [NEW] | `Pavilion` — não existe no Hi.Events |
| Cadastrar estandes | [NEW] | `Stand` |
| Cadastrar patrocinadores | [NEW] | `Sponsor` + `SponsorTier` |
| Cadastrar expositores | [NEW] | `Exhibitor` (empresa) + `ExhibitorStaffMember` |
| Cadastrar produtos | [NEW] | `Product` (catálogo do expositor) |
| Cadastrar categorias | [NEW] | `Category` (produtos, expositores, palestras — taxonomia única) |
| Cadastrar palestras | [NEW] | `Session` (type=talk) |
| Cadastrar workshops | [NEW] | `Session` (type=workshop) |
| Cadastrar auditórios | [NEW] | `Venue` (sub-local dentro do pavilhão) |
| Cadastrar ingressos | [HE] | Ticket types nativos do Hi.Events |
| Cadastrar mapas | [NEW] | `MapLayer` (Mapbox style + pins georreferenciados) |
| Cadastrar notificações | [NEW] | `NotificationCampaign` (Módulo Notificações) |
| Cadastrar banners | [NEW] | `Banner` (com posição/prioridade/link) |
| Cadastrar parceiros | [NEW] | `Partner` |
| Cadastrar restaurantes | [NEW] | `ServicePoint` (type=restaurant) |
| Cadastrar estacionamento | [NEW] | `ServicePoint` (type=parking) |
| Cadastrar hotéis | [NEW] | `ServicePoint` (type=hotel) |
| Cadastrar transporte | [NEW] | `ServicePoint` (type=transport) |
| Cadastrar sanitários | [NEW] | `ServicePoint` (type=restroom) |
| Cadastrar primeiros socorros | [NEW] | `ServicePoint` (type=first_aid) |
| Cadastrar segurança | [NEW] | `ServicePoint` (type=security) |
| Cadastrar FAQs | [NEW] | `Faq` |
| Cadastrar documentos | [NEW] | `Document` (Supabase Storage) |
| Cadastrar equipe | [HE+NEW] | Equipe do organizador (Hi.Events) + equipe do expositor (`ExhibitorStaffMember`, novo) |
| Cadastrar permissões | [HE+NEW] | RBAC próprio (schema custom) além dos papéis do Hi.Events |
| Logs completos | [NEW] | `AuditLog` — todo módulo grava em auditoria centralizada |
| Auditoria | [NEW] | Trilha de auditoria + LGPD (consentimento, exportação, exclusão) |

`ServicePoint` unifica restaurante/estacionamento/hotel/transporte/
sanitário/primeiros-socorros/segurança num único modelo com `type` — evita
7 tabelas quase idênticas (nome, localização no mapa, horário, ícone,
descrição) e mantém o admin com um único CRUD reaproveitável, filtrado por
tipo.

## 2. Aplicativo do Visitante [NEW — Expo]

| Funcionalidade | Módulo backend correspondente |
|---|---|
| Cadastro / Login | Supabase Auth |
| Credencial digital / QR Code | Ponte de identidade com Hi.Events (ticket/attendee) |
| Mapa da feira / GPS interno | Fair Service + Mapbox |
| Busca inteligente | Search Service (Meilisearch) + AI Service (semântica) |
| Favoritos | Fair Service (`Favorite`) |
| Agenda / Minha programação | Fair Service (`Session`, `SessionRegistration`) |
| Palestras, Workshops, Expositores, Produtos, Serviços, Promoções | Fair Service |
| Networking / Cartão digital / Chat | Networking Service (`Connection`, `Message`) |
| Notificações Push | Notification Service (FCM) |
| Pesquisa de satisfação / Avaliações | Feedback Service (`Survey`, `Review`) |
| Gamificação (ranking, conquistas, brindes, pontos) | Gamification Service |
| Perfil | Identity/Profile |

## 3. Expositor [NEW — Portal Next.js]

| Funcionalidade | Módulo |
|---|---|
| Dashboard | Analytics Service (visão por expositor) |
| Equipe | Fair Service (`ExhibitorStaffMember`) |
| Leads | Lead Service |
| Scanner QR Code | Lead Service (endpoint de captura via app do expositor/portal) |
| Cadastrar produtos/promoções/vídeos/catálogos/PDFs | Fair Service (`Product`, `Promotion`, `MediaAsset`) |
| Responder visitantes | Networking Service (chat) |
| Exportar Leads | Lead Service (CSV/Excel) |
| CRM / Follow-up / Anotações / Agenda | CRM Service |
| Indicadores | Analytics Service |

## 4. Organizador [NEW — Dashboard Next.js]

| Funcionalidade | Módulo |
|---|---|
| Tempo real: visitantes online, fluxo, heatmap | Analytics Service (stream via Redis + WebSocket) |
| Leads, reuniões, QR escaneados, ranking expositores/palestras | Analytics Service + Lead/CRM Service |
| Tempo médio de permanência, avaliações, satisfação | Analytics Service + Feedback Service |
| Receita, financeiro, patrocínios | [HE] (vendas de ingresso) + [NEW] `Sponsorship` (contratos de patrocínio, não coberto pelo Hi.Events) |
| Relatórios, exportação Excel/PDF | Analytics Service (report generator) |

## 5. Inteligência Artificial [NEW — AI Service]

Todas as perguntas de exemplo do enunciado ("onde fica o estande X",
"quais empresas vendem Y", "qual palestra devo assistir", "banheiro mais
próximo", "onde posso comer", "empresas de energia/agricultura",
"palestras nos próximos 30 min") são resolvidas por um único pipeline:

1. **Function calling** sobre um conjunto pequeno de ferramentas
   determinísticas: `buscar_estande`, `buscar_por_categoria`,
   `buscar_service_point(type)`, `agenda_proxima(minutos)`,
   `recomendar_sessoes(perfil_visitante)`.
2. Cada ferramenta consulta o Postgres/Meilisearch — a IA **nunca
   inventa localização**, sempre busca dado real e formata a resposta.
3. Busca semântica (pgvector) cobre perguntas abertas ("quem trabalha com
   energia solar") comparando embedding da pergunta com embeddings de
   descrição de expositor/produto/palestra, pré-computados na criação/edição
   do registro.
4. Recomendação personalizada = matchmaking: embedding do perfil do
   visitante (interesses declarados + comportamento: estandes
   visitados/favoritos/palestras) comparado a embeddings de
   expositor/produto/sessão → ranking por similaridade de cosseno,
   com filtro de regras de negócio (não recomendar o que já visitou).
5. Chatbot é a interface conversacional única desse pipeline (mesmo motor
   por trás da "busca inteligente" do app).

## 6. Gamificação [NEW — Gamification Service]

Máquina de eventos → pontos, desacoplada via fila (`BUS`), assinando
eventos publicados por outros módulos: `stand.visited`, `session.attended`,
`survey.answered`, `lead.captured` (para o expositor) etc. Regras de
pontuação configuráveis por evento (tabela `PointRule`), não hardcoded.

## 7. Notificações [NEW — Notification Service]

Motor único com adapters por canal (Push/FCM, WhatsApp Business API,
E-mail/Resend ou SES, SMS/Twilio), fila com BullMQ, suporte a:
agendadas (`scheduledAt`), segmentadas (`AudienceSegment` — por perfil,
tags de interesse, papel), geolocalizadas (raio a partir de um pin do
mapa, para o app do visitante).

## 8. Analytics [NEW — Analytics Service]

- Eventos de produto (Google Analytics 4 + Mixpanel) instrumentados nos 4
  frontends via um wrapper único (`packages/analytics`), para não acoplar
  o código de UI a um provedor específico.
- Dashboard interno consome eventos brutos gravados no Postgres
  (`AnalyticsEvent`) + agregações materializadas (jobs BullMQ) para os
  KPIs pesados (heatmap, fluxo por horário).

## 9. Segurança [transversal, NEW + HE]

LGPD (consentimento, exportação/anonimização de dados pessoais), JWT
(Supabase), RBAC próprio, logs completos (`AuditLog`), rate limiting
(`@nestjs/throttler` + Redis), backup (dump diário do Postgres + storage
versionado no Supabase), criptografia em trânsito (TLS) e em repouso
(campos sensíveis com `pgcrypto`), 2FA (Supabase Auth MFA).

## 10. Multi-evento e Multi-idioma

Cobertos pela arquitetura multi-tenant (doc `01-arquitetura.md` §6) e por
i18n em todos os frontends (`next-intl` no Next.js, `i18n-js`/`expo-localization`
no Expo) com os três locales `pt-BR`, `en-US`, `es-ES`.

## 11. Modo offline (App do Visitante)

SQLite local (via `expo-sqlite` + `WatermelonDB`) como cache de leitura de
tudo que é "estático durante o evento" (mapa, agenda, expositores,
produtos, FAQs) baixado no primeiro login/sincronização; escritas do
usuário quando offline (favoritar, responder pesquisa, registrar
visita/scan) são enfileiradas localmente e sincronizadas quando a conexão
volta (`SyncQueue` local + endpoint `/sync` idempotente no backend, com
`clientGeneratedId` para deduplicação).
