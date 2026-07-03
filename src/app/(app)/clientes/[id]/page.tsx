import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Wallet } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede } from "@/lib/permisos";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Insignia } from "@/components/ui/Insignia";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { formatoMoneda } from "@/lib/moneda";
import { formatoFechaCorta, soloDia } from "@/lib/fechas";
import { estatusEfectivo } from "@/lib/pagos";
import { iaDisponible } from "@/lib/ia/cliente";
import { EncabezadoVenta } from "./_componentes/EncabezadoVenta";
import { PanelAsistenteIA } from "./_componentes/PanelAsistenteIA";
import { BloqueArchivos } from "./_componentes/BloqueArchivos";
import { BloqueLineaTiempo } from "./_componentes/BloqueLineaTiempo";
import { BloqueEstadoCartera } from "./_componentes/BloqueEstadoCartera";
import { BloqueEtiquetas } from "./_componentes/BloqueEtiquetas";
import { EstadoCarteraBadge } from "@/components/EstadoCarteraBadge";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cliente = await prisma.cliente.findUnique({ where: { id }, select: { nombreCompleto: true } });
  return { title: cliente?.nombreCompleto ?? "Cliente" };
}

const BADGE_ESTATUS_PAGO: Record<string, { texto: string; tone: "exito" | "advertencia" | "peligro" }> = {
  PAGADO: { texto: "Pagado", tone: "exito" },
  PENDIENTE: { texto: "Pendiente", tone: "advertencia" },
  VENCIDO: { texto: "Vencido", tone: "peligro" },
};

