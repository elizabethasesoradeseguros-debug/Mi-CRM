-- AlterTable
ALTER TABLE "Pago" ADD COLUMN     "polizaId" TEXT;

-- CreateTable
CREATE TABLE "Aseguradora" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Aseguradora_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReglaComision" (
    "id" TEXT NOT NULL,
    "aseguradoraId" TEXT NOT NULL,
    "tipoSeguro" TEXT NOT NULL,
    "porcentaje" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "ReglaComision_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Poliza" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "aseguradoraId" TEXT NOT NULL,
    "numeroPoliza" TEXT NOT NULL,
    "tipoSeguro" TEXT NOT NULL,
    "primaTotal" DOUBLE PRECISION NOT NULL,
    "formaPago" TEXT NOT NULL,
    "comisionPorcentaje" DOUBLE PRECISION,
    "comisionMonto" DOUBLE PRECISION,
    "fechaInicio" TIMESTAMP(3) NOT NULL,
    "fechaVencimiento" TIMESTAMP(3) NOT NULL,
    "estatus" TEXT NOT NULL DEFAULT 'VIGENTE',
    "archivoId" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "eliminadoEn" TIMESTAMP(3),

    CONSTRAINT "Poliza_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Aseguradora_nombre_key" ON "Aseguradora"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "ReglaComision_aseguradoraId_tipoSeguro_key" ON "ReglaComision"("aseguradoraId", "tipoSeguro");

-- CreateIndex
CREATE INDEX "Poliza_clienteId_idx" ON "Poliza"("clienteId");

-- CreateIndex
CREATE INDEX "Poliza_estatus_idx" ON "Poliza"("estatus");

-- CreateIndex
CREATE INDEX "Poliza_fechaVencimiento_idx" ON "Poliza"("fechaVencimiento");

-- AddForeignKey
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_polizaId_fkey" FOREIGN KEY ("polizaId") REFERENCES "Poliza"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReglaComision" ADD CONSTRAINT "ReglaComision_aseguradoraId_fkey" FOREIGN KEY ("aseguradoraId") REFERENCES "Aseguradora"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Poliza" ADD CONSTRAINT "Poliza_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Poliza" ADD CONSTRAINT "Poliza_aseguradoraId_fkey" FOREIGN KEY ("aseguradoraId") REFERENCES "Aseguradora"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Poliza" ADD CONSTRAINT "Poliza_archivoId_fkey" FOREIGN KEY ("archivoId") REFERENCES "Archivo"("id") ON DELETE SET NULL ON UPDATE CASCADE;
