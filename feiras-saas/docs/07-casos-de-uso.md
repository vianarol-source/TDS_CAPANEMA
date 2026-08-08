# Casos de uso

Formato: Ator · Pré-condição · Fluxo principal · Fluxo alternativo.

## UC-01 — Organizador cria uma nova feira
- **Ator**: Organizador
- **Pré-condição**: conta criada (onboarding, fluxo 05).
- **Principal**: acessa Admin → "Nova feira" → preenche nome, datas,
  identidade visual → sistema cria `Event` local + Event no Hi.Events →
  organizador cadastra pavilhões/estandes/ingressos.
- **Alternativo**: Hi.Events indisponível → sistema enfileira criação
  (retry) e libera o restante do cadastro (pavilhões etc. não dependem do
  Hi.Events estar no ar).

## UC-02 — Expositor contrata estande e cadastra sua página
- **Ator**: Expositor
- **Principal**: recebe convite por e-mail do organizador → cria conta →
  acessa Portal do Expositor → completa perfil, produtos, mídia.
- **Alternativo**: expositor tenta publicar sem preencher campos
  obrigatórios (categoria, descrição) → bloqueado com validação.

## UC-03 — Visitante compra ingresso e recebe credencial
- Coberto no fluxo 04 §1. Alternativo: compra com e-mail diferente do
  cadastro no app → app oferece "vincular ingresso" informando o e-mail
  da compra, backend refaz o match do `identity_link`.

## UC-04 — Visitante navega pelo mapa e chega ao estande
- **Ator**: Visitante
- **Principal**: abre Mapa → busca por nome/categoria → seleciona pino →
  navegação indoor (linha reta + instruções por pavilhão, já que GPS
  interno via Mapbox Indoor não tem precisão de metro) → chega, escaneia
  QR do estande.
- **Alternativo**: sem sinal de GPS indoor → fallback: lista por
  proximidade textual ("Pavilhão B, próximo à entrada 2").

## UC-05 — Expositor qualifica e converte um lead
- Coberto no fluxo 04 §2.
- **Alternativo**: lead não avança em X dias → automação dispara
  lembrete ao vendedor responsável (regra configurável).

## UC-06 — Visitante pergunta ao assistente de IA
- Coberto no fluxo 04 §3.
- **Alternativo**: pergunta fora de escopo (nada a ver com o evento) →
  IA recusa educadamente e sugere tópicos que pode ajudar.

## UC-07 — Organizador acompanha o evento em tempo real
- Coberto no fluxo 04 §4.
- **Alternativo**: pico de tráfego derruba WebSocket → dashboard cai para
  polling a cada 30s automaticamente (degradação graciosa).

## UC-08 — Visitante ganha pontos e troca por brinde
- **Ator**: Visitante
- **Principal**: visita estande (scan) → sistema credita pontos
  (`PointRule`) → visitante acumula → acessa "Loja de brindes" → resgata
  → expositor/organizador valida resgate fisicamente via QR do resgate.
- **Alternativo**: brinde sem estoque → resgate bloqueado, pontos não
  debitados.

## UC-09 — Visitante usa o app offline (sem sinal no pavilhão)
- Coberto no fluxo 04 §6.

## UC-10 — Negócio B2B nasce no evento e fecha meses depois
- **Ator**: Expositor, Comprador (que pode ou não ter sido visitante)
- **Principal**: lead vira oportunidade no CRM do expositor → expositor
  publica o item também no Marketplace → negociação continua após o
  evento → negócio marcado como "Fechado" com valor → sistema soma esse
  valor ao ROI do evento de origem (`MarketplaceDeal.leadId`).
- Este é o caso de uso que sustenta a proposta de valor "vai além do
  período da feira" apontada na conversa com o usuário.

## UC-11 — Administrador investiga uma ação suspeita
- **Ator**: Admin
- **Principal**: acessa Auditoria → filtra por usuário/entidade/período →
  vê `diff` da alteração → se necessário, restaura versão anterior (soft
  delete permite reverter exclusões).

## UC-12 — Organizador segmenta e dispara notificação
- **Ator**: Organizador
- **Principal**: cria campanha → define segmento (ex.: "visitantes que
  favoritaram estandes de categoria Agro e ainda não passaram no
  Pavilhão B") → escolhe canal(is) e agenda → sistema dispara e reporta
  taxa de entrega/abertura.
