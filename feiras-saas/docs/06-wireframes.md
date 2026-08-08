# Wireframes (baixa fidelidade, textual)

Wireframes descritos por tela/região — suficiente para orientar
implementação de UI sem travar em ferramenta de design; cada bloco vira um
componente shadcn/ui (web) ou equivalente nativo (mobile).

## App do Visitante (Expo)

```
┌ Home ──────────────────────────────┐   ┌ Mapa ──────────────────────────┐
│ [Logo evento]      [🔔]  [👤]       │   │ [🔍 buscar no mapa]             │
│ Banner rotativo (promoções)         │   │ ┌────────────────────────────┐ │
│ [Meus pontos: 320 ⭐] [Ranking >]    │   │ │  mapa Mapbox interativo    │ │
│ Próxima na sua agenda:              │   │ │  pins: estande/serviço      │ │
│  [Card palestra em 15min]           │   │ │  minha localização (GPS)    │ │
│ Assistente IA: [💬 Pergunte algo]   │   │ └────────────────────────────┘ │
│ Atalhos: [Mapa][Agenda][Expositores]│   │ Filtros: pavilhão / categoria  │
│          [Serviços][Favoritos]      │   │ Lista abaixo do mapa (toggle)  │
│ Tab bar: Home|Mapa|Agenda|Chat|Perfil│  └─────────────────────────────────┘

┌ Detalhe do Estande ─────────────────┐   ┌ Credencial digital ────────────┐
│ [Capa/Logo expositor]               │   │ [Nome do visitante]             │
│ Nome · Categoria · Pavilhão/Estande │   │ [QR Code grande]                │
│ [★ Favoritar] [📍 Ver no mapa]       │   │ Ingresso: VIP · Evento X        │
│ Tabs: Sobre | Produtos | Vídeos     │   │ [Wallet: Google/Apple Wallet]   │
│ [Botão: Falar com a equipe]         │   └─────────────────────────────────┘
└──────────────────────────────────────┘
```

## Portal do Expositor (Next.js)

```
┌ Sidebar ───┬ Dashboard ────────────────────────────────────────────┐
│ Dashboard   │ [Leads hoje] [Total leads] [Taxa conversão] [Score médio]│
│ Leads       │ Gráfico: leads por hora                                 │
│ CRM         │ Ranking do estande vs. outros expositores               │
│ Produtos    │                                                          │
│ Equipe      │                                                          │
│ Config      │                                                          │
└─────────────┴──────────────────────────────────────────────────────────┘

┌ CRM (Kanban) ─────────────────────────────────────────────────────────┐
│  Novo        Qualificado     Reunião       Proposta       Fechado      │
│ [card lead] [card lead]     [card lead]   [card lead]    [card lead]   │
│ [card lead]                                                            │
│ (drag & drop entre colunas, clique abre painel lateral com histórico)  │
└──────────────────────────────────────────────────────────────────────┘
```

## Dashboard do Organizador (Next.js)

```
┌ Topbar: [Evento ▾]  [Ao vivo 🟢 128 no local]  [Exportar ▾]           ┐
├ KPIs: Visitantes | Leads gerados | Reuniões | Receita | Satisfação    ┤
├ Heatmap do pavilhão (mapa + intensidade de cor por tráfego)           │
├ Gráfico: fluxo por horário          │ Ranking expositores/palestras   │
├ Funil: Scan → Lead → Reunião → Negócio fechado (com R$ atribuído)     │
└─────────────────────────────────────────────────────────────────────┘
```

## Painel Administrativo (Next.js)

```
┌ Sidebar (por domínio) ─┬ Área de conteúdo ──────────────────────────┐
│ Eventos                 │ Tabela com busca, filtro, paginação          │
│ Pavilhões/Estandes       │ + botão "Novo" -> formulário em drawer      │
│ Expositores/Produtos     │ Ações em massa (publicar, arquivar)         │
│ Programação              │ Cada entidade segue o mesmo padrão de CRUD  │
│ Patrocinadores/Parceiros │ (data table shadcn + react-hook-form + zod) │
│ Serviços (mapa)          │                                              │
│ Notificações/Banners     │                                              │
│ Equipe/Permissões        │                                              │
│ Auditoria                │                                              │
└──────────────────────────┴──────────────────────────────────────────────┘
```

Todas as telas de listagem seguem o mesmo padrão (data table + drawer de
formulário), o que permite gerar boa parte do CRUD do admin com um único
componente genérico (`<ResourceTable resource="stands" columns={...} />`),
reduzindo trabalho repetido — ver `apps/admin-panel` no scaffold.
