-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Cliente" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nombreCompleto" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "telefonoDisplay" TEXT NOT NULL,
    "correo" TEXT,
    "puestoCargo" TEXT,
    "origenCanal" TEXT NOT NULL DEFAULT 'Manual',
    "utmCanal" TEXT,
    "estadoCartera" TEXT NOT NULL DEFAULT 'ACTIVO',
    "etapaId" TEXT,
    "etapaCambiadaEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "valorEstimado" REAL NOT NULL DEFAULT 0,
    "temperatura" TEXT NOT NULL DEFAULT 'TIBIO',
    "objecionPrincipal" TEXT,
    "proximaAccion" TEXT,
    "proximaAccionFecha" DATETIME,
    "fechaUltimoContacto" DATETIME,
    "motivoPerdidaId" TEXT,
    "motivoPerdidaTexto" TEXT,
    "estadoAnterior" TEXT,
    "tipoPoliza" TEXT,
    "beneficiarios" TEXT,
    "fechaCumpleanos" DATETIME,
    "fechaRenovacion" DATETIME,
    "presupuesto" REAL,
    "vehiculoModelo" TEXT,
    "documentosRecibidos" TEXT,
    "zonaUbicacion" TEXT,
    "ultimaCompra" DATETIME,
    "deteccionNecesidades" TEXT,
    "notasGenerales" TEXT,
    "empresaId" TEXT,
    "vendedorId" TEXT NOT NULL,
    "duplicadoDeId" TEXT,
    "creadoEn" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" DATETIME NOT NULL,
    "eliminadoEn" DATETIME,
    CONSTRAINT "Cliente_etapaId_fkey" FOREIGN KEY ("etapaId") REFERENCES "EtapaEmbudo" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Cliente_motivoPerdidaId_fkey" FOREIGN KEY ("motivoPerdidaId") REFERENCES "MotivoPerdida" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Cliente_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "Cliente_vendedorId_fkey" FOREIGN KEY ("vendedorId") REFERENCES "Usuario" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Cliente_duplicadoDeId_fkey" FOREIGN KEY ("duplicadoDeId") REFERENCES "Cliente" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_Cliente" ("actualizadoEn", "beneficiarios", "correo", "creadoEn", "deteccionNecesidades", "documentosRecibidos", "duplicadoDeId", "eliminadoEn", "empresaId", "estadoAnterior", "estadoCartera", "etapaId", "fechaCumpleanos", "fechaRenovacion", "fechaUltimoContacto", "id", "motivoPerdidaId", "motivoPerdidaTexto", "nombreCompleto", "notasGenerales", "objecionPrincipal", "origenCanal", "presupuesto", "proximaAccion", "proximaAccionFecha", "puestoCargo", "telefono", "telefonoDisplay", "temperatura", "tipoPoliza", "ultimaCompra", "utmCanal", "valorEstimado", "vehiculoModelo", "vendedorId", "zonaUbicacion") SELECT "actualizadoEn", "beneficiarios", "correo", "creadoEn", "deteccionNecesidades", "documentosRecibidos", "duplicadoDeId", "eliminadoEn", "empresaId", "estadoAnterior", "estadoCartera", "etapaId", "fechaCumpleanos", "fechaRenovacion", "fechaUltimoContacto", "id", "motivoPerdidaId", "motivoPerdidaTexto", "nombreCompleto", "notasGenerales", "objecionPrincipal", "origenCanal", "presupuesto", "proximaAccion", "proximaAccionFecha", "puestoCargo", "telefono", "telefonoDisplay", "temperatura", "tipoPoliza", "ultimaCompra", "utmCanal", "valorEstimado", "vehiculoModelo", "vendedorId", "zonaUbicacion" FROM "Cliente";
DROP TABLE "Cliente";
ALTER TABLE "new_Cliente" RENAME TO "Cliente";
CREATE INDEX "Cliente_vendedorId_idx" ON "Cliente"("vendedorId");
CREATE INDEX "Cliente_estadoCartera_idx" ON "Cliente"("estadoCartera");
CREATE INDEX "Cliente_etapaId_idx" ON "Cliente"("etapaId");
CREATE INDEX "Cliente_temperatura_idx" ON "Cliente"("temperatura");
CREATE INDEX "Cliente_origenCanal_idx" ON "Cliente"("origenCanal");
CREATE INDEX "Cliente_nombreCompleto_idx" ON "Cliente"("nombreCompleto");
CREATE INDEX "Cliente_telefono_idx" ON "Cliente"("telefono");
CREATE INDEX "Cliente_correo_idx" ON "Cliente"("correo");
CREATE INDEX "Cliente_proximaAccionFecha_idx" ON "Cliente"("proximaAccionFecha");
CREATE INDEX "Cliente_eliminadoEn_idx" ON "Cliente"("eliminadoEn");
CREATE INDEX "Cliente_empresaId_idx" ON "Cliente"("empresaId");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
