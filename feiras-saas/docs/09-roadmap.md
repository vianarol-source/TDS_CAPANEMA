# Roadmap

## Fase 0 — Definição (concluída nesta entrega)
Arquitetura, módulos, banco de dados, fluxos, API, wireframes, casos de
uso e backlog documentados (`docs/01` a `08`). Scaffold inicial de código
(backend NestJS + Prisma, três apps Next.js, app Expo) — ver
`10-scaffold-inicial.md`.

## Fase 1 — Piloto com 1 feira real (Épicos A, B, C, D, E — P0)
**Objetivo**: rodar uma feira real na plataforma, mesmo que
manualmente operado pelo time em alguns pontos.
- Hi.Events no ar + integração de credencial/webhook funcionando
- Admin cadastra a feira inteira (pavilhões → estandes → expositores →
  programação)
- App do visitante com mapa, agenda, credencial
- Portal do expositor captura e exporta leads
- **Critério de saída**: feira piloto completa um evento com leads
  capturados via QR e credenciais funcionando ponta a ponta.

## Fase 2 — Pronto para vender como SaaS (Épicos F, G, H, O — P1)
- Multi-tenant real com RLS e billing próprio
- Dashboard do organizador com KPIs e exportação
- Multi-idioma e modo offline no app
- LGPD, rate limiting, backup, 2FA
- **Critério de saída**: um segundo organizador (não o piloto) consegue
  se cadastrar sozinho (self-service) e rodar uma feira sem suporte
  manual do time.

## Fase 3 — Diferenciação por IA e Gamificação (Épicos I, J — P2)
- Busca semântica + assistente conversacional
- Recomendação personalizada (matchmaking)
- Pontos, ranking, loja de brindes
- **Critério de saída**: taxa de uso do assistente e tempo de permanência
  no app mensuravelmente maiores que na Fase 1 (A/B se possível).

## Fase 4 — Motor comercial (Épicos K, L, M — P2)
- CRM avançado com automação de follow-up (WhatsApp/e-mail)
- Analytics em tempo real com heatmap
- Networking (cartão digital, chat)
- **Critério de saída**: organizador consegue demonstrar ao patrocinador,
  com números, quantos leads/reuniões/negócios o evento gerou.

## Fase 5 — Marketplace B2B pós-evento (Épico N — P3)
- Listagens e negociação que sobrevivem ao fim do evento
- Atribuição de receita ao evento de origem (ROI de longo prazo)
- **Critério de saída**: primeiro negócio fechado no marketplace meses
  após um evento, rastreado até o lead original — a prova do
  posicionamento "vai além do período da feira".

## Fase 6 — Escala América Latina (contínuo)
- Casas de idioma/moeda por país, gateways de pagamento locais (via
  Hi.Events, que já suporta múltiplos processadores por Stripe Connect)
- Observabilidade e SRE (SLOs por serviço, error budget)
- Extração dos módulos de maior carga (Analytics, IA) para deploy
  independente quando o volume justificar (arquitetura já modular desde
  o dia 1 — ver `01-arquitetura.md` §4)

---

Não há datas fixas neste roadmap de propósito: cada fase tem um
**critério de saída objetivo**, e o avanço depende de uso real (feira
piloto), não de calendário — mais alinhado ao objetivo de "melhor
plataforma", que se mede por resultado do organizador/expositor, não por
lista de features entregue.
