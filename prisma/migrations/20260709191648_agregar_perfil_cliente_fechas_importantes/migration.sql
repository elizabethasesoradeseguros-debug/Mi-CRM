-- CreateTable
CREATE TABLE "PerfilCliente" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "familia" TEXT,
    "gustosPasatiempos" TEXT,
    "preocupaciones" TEXT,
    "metasVida" TEXT,
    "propositoVida" TEXT,
    "notasAdicionales" TEXT,
    "guiaCompartida" TEXT,
    "guiaGeneradaEn" TIMESTAMP(3),
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PerfilCliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FechaImportante" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "nombrePersona" TEXT,
    "fecha" TIMESTAMP(3) NOT NULL,
    "notas" TEXT,

    CONSTRAINT "FechaImportante_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PerfilCliente_clienteId_key" ON "PerfilCliente"("clienteId");

-- CreateIndex
CREATE INDEX "FechaImportante_clienteId_idx" ON "FechaImportante"("clienteId");

-- CreateIndex
CREATE INDEX "FechaImportante_fecha_idx" ON "FechaImportante"("fecha");

-- AddForeignKey
ALTER TABLE "PerfilCliente" ADD CONSTRAINT "PerfilCliente_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "FechaImportante" ADD CONSTRAINT "FechaImportante_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
