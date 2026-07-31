-- CreateEnum
CREATE TYPE "TipoColheita" AS ENUM ('SOJA', 'MILHO', 'TRIGO', 'AVEIA', 'FEIJAO', 'OUTRA');

-- CreateEnum
CREATE TYPE "FormaPagamentoCliente" AS ENUM ('DINHEIRO', 'GRAO', 'DINHEIRO_E_GRAO');

-- CreateEnum
CREATE TYPE "SituacaoRecebimentoServico" AS ENUM ('PENDENTE', 'PARCIAL', 'RECEBIDO', 'VENCIDO', 'CANCELADO');

-- CreateEnum
CREATE TYPE "NfseStatus" AS ENUM ('NAO_EMITIDA', 'PENDENTE', 'EMITIDA', 'ERRO');

-- CreateEnum
CREATE TYPE "FormaPagamentoDespesa" AS ENUM ('A_VISTA', 'A_PRAZO', 'PARCELADO', 'PIX', 'DINHEIRO', 'BOLETO', 'CARTAO', 'TRANSFERENCIA', 'OUTRA');

-- CreateEnum
CREATE TYPE "SituacaoDespesa" AS ENUM ('PAGA', 'PENDENTE', 'PARCIALMENTE_PAGA', 'VENCIDA');

-- CreateEnum
CREATE TYPE "CategoriaDespesa" AS ENUM ('OLEO_DIESEL', 'PECAS', 'SERVICOS_TERCEIROS', 'MANUTENCAO', 'REVISAO', 'MAO_DE_OBRA', 'SALARIOS', 'ALIMENTACAO', 'HOSPEDAGEM', 'TRANSPORTE_PRANCHA', 'IMPOSTOS', 'CONTABILIDADE', 'OUTRAS');

-- CreateEnum
CREATE TYPE "TipoCulturaServicoDespesa" AS ENUM ('SOJA', 'MILHO', 'TRIGO', 'FEIJAO', 'REVISAO', 'MANUTENCAO', 'DESPESA_GERAL', 'OUTRA');

-- CreateEnum
CREATE TYPE "FormaRecebimento" AS ENUM ('DINHEIRO', 'GRAO', 'MISTO');

-- CreateEnum
CREATE TYPE "SituacaoRecebimentoFinanceiro" AS ENUM ('RECEBIDO_INTEGRAL', 'PARCIAL', 'PENDENTE', 'VENCIDO', 'CANCELADO');

-- CreateEnum
CREATE TYPE "UnidadeMedidaGrao" AS ENUM ('SACA', 'KG', 'TONELADA');

-- CreateEnum
CREATE TYPE "TipoMovimentoEstoque" AS ENUM ('ENTRADA', 'SAIDA');

-- CreateEnum
CREATE TYPE "ReferenciaMovimentoEstoque" AS ENUM ('RECEBIMENTO', 'VENDA', 'AJUSTE');

-- CreateEnum
CREATE TYPE "EntidadeDocumento" AS ENUM ('DESPESA', 'RECEBIMENTO', 'MANUTENCAO', 'SERVICO');

