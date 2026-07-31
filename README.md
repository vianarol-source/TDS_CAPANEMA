# L.A Colheitas — Controle da Colhedeira S440

App web mobile-first (PWA) para substituir a planilha de controle financeiro e
operacional da Colhedeira S440.

## Stack

- **Backend**: Node.js + Express + Prisma ORM + PostgreSQL, autenticação JWT.
- **Frontend**: React (Vite) como PWA, React Router, TanStack Query, Axios.
- **Monorepo**: npm workspaces (`server/`, `client/`).

## Escopo desta entrega

Implementados: usuários/login (Adrieli e Natália, com auditoria de
criado/alterado por e quando, e lixeira em vez de exclusão definitiva),
clientes, serviços de colheita (com campos de preparação para NFS-e, sem a
integração), despesas (com parcelamento), recebimentos (dinheiro/grão/misto,
com geração automática de movimentação de estoque), contas a pagar/receber,
estoque de grãos (locais, movimentações, vendas — saldo por local+cultura),
safras, manutenção da colhedeira, documentos/anexos, relatórios (geral, por
cultura, por cliente, por categoria), dashboard, busca global e lixeira.

Não implementados nesta entrega (ficam para uma próxima etapa): exportação em
PDF/Excel/Planilhas, backup/sincronização automática, recuperação de senha por
e-mail, e avisos/notificações de vencimento. A integração de emissão de NFS-e
também não foi implementada — apenas os campos de preparação (`nfseStatus`,
`nfseReferencia`) no serviço, prontos para a integração futura.

## Configuração local

### Banco de dados

Crie um banco PostgreSQL e configure `server/.env` (copie de `server/.env.example`):

```
DATABASE_URL="postgresql://usuario:senha@localhost:5432/lacolheitas"
JWT_SECRET="troque-este-segredo-em-producao"
PORT=3333
UPLOAD_DIR="uploads"
CORS_ORIGIN="http://localhost:5173"
```

### Instalar dependências

```bash
npm install
```

### Rodar as migrações e popular os usuários iniciais

```bash
npm run prisma:migrate --workspace server
SEED_PASSWORD_ADRIELI="senha-segura-1" SEED_PASSWORD_NATALIA="senha-segura-2" npm run prisma:seed --workspace server
```

Se as variáveis de senha não forem informadas, o script gera senhas
aleatórias e as imprime uma única vez no terminal — troque-as pelo app depois
do primeiro login (tela "Meu perfil").

### Subir os servidores de desenvolvimento

```bash
npm run dev:server   # API em http://localhost:3333
npm run dev:client   # PWA em http://localhost:5173
```

Configure `client/.env` (copie de `client/.env.example`) apontando
`VITE_API_URL` para a URL da API.

### Build de produção do frontend

```bash
npm run build:client
```

Gera `client/dist/` (PWA instalável) pronta para servir por qualquer
servidor estático ou pelo próprio Express.

## Anexos

Os arquivos enviados (notas, recibos, comprovantes) são salvos localmente em
`server/uploads/` e servidos por uma rota autenticada. Em produção, aponte
`UPLOAD_DIR` para um disco persistente.
