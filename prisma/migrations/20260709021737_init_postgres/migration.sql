-- CreateTable
CREATE TABLE "Usuario" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "contrasenaHash" TEXT NOT NULL,
    "rol" TEXT NOT NULL DEFAULT 'VENDEDOR',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "avatarColor" TEXT NOT NULL DEFAULT '#e8b763',
    "temaPreferido" TEXT NOT NULL DEFAULT 'automatico',
    "densidadVista" TEXT NOT NULL DEFAULT 'comoda',
    "onboardingCompletado" BOOLEAN NOT NULL DEFAULT false,
    "onboardingOmitido" BOOLEAN NOT NULL DEFAULT false,
    "metaMensualMonto" DOUBLE PRECISION,
    "metaMensualClientes" INTEGER,
    "comisionPorcentaje" DOUBLE PRECISION,
    "ligaAgendaSlug" TEXT,
    "ligaAgendaActiva" BOOLEAN NOT NULL DEFAULT true,
    "debeCambiarContrasena" BOOLEAN NOT NULL DEFAULT false,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "eliminadoEn" TIMESTAMP(3),

    CONSTRAINT "Usuario_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ConfiguracionNegocio" (
    "id" TEXT NOT NULL,
    "nombreNegocio" TEXT NOT NULL DEFAULT 'Mi negocio',
    "giroIndustria" TEXT NOT NULL DEFAULT 'Seguros y asesoría financiera',
    "colorMarca" TEXT NOT NULL DEFAULT '#e8b763',
    "logoUrl" TEXT,
    "moneda" TEXT NOT NULL DEFAULT 'MXN',
    "husoHorario" TEXT NOT NULL DEFAULT 'America/Mexico_City',
    "horarioInicio" TEXT NOT NULL DEFAULT '09:00',
    "horarioFin" TEXT NOT NULL DEFAULT '18:00',
    "duracionCitaMinutos" INTEGER NOT NULL DEFAULT 45,
    "metaMensualMonto" DOUBLE PRECISION NOT NULL DEFAULT 500000,
    "metaMensualClientes" INTEGER NOT NULL DEFAULT 10,
    "umbralEstancamientoDias" INTEGER NOT NULL DEFAULT 7,
    "mensajeWhatsappTipo" TEXT NOT NULL DEFAULT 'Hola {nombre}, gracias por tu interés. ¿Te late si agendamos una llamada para platicarte cómo te puedo ayudar?',
    "comisionGlobalPorcentaje" DOUBLE PRECISION,
    "whatsappNegocio" TEXT,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ConfiguracionNegocio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EtapaEmbudo" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "orden" INTEGER NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#6366f1',
    "archivada" BOOLEAN NOT NULL DEFAULT false,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EtapaEmbudo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MotivoPerdida" (
    "id" TEXT NOT NULL,
    "texto" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "archivado" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "MotivoPerdida_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MetodoPago" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "orden" INTEGER NOT NULL DEFAULT 0,
    "archivado" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "MetodoPago_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Empresa" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "giroIndustria" TEXT,
    "sitioWebORedes" TEXT,
    "direccion" TEXT,
    "tamanoEmpleados" TEXT,
    "rfc" TEXT,
    "notas" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "eliminadoEn" TIMESTAMP(3),

    CONSTRAINT "Empresa_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cliente" (
    "id" TEXT NOT NULL,
    "nombreCompleto" TEXT NOT NULL,
    "telefono" TEXT NOT NULL,
    "telefonoDisplay" TEXT NOT NULL,
    "correo" TEXT,
    "puestoCargo" TEXT,
    "origenCanal" TEXT NOT NULL DEFAULT 'Manual',
    "utmCanal" TEXT,
    "estadoCartera" TEXT NOT NULL DEFAULT 'ACTIVO',
    "etapaId" TEXT,
    "etapaCambiadaEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "valorEstimado" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "temperatura" TEXT NOT NULL DEFAULT 'TIBIO',
    "objecionPrincipal" TEXT,
    "proximaAccion" TEXT,
    "proximaAccionFecha" TIMESTAMP(3),
    "fechaUltimoContacto" TIMESTAMP(3),
    "motivoPerdidaId" TEXT,
    "motivoPerdidaTexto" TEXT,
    "estadoAnterior" TEXT,
    "tipoPoliza" TEXT,
    "beneficiarios" TEXT,
    "fechaCumpleanos" TIMESTAMP(3),
    "fechaRenovacion" TIMESTAMP(3),
    "presupuesto" DOUBLE PRECISION,
    "vehiculoModelo" TEXT,
    "documentosRecibidos" TEXT,
    "zonaUbicacion" TEXT,
    "ultimaCompra" TIMESTAMP(3),
    "deteccionNecesidades" TEXT,
    "notasGenerales" TEXT,
    "empresaId" TEXT,
    "vendedorId" TEXT NOT NULL,
    "duplicadoDeId" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "eliminadoEn" TIMESTAMP(3),

    CONSTRAINT "Cliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Etiqueta" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#e8b763',
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Etiqueta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClienteEtiqueta" (
    "clienteId" TEXT NOT NULL,
    "etiquetaId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClienteEtiqueta_pkey" PRIMARY KEY ("clienteId","etiquetaId")
);

-- CreateTable
CREATE TABLE "ClienteFavorito" (
    "usuarioId" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClienteFavorito_pkey" PRIMARY KEY ("usuarioId","clienteId")
);

-- CreateTable
CREATE TABLE "Cita" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT,
    "nombreInvitado" TEXT,
    "telefonoInvitado" TEXT,
    "correoInvitado" TEXT,
    "vendedorId" TEXT NOT NULL,
    "titulo" TEXT NOT NULL DEFAULT 'Llamada de asesoría',
    "inicio" TIMESTAMP(3) NOT NULL,
    "fin" TIMESTAMP(3) NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'PROGRAMADA',
    "origen" TEXT NOT NULL DEFAULT 'Manual',
    "googleEventId" TEXT,
    "googleMeetUrl" TEXT,
    "notas" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "eliminadoEn" TIMESTAMP(3),

    CONSTRAINT "Cita_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GoogleConexion" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "accessToken" TEXT NOT NULL,
    "refreshToken" TEXT NOT NULL,
    "expiraEn" TIMESTAMP(3) NOT NULL,
    "correoGoogle" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GoogleConexion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Pago" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "folio" INTEGER NOT NULL,
    "monto" DOUBLE PRECISION NOT NULL,
    "metodoId" TEXT,
    "metodoTexto" TEXT NOT NULL,
    "estatus" TEXT NOT NULL DEFAULT 'PENDIENTE',
    "concepto" TEXT,
    "fechaPago" TIMESTAMP(3),
    "fechaVencimiento" TIMESTAMP(3),
    "registradoPorId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,
    "eliminadoEn" TIMESTAMP(3),

    CONSTRAINT "Pago_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Archivo" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "nombreArchivo" TEXT NOT NULL,
    "etiqueta" TEXT NOT NULL DEFAULT 'OTRO',
    "tipoMime" TEXT NOT NULL,
    "tamanoBytes" INTEGER NOT NULL,
    "datosBase64" TEXT,
    "urlExterna" TEXT,
    "subidoPorId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "eliminadoEn" TIMESTAMP(3),

    CONSTRAINT "Archivo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InteraccionTimeline" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "tipo" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "fecha" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "autorId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InteraccionTimeline_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlantillaMensaje" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "canal" TEXT NOT NULL DEFAULT 'WHATSAPP',
    "categoria" TEXT NOT NULL,
    "asunto" TEXT,
    "cuerpo" TEXT NOT NULL,
    "esFavorita" BOOLEAN NOT NULL DEFAULT false,
    "esDelSistema" BOOLEAN NOT NULL DEFAULT false,
    "creadaPorId" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlantillaMensaje_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recordatorio" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "clienteId" TEXT,
    "texto" TEXT NOT NULL,
    "fechaHora" TIMESTAMP(3) NOT NULL,
    "completado" BOOLEAN NOT NULL DEFAULT false,
    "pospuestoHasta" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Recordatorio_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VistaGuardada" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "pantalla" TEXT NOT NULL,
    "filtrosJson" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VistaGuardada_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ColumnasPreferencia" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT NOT NULL,
    "pantalla" TEXT NOT NULL,
    "columnasJson" TEXT NOT NULL,

    CONSTRAINT "ColumnasPreferencia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReasignacionCliente" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "desdeId" TEXT,
    "haciaId" TEXT NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ReasignacionCliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RegistroAuditoria" (
    "id" TEXT NOT NULL,
    "usuarioId" TEXT,
    "accion" TEXT NOT NULL,
    "entidadTipo" TEXT NOT NULL,
    "entidadId" TEXT,
    "detalle" TEXT,
    "ip" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RegistroAuditoria_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IntentoLogin" (
    "id" TEXT NOT NULL,
    "correo" TEXT NOT NULL,
    "ip" TEXT,
    "exitoso" BOOLEAN NOT NULL,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IntentoLogin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_correo_key" ON "Usuario"("correo");

-- CreateIndex
CREATE UNIQUE INDEX "Usuario_ligaAgendaSlug_key" ON "Usuario"("ligaAgendaSlug");

-- CreateIndex
CREATE INDEX "Usuario_correo_idx" ON "Usuario"("correo");

-- CreateIndex
CREATE INDEX "Usuario_rol_idx" ON "Usuario"("rol");

-- CreateIndex
CREATE INDEX "Usuario_eliminadoEn_idx" ON "Usuario"("eliminadoEn");

-- CreateIndex
CREATE INDEX "EtapaEmbudo_orden_idx" ON "EtapaEmbudo"("orden");

-- CreateIndex
CREATE INDEX "Empresa_nombre_idx" ON "Empresa"("nombre");

-- CreateIndex
CREATE INDEX "Cliente_vendedorId_idx" ON "Cliente"("vendedorId");

-- CreateIndex
CREATE INDEX "Cliente_estadoCartera_idx" ON "Cliente"("estadoCartera");

-- CreateIndex
CREATE INDEX "Cliente_etapaId_idx" ON "Cliente"("etapaId");

-- CreateIndex
CREATE INDEX "Cliente_temperatura_idx" ON "Cliente"("temperatura");

-- CreateIndex
CREATE INDEX "Cliente_origenCanal_idx" ON "Cliente"("origenCanal");

-- CreateIndex
CREATE INDEX "Cliente_nombreCompleto_idx" ON "Cliente"("nombreCompleto");

-- CreateIndex
CREATE INDEX "Cliente_telefono_idx" ON "Cliente"("telefono");

-- CreateIndex
CREATE INDEX "Cliente_correo_idx" ON "Cliente"("correo");

-- CreateIndex
CREATE INDEX "Cliente_proximaAccionFecha_idx" ON "Cliente"("proximaAccionFecha");

-- CreateIndex
CREATE INDEX "Cliente_eliminadoEn_idx" ON "Cliente"("eliminadoEn");

-- CreateIndex
CREATE INDEX "Cliente_empresaId_idx" ON "Cliente"("empresaId");

-- CreateIndex
CREATE UNIQUE INDEX "Etiqueta_nombre_key" ON "Etiqueta"("nombre");

-- CreateIndex
CREATE INDEX "ClienteEtiqueta_etiquetaId_idx" ON "ClienteEtiqueta"("etiquetaId");

-- CreateIndex
CREATE INDEX "ClienteFavorito_clienteId_idx" ON "ClienteFavorito"("clienteId");

-- CreateIndex
CREATE INDEX "Cita_vendedorId_idx" ON "Cita"("vendedorId");

-- CreateIndex
CREATE INDEX "Cita_clienteId_idx" ON "Cita"("clienteId");

-- CreateIndex
CREATE INDEX "Cita_inicio_idx" ON "Cita"("inicio");

-- CreateIndex
CREATE INDEX "Cita_eliminadoEn_idx" ON "Cita"("eliminadoEn");

-- CreateIndex
CREATE UNIQUE INDEX "GoogleConexion_usuarioId_key" ON "GoogleConexion"("usuarioId");

-- CreateIndex
CREATE INDEX "Pago_clienteId_idx" ON "Pago"("clienteId");

-- CreateIndex
CREATE INDEX "Pago_estatus_idx" ON "Pago"("estatus");

-- CreateIndex
CREATE INDEX "Pago_fechaPago_idx" ON "Pago"("fechaPago");

-- CreateIndex
CREATE INDEX "Pago_fechaVencimiento_idx" ON "Pago"("fechaVencimiento");

-- CreateIndex
CREATE INDEX "Pago_eliminadoEn_idx" ON "Pago"("eliminadoEn");

-- CreateIndex
CREATE INDEX "Archivo_clienteId_idx" ON "Archivo"("clienteId");

-- CreateIndex
CREATE INDEX "Archivo_eliminadoEn_idx" ON "Archivo"("eliminadoEn");

-- CreateIndex
CREATE INDEX "InteraccionTimeline_clienteId_idx" ON "InteraccionTimeline"("clienteId");

-- CreateIndex
CREATE INDEX "InteraccionTimeline_fecha_idx" ON "InteraccionTimeline"("fecha");

-- CreateIndex
CREATE INDEX "PlantillaMensaje_categoria_idx" ON "PlantillaMensaje"("categoria");

-- CreateIndex
CREATE INDEX "Recordatorio_usuarioId_idx" ON "Recordatorio"("usuarioId");

-- CreateIndex
CREATE INDEX "Recordatorio_fechaHora_idx" ON "Recordatorio"("fechaHora");

-- CreateIndex
CREATE INDEX "VistaGuardada_usuarioId_pantalla_idx" ON "VistaGuardada"("usuarioId", "pantalla");

-- CreateIndex
CREATE UNIQUE INDEX "ColumnasPreferencia_usuarioId_pantalla_key" ON "ColumnasPreferencia"("usuarioId", "pantalla");

-- CreateIndex
CREATE INDEX "ReasignacionCliente_clienteId_idx" ON "ReasignacionCliente"("clienteId");

-- CreateIndex
CREATE INDEX "RegistroAuditoria_usuarioId_idx" ON "RegistroAuditoria"("usuarioId");

-- CreateIndex
CREATE INDEX "RegistroAuditoria_entidadTipo_entidadId_idx" ON "RegistroAuditoria"("entidadTipo", "entidadId");

-- CreateIndex
CREATE INDEX "RegistroAuditoria_creadoEn_idx" ON "RegistroAuditoria"("creadoEn");

-- CreateIndex
CREATE INDEX "IntentoLogin_correo_creadoEn_idx" ON "IntentoLogin"("correo", "creadoEn");

-- CreateIndex
CREATE INDEX "IntentoLogin_ip_creadoEn_idx" ON "IntentoLogin"("ip", "creadoEn");

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_etapaId_fkey" FOREIGN KEY ("etapaId") REFERENCES "EtapaEmbudo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_motivoPerdidaId_fkey" FOREIGN KEY ("motivoPerdidaId") REFERENCES "MotivoPerdida"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_empresaId_fkey" FOREIGN KEY ("empresaId") REFERENCES "Empresa"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_vendedorId_fkey" FOREIGN KEY ("vendedorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_duplicadoDeId_fkey" FOREIGN KEY ("duplicadoDeId") REFERENCES "Cliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClienteEtiqueta" ADD CONSTRAINT "ClienteEtiqueta_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClienteEtiqueta" ADD CONSTRAINT "ClienteEtiqueta_etiquetaId_fkey" FOREIGN KEY ("etiquetaId") REFERENCES "Etiqueta"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClienteFavorito" ADD CONSTRAINT "ClienteFavorito_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ClienteFavorito" ADD CONSTRAINT "ClienteFavorito_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cita" ADD CONSTRAINT "Cita_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cita" ADD CONSTRAINT "Cita_vendedorId_fkey" FOREIGN KEY ("vendedorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GoogleConexion" ADD CONSTRAINT "GoogleConexion_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_metodoId_fkey" FOREIGN KEY ("metodoId") REFERENCES "MetodoPago"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Pago" ADD CONSTRAINT "Pago_registradoPorId_fkey" FOREIGN KEY ("registradoPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Archivo" ADD CONSTRAINT "Archivo_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Archivo" ADD CONSTRAINT "Archivo_subidoPorId_fkey" FOREIGN KEY ("subidoPorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InteraccionTimeline" ADD CONSTRAINT "InteraccionTimeline_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InteraccionTimeline" ADD CONSTRAINT "InteraccionTimeline_autorId_fkey" FOREIGN KEY ("autorId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlantillaMensaje" ADD CONSTRAINT "PlantillaMensaje_creadaPorId_fkey" FOREIGN KEY ("creadaPorId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recordatorio" ADD CONSTRAINT "Recordatorio_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recordatorio" ADD CONSTRAINT "Recordatorio_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VistaGuardada" ADD CONSTRAINT "VistaGuardada_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ColumnasPreferencia" ADD CONSTRAINT "ColumnasPreferencia_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReasignacionCliente" ADD CONSTRAINT "ReasignacionCliente_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReasignacionCliente" ADD CONSTRAINT "ReasignacionCliente_desdeId_fkey" FOREIGN KEY ("desdeId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReasignacionCliente" ADD CONSTRAINT "ReasignacionCliente_haciaId_fkey" FOREIGN KEY ("haciaId") REFERENCES "Usuario"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RegistroAuditoria" ADD CONSTRAINT "RegistroAuditoria_usuarioId_fkey" FOREIGN KEY ("usuarioId") REFERENCES "Usuario"("id") ON DELETE SET NULL ON UPDATE CASCADE;
