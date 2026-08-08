// Em produção o exhibitorId vem da sessão autenticada (staff vinculado a um
// único expositor). Neste scaffold, para permitir navegação sem um fluxo de
// login completo, ele é lido de env — ver README do monorepo.
export const DEMO_EXHIBITOR_ID = process.env.NEXT_PUBLIC_DEMO_EXHIBITOR_ID ?? "";