export default async function PaginaFichaCliente({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const [cliente, configuracion, motivos, plantillas, todasLasEtiquetas] = await Promise.all([
    prisma.cliente.findUnique({
      where: { id },
      include: {
        empresa: true,
        vendedor: { select: { nombre: true } },
        etapa: true,
        etiquetas: { include: { etiqueta: true } },
        archivos: { where: { eliminadoEn: null }, orderBy: { creadoEn: "desc" }, include: { subidoPor: { select: { nombre: true } } } },
        pagos: { where: { eliminadoEn: null }, orderBy: { creadoEn: "desc" } },
        interacciones: { orderBy: { fecha: "desc" }, include: { autor: { select: { nombre: true } } }, take: 100 },
        favoritoDe: { where: { usuarioId: sesion.user.id } },
      },
    }),
    obtenerConfiguracion(),
    prisma.motivoPerdida.findMany({ where: { archivado: false }, orderBy: { orden: "asc" } }),
    prisma.plantillaMensaje.findMany({
      where:
        sesion.user.rol === "ADMIN"
          ? {}
          : { OR: [{ esDelSistema: true }, { creadaPorId: sesion.user.id }] },
      orderBy: [{ esFavorita: "desc" }, { nombre: "asc" }],
    }),
    prisma.etiqueta.findMany({ orderBy: { nombre: "asc" } }),
  ]);

  if (!cliente || cliente.eliminadoEn) notFound();
  if (!puede(sesion.user, "ver", { vendedorId: cliente.vendedorId })) {
    redirect("/clientes");
  }
  const puedeEditar = puede(sesion.user, "editar", { vendedorId: cliente.vendedorId });

  const totalPagado = cliente.pagos
    .filter((p) => p.estatus === "PAGADO")
    .reduce((suma, p) => suma + p.monto, 0);
  const faltaPorCobrar = Math.max(0, cliente.valorEstimado - totalPagado);

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <Link href="/clientes" className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver a clientes
      </Link>

      <EncabezadoVenta
        cliente={cliente}
        esFavorito={cliente.favoritoDe.length > 0}
        mensajeTipo={configuracion.mensajeWhatsappTipo}
        umbralEstancamientoDias={configuracion.umbralEstancamientoDias}
        puedeEditar={puedeEditar}
        plantillas={plantillas}
      />

      <BloqueEtiquetas
        clienteId={cliente.id}
        etiquetasCliente={cliente.etiquetas.map((ce) => ce.etiqueta)}
        todasLasEtiquetas={todasLasEtiquetas}
        esAdmin={sesion.user.rol === "ADMIN"}
      />

      {puedeEditar && (
        <Tarjeta className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-sm text-texto-suave">Estado de cartera:</span>
            <EstadoCarteraBadge estado={cliente.estadoCartera} />
          </div>
          <BloqueEstadoCartera
            clienteId={cliente.id}
            nombreCliente={cliente.nombreCompleto}
            valorEstimado={cliente.valorEstimado}
            moneda={configuracion.moneda}
            estadoCartera={cliente.estadoCartera}
            motivos={motivos}
          />
        </Tarjeta>
      )}

      <PanelAsistenteIA
        clienteId={cliente.id}
        telefono={cliente.telefono}
        correo={cliente.correo}
        objecionPrincipal={cliente.objecionPrincipal}
        iaActiva={iaDisponible()}
        puedeEditar={puedeEditar}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Tarjeta>
          <h2 className="mb-3 text-lg font-semibold text-texto">Datos básicos</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Teléfono</dt>
              <dd className="text-texto">{cliente.telefonoDisplay}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Correo</dt>
              <dd className="text-texto">{cliente.correo ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Origen</dt>
              <dd className="text-texto">{cliente.origenCanal}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Etapa</dt>
              <dd className="text-texto">{cliente.etapa?.nombre ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Valor estimado</dt>
              <dd className="text-texto">{formatoMoneda(cliente.valorEstimado, configuracion.moneda)}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Vendedor dueño</dt>
              <dd className="text-texto">{cliente.vendedor.nombre}</dd>
            </div>
          </dl>
        </Tarjeta>

        <Tarjeta>
          <h2 className="mb-3 text-lg font-semibold text-texto">Datos del giro</h2>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Tipo de póliza</dt>
              <dd className="text-texto">{cliente.tipoPoliza ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Beneficiarios</dt>
              <dd className="text-texto">{cliente.beneficiarios ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Cumpleaños</dt>
              <dd className="text-texto">{cliente.fechaCumpleanos ? formatoFechaCorta(soloDia(cliente.fechaCumpleanos)) : "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Renovación</dt>
              <dd className="text-texto">{cliente.fechaRenovacion ? formatoFechaCorta(soloDia(cliente.fechaRenovacion)) : "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Zona</dt>
              <dd className="text-texto">{cliente.zonaUbicacion ?? "—"}</dd>
            </div>
          </dl>
        </Tarjeta>
      </div>

      {cliente.empresa && (
        <Tarjeta>
          <h2 className="mb-3 text-lg font-semibold text-texto">Empresa</h2>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Nombre</dt>
              <dd className="text-texto">{cliente.empresa.nombre}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Giro</dt>
              <dd className="text-texto">{cliente.empresa.giroIndustria ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">Sitio web</dt>
              <dd className="text-texto">{cliente.empresa.sitioWebORedes ?? "—"}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-texto-suave">RFC</dt>
              <dd className="text-texto">{cliente.empresa.rfc ?? "—"}</dd>
            </div>
          </dl>
        </Tarjeta>
      )}

      <Tarjeta>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-texto">Pagos</h2>
          {puedeEditar && (
            <Link
              href={`/pagos/nuevo?clienteId=${cliente.id}`}
              className="text-sm font-semibold text-marca hover:underline"
            >
              + Registrar pago
            </Link>
          )}
        </div>
        {cliente.pagos.length === 0 ? (
          <EstadoVacio icono={<Wallet />} titulo="Sin pagos registrados" descripcion="Cuando registres un cobro, aparecerá aquí con su monto, método y fecha." />
        ) : (
          <>
            <div className="mb-3 h-2 overflow-hidden rounded-full bg-borde">
              <div
                className="h-full bg-exito"
                style={{ width: `${cliente.valorEstimado > 0 ? Math.min(100, (totalPagado / cliente.valorEstimado) * 100) : 0}%` }}
              />
            </div>
            <p className="mb-3 text-sm text-texto-suave">
              Pagado {formatoMoneda(totalPagado, configuracion.moneda)} de {formatoMoneda(cliente.valorEstimado, configuracion.moneda)} — falta {formatoMoneda(faltaPorCobrar, configuracion.moneda)}
            </p>
            <ul className="divide-y divide-borde">
              {cliente.pagos.map((pago) => {
                const badge = BADGE_ESTATUS_PAGO[estatusEfectivo(pago)] ?? BADGE_ESTATUS_PAGO.PENDIENTE;
                return (
                  <li key={pago.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                    <span className="text-texto">
                      {formatoMoneda(pago.monto, configuracion.moneda)} · {pago.metodoTexto}
                    </span>
                    <span className="text-texto-suave">
                      {pago.fechaPago ? formatoFechaCorta(soloDia(pago.fechaPago)) : "Sin fecha"}
                    </span>
                    <Insignia tone={badge.tone}>{badge.texto}</Insignia>
                    <Link href={`/pagos/${pago.id}/recibo`} className="text-marca hover:underline">
                      Recibo
                    </Link>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </Tarjeta>

      <BloqueArchivos clienteId={cliente.id} archivos={cliente.archivos} puedeEditar={puedeEditar} />

      <BloqueLineaTiempo clienteId={cliente.id} interacciones={cliente.interacciones} puedeEditar={puedeEditar} />
    </div>
  );
}