-- CreateEnum
CREATE TYPE "TipoDocumento" AS ENUM ('NOTA_FISCAL', 'RECIBO', 'COMPROVANTE_PIX', 'BOLETO', 'CONTRATO', 'OUTRO');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cliente" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "cpfCnpj" TEXT,
    "enderecoCompleto" TEXT,
    "cidade" TEXT,
    "estado" TEXT,
    "contato" TEXT,
    "inscricaoEstadualCadPro" TEXT,
    "propriedadeLocalidade" TEXT,
    "observacoes" TEXT,
    "valorCombinadoPorAlqueire" DECIMAL(12,2),
    "formaPagamentoCombinada" "FormaPagamentoCliente",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdById" INTEGER,
    "updatedById" INTEGER,

    CONSTRAINT "Cliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Safra" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "dataInicio" TIMESTAMP(3) NOT NULL,
    "dataFim" TIMESTAMP(3),
    "observacoes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdById" INTEGER,
    "updatedById" INTEGER,

    CONSTRAINT "Safra_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LocalArmazenagem" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "enderecoOpcional" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdById" INTEGER,
    "updatedById" INTEGER,

    CONSTRAINT "LocalArmazenagem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MovimentacaoEstoque" (
    "id" SERIAL NOT NULL,
    "localId" INTEGER NOT NULL,
    "tipoGrao" "TipoColheita" NOT NULL,
    "quantidade" DECIMAL(12,3) NOT NULL,
    "tipoMovimento" "TipoMovimentoEstoque" NOT NULL,
    "referenciaTipo" "ReferenciaMovimentoEstoque" NOT NULL,
    "referenciaId" INTEGER,
    "data" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdById" INTEGER,

    CONSTRAINT "MovimentacaoEstoque_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VendaGrao" (
    "id" SERIAL NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "localId" INTEGER NOT NULL,
    "tipoGrao" "TipoColheita" NOT NULL,
    "quantidade" DECIMAL(12,3) NOT NULL,
    "unidadeMedida" "UnidadeMedidaGrao" NOT NULL,
    "valorPorUnidade" DECIMAL(12,2) NOT NULL,
    "valorTotal" DECIMAL(12,2) NOT NULL,
    "observacoes" TEXT,
    "safraId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdById" INTEGER,
    "updatedById" INTEGER,

    CONSTRAINT "VendaGrao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Servico" (
    "id" SERIAL NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "safraId" INTEGER,
    "propriedadeLocal" TEXT,
    "cidadeComunidade" TEXT,
    "tipoColheita" "TipoColheita" NOT NULL,
    "dataInicio" TIMESTAMP(3) NOT NULL,
    "dataTermino" TIMESTAMP(3),
    "alqueiresColhidos" DECIMAL(12,2) NOT NULL,
    "valorPorAlqueire" DECIMAL(12,2) NOT NULL,
    "valorTotal" DECIMAL(12,2) NOT NULL,
    "formaPagamentoCombinada" "FormaPagamentoCliente",
    "dataPrevistaRecebimento" TIMESTAMP(3),
    "situacaoRecebimento" "SituacaoRecebimentoServico" NOT NULL DEFAULT 'PENDENTE',
    "observacoes" TEXT,
    "nfseStatus" "NfseStatus" NOT NULL DEFAULT 'NAO_EMITIDA',
    "nfseReferencia" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdById" INTEGER,
    "updatedById" INTEGER,

    CONSTRAINT "Servico_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Despesa" (
    "id" SERIAL NOT NULL,
    "dataCompra" TIMESTAMP(3) NOT NULL,
    "dataPagamento" TIMESTAMP(3),
    "descricao" TEXT NOT NULL,
    "fornecedor" TEXT,
    "notaFiscal" TEXT,
    "valorTotal" DECIMAL(12,2) NOT NULL,
    "formaPagamento" "FormaPagamentoDespesa" NOT NULL,
    "situacao" "SituacaoDespesa" NOT NULL DEFAULT 'PENDENTE',
    "categoria" "CategoriaDespesa" NOT NULL,
    "tipoCulturaServico" "TipoCulturaServicoDespesa" NOT NULL DEFAULT 'DESPESA_GERAL',
    "observacoes" TEXT,
    "safraId" INTEGER,
    "vencimento" TIMESTAMP(3),
    "quantidadeParcelas" INTEGER,
    "valorParcela" DECIMAL(12,2),
    "parcelasPagas" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdById" INTEGER,
    "updatedById" INTEGER,

    CONSTRAINT "Despesa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recebimento" (
    "id" SERIAL NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "clienteId" INTEGER NOT NULL,
    "servicoId" INTEGER,
    "safraId" INTEGER,
    "alqueiresColhidos" DECIMAL(12,2),
    "valorTotalServico" DECIMAL(12,2) NOT NULL,
    "valorRecebido" DECIMAL(12,2) NOT NULL,
    "formaRecebimento" "FormaRecebimento" NOT NULL,
    "contaBancariaDestino" TEXT,
    "situacao" "SituacaoRecebimentoFinanceiro" NOT NULL DEFAULT 'PENDENTE',
    "observacoes" TEXT,
    "culturaGrao" "TipoColheita",
    "quantidadeGrao" DECIMAL(12,3),
    "unidadeMedidaGrao" "UnidadeMedidaGrao",
    "localId" INTEGER,
    "dataRecebimentoGrao" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdById" INTEGER,
    "updatedById" INTEGER,

    CONSTRAINT "Recebimento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Manutencao" (
    "id" SERIAL NOT NULL,
    "data" TIMESTAMP(3) NOT NULL,
    "tipoManutencao" TEXT NOT NULL,
    "pecaServico" TEXT NOT NULL,
    "fornecedor" TEXT,
    "notaFiscal" TEXT,
    "valor" DECIMAL(12,2) NOT NULL,
    "observacoes" TEXT,
    "despesaId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "deletedAt" TIMESTAMP(3),
    "createdById" INTEGER,
    "updatedById" INTEGER,

    CONSTRAINT "Manutencao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Documento" (
    "id" SERIAL NOT NULL,
    "entidadeTipo" "EntidadeDocumento" NOT NULL,
    "entidadeId" INTEGER NOT NULL,
    "tipoDocumento" "TipoDocumento" NOT NULL,
    "nomeArquivo" TEXT NOT NULL,
    "caminhoArquivo" TEXT NOT NULL,
    "mimeType" TEXT,
    "tamanho" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deletedAt" TIMESTAMP(3),
    "createdById" INTEGER,

    CONSTRAINT "Documento_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Cliente_deletedAt_idx" ON "Cliente"("deletedAt");

-- CreateIndex
CREATE INDEX "Cliente_nome_idx" ON "Cliente"("nome");

-- CreateIndex
CREATE INDEX "Safra_deletedAt_idx" ON "Safra"("deletedAt");

-- CreateIndex
CREATE INDEX "LocalArmazenagem_deletedAt_idx" ON "LocalArmazenagem"("deletedAt");

-- CreateIndex
CREATE INDEX "MovimentacaoEstoque_localId_tipoGrao_idx" ON "MovimentacaoEstoque"("localId", "tipoGrao");

-- CreateIndex
CREATE INDEX "VendaGrao_deletedAt_idx" ON "VendaGrao"("deletedAt");

-- CreateIndex
CREATE INDEX "Servico_deletedAt_idx" ON "Servico"("deletedAt");

-- CreateIndex
CREATE INDEX "Servico_clienteId_idx" ON "Servico"("clienteId");

-- CreateIndex
CREATE INDEX "Servico_safraId_idx" ON "Servico"("safraId");

-- CreateIndex
CREATE INDEX "Despesa_deletedAt_idx" ON "Despesa"("deletedAt");

-- CreateIndex
CREATE INDEX "Despesa_safraId_idx" ON "Despesa"("safraId");

-- CreateIndex
CREATE INDEX "Despesa_categoria_idx" ON "Despesa"("categoria");

-- CreateIndex
CREATE INDEX "Recebimento_deletedAt_idx" ON "Recebimento"("deletedAt");

-- CreateIndex
CREATE INDEX "Recebimento_clienteId_idx" ON "Recebimento"("clienteId");

-- CreateIndex
CREATE INDEX "Recebimento_safraId_idx" ON "Recebimento"("safraId");

-- CreateIndex
CREATE UNIQUE INDEX "Manutencao_despesaId_key" ON "Manutencao"("despesaId");

-- CreateIndex
CREATE INDEX "Manutencao_deletedAt_idx" ON "Manutencao"("deletedAt");

-- CreateIndex
CREATE INDEX "Documento_entidadeTipo_entidadeId_idx" ON "Documento"("entidadeTipo", "entidadeId");

-- CreateIndex
CREATE INDEX "Documento_deletedAt_idx" ON "Documento"("deletedAt");

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Safra" ADD CONSTRAINT "Safra_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Safra" ADD CONSTRAINT "Safra_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LocalArmazenagem" ADD CONSTRAINT "LocalArmazenagem_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LocalArmazenagem" ADD CONSTRAINT "LocalArmazenagem_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimentacaoEstoque" ADD CONSTRAINT "MovimentacaoEstoque_localId_fkey" FOREIGN KEY ("localId") REFERENCES "LocalArmazenagem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MovimentacaoEstoque" ADD CONSTRAINT "MovimentacaoEstoque_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendaGrao" ADD CONSTRAINT "VendaGrao_localId_fkey" FOREIGN KEY ("localId") REFERENCES "LocalArmazenagem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendaGrao" ADD CONSTRAINT "VendaGrao_safraId_fkey" FOREIGN KEY ("safraId") REFERENCES "Safra"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendaGrao" ADD CONSTRAINT "VendaGrao_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VendaGrao" ADD CONSTRAINT "VendaGrao_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Servico" ADD CONSTRAINT "Servico_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Servico" ADD CONSTRAINT "Servico_safraId_fkey" FOREIGN KEY ("safraId") REFERENCES "Safra"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Servico" ADD CONSTRAINT "Servico_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Servico" ADD CONSTRAINT "Servico_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Despesa" ADD CONSTRAINT "Despesa_safraId_fkey" FOREIGN KEY ("safraId") REFERENCES "Safra"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Despesa" ADD CONSTRAINT "Despesa_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Despesa" ADD CONSTRAINT "Despesa_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recebimento" ADD CONSTRAINT "Recebimento_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recebimento" ADD CONSTRAINT "Recebimento_servicoId_fkey" FOREIGN KEY ("servicoId") REFERENCES "Servico"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recebimento" ADD CONSTRAINT "Recebimento_safraId_fkey" FOREIGN KEY ("safraId") REFERENCES "Safra"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recebimento" ADD CONSTRAINT "Recebimento_localId_fkey" FOREIGN KEY ("localId") REFERENCES "LocalArmazenagem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recebimento" ADD CONSTRAINT "Recebimento_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recebimento" ADD CONSTRAINT "Recebimento_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Manutencao" ADD CONSTRAINT "Manutencao_despesaId_fkey" FOREIGN KEY ("despesaId") REFERENCES "Despesa"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Manutencao" ADD CONSTRAINT "Manutencao_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Manutencao" ADD CONSTRAINT "Manutencao_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Documento" ADD CONSTRAINT "Documento_createdById_fkey" FOREIGN KEY ("createdById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
