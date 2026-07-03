import type { Metadata } from "next";
import Link from "next/link";
import { Wallet, Receipt, Check, BadgeDollarSign } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { ClienteLink } from "@/components/ClienteLink";
import { Insignia } from "@/components/ui/Insignia";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { Boton } from "@/components/ui/Boton";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { Seleccion } from "@/components/ui/Campo";
import { ControlesPaginacion } from "@/components/listas/ControlesPaginacion";
import { formatoMoneda } from "@/lib/moneda";
import { formatoFechaCorta, soloDia } from "@/lib/fechas";
import { estatusEfectivo } from "@/lib/pagos";
import { marcarPagoPagado } from "@/app/acciones/pagos";
import { BotonEliminarPago } from "./_componentes/BotonEliminarPago";

export const metadata: Metadata = { title: "Pagos" };

const POR_PAGINA = 25;

const BADGE_ESTATUS: Record<string, { texto: string; tone: "exito" | "advertencia" | "peligro" }> = {
  PAGADO: { texto: "Pagado", tone: "exito" },
  PENDIENTE: { texto: "Pendiente", tone: "advertencia" },
  VENCIDO: { texto: "Vencido", tone: "peligro" },
};

const ORDENES = [
  { valor: "reciente", etiqueta: "Más reciente" },
  { valor: "monto", etiqueta: "Monto (mayor primero)" },
  { valor: "vencimiento", etiqueta: "Vencimiento (más urgente primero)" },
] as const;

export default async function PaginaPagos({
  searchParams,
}: {
  searchParams: Promise<{ estatus?: string; vendedor?: string; orden?: string; pagina?: string }>;
}) {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");
  const sp = await searchParams;
  const esAdmin = sesion.user.rol === "ADMIN";
  const pagina = Math.max(1, Number(sp.pagina) || 1);
  const orden = ORDENES.some((o) => o.valor === sp.orden) ? sp.orden! : "reciente";
  const ahora = new Date();

  const filtroCliente = { ...filtroPorRol(sesion.user), ...(esAdmin && sp.vendedor ? { vendedorId: sp.vendedor } : {}) };
  const filtroEstatus =
    sp.estatus === "VENCIDO"
      ? { estatus: "PENDIENTE", fechaVencimiento: { lt: ahora } }
      : sp.estatus === "PENDIENTE"
        ? { estatus: "PENDIENTE", OR: [{ fechaVencimiento: null }, { fechaVencimiento: { gte: ahora } }] }
        : sp.estatus === "PAGADO"
          ? { estatus: "PAGADO" }
          : {};

  const filtroLista = { eliminadoEn: null, cliente: filtroCliente, ...filtroEstatus };
  const ordenPrisma =
    orden === "monto"
      ? { monto: "desc" as const }
      : orden === "vencimiento"
        ? { fechaVencimiento: "asc" as const }
        : { creadoEn: "desc" as const };

  const [pagosLista, total, todosParaStats, configuracion, vendedores] = await Promise.all([
    prisma.pago.findMany({
      where: filtroLista,
      include: { cliente: { select: { id: true, nombreCompleto: true } } },
      orderBy: ordenPrisma,
      skip: (pagina - 1) * POR_PAGINA,
      take: POR_PAGINA,
    }),
    prisma.pago.count({ where: filtroLista }),
    prisma.pago.findMany({
      where: { eliminadoEn: null, cliente: filtroPorRol(sesion.user) },
      select: { monto: true, estatus: true, fechaPago: true, fechaVencimiento: true },
    }),
    obtenerConfiguracion(),
    esAdmin ? prisma.usuario.findMany({ where: { activo: true, eliminadoEn: null }, orderBy: { nombre: "asc" } }) : Promise.resolve(undefined),
  ]);

  const pagosFiltrados = pagosLista.map((p) => ({ ...p, estatusMostrado: estatusEfectivo(p) }));

  const inicioMes = new Date();
  inicioMes.setDate(1);
  inicioMes.setHours(0, 0, 0, 0);
  const statsConEstatus = todosParaStats.map((p) => ({ ...p, estatusMostrado: estatusEfectivo(p) }));
  const cobradoMes = statsConEstatus
    .filter((p) => p.estatusMostrado === "PAGADO" && p.fechaPago && soloDia(p.fechaPago) >= inicioMes)
    .reduce((s, p) => s + p.monto, 0);
  const totalPendiente = statsConEstatus
    .filter((p) => p.estatusMostrado === "PENDIENTE")
    .reduce((s, p) => s + p.monto, 0);
  const totalVencido = statsConEstatus
    .filter((p) => p.estatusMostrado === "VENCIDO")
    .reduce((s, p) => s + p.monto, 0);

  const spPlano: Record<string, string | undefined> = { estatus: sp.estatus, vendedor: sp.vendedor, orden: sp.orden };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-texto">Pagos</h1>
          <p className="text-texto-suave">Lo que cobraste y lo que falta</p>
        </div>
        <Link href="/pagos/nuevo">
          <Boton iconoIzquierda={<BadgeDollarSign className="size-4" />}>Registrar pago</Boton>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Tarjeta>
          <p className="text-sm text-texto-suave">Cobrado este mes</p>
          <p className="text-2xl font-bold text-exito">{formatoMoneda(cobradoMes, configuracion.moneda)}</p>
        </Tarjeta>
        <Tarjeta>
          <p className="text-sm text-texto-suave">Pendiente por cobrar</p>
          <p className="text-2xl font-bold text-advertencia">{formatoMoneda(totalPendiente, configuracion.moneda)}</p>
        </Tarjeta>
        <Tarjeta>
          <p className="flex items-center gap-1 text-sm text-texto-suave">
            Vencido
            <InfoTooltip>Ya te dijeron que sí pero no han pagado. Cobrar esto es la venta más fácil.</InfoTooltip>
          </p>
          <p className="text-2xl font-bold text-peligro">{formatoMoneda(totalVencido, configuracion.moneda)}</p>
        </Tarjeta>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {["", "PENDIENTE", "VENCIDO", "PAGADO"].map((valor) => (
            <Link
              key={valor || "todos"}
              href={valor ? `/pagos?estatus=${valor}` : "/pagos"}
              className={`rounded-full border px-3 py-1.5 text-sm font-medium ${
                (sp.estatus ?? "") === valor
                  ? "border-marca bg-marca/15 text-texto"
                  : "border-borde-fuerte text-texto-suave hover:bg-borde/40"
              }`}
            >
              {valor ? BADGE_ESTATUS[valor].texto : "Todos"}
            </Link>
          ))}
        </div>
        <form action="/pagos" className="flex flex-wrap items-center gap-2">
          {sp.estatus && <input type="hidden" name="estatus" value={sp.estatus} />}
          {esAdmin && (
            <Seleccion name="vendedor" defaultValue={sp.vendedor ?? ""} className="py-1.5 text-sm">
              <option value="">Cualquier vendedor</option>
              {vendedores?.map((v) => (
                <option key={v.id} value={v.id}>{v.nombre}</option>
              ))}
            </Seleccion>
          )}
          <Seleccion name="orden" defaultValue={orden} className="py-1.5 text-sm">
            {ORDENES.map((o) => (
              <option key={o.valor} value={o.valor}>{o.etiqueta}</option>
            ))}
          </Seleccion>
          <Boton type="submit" variante="secundario" tamano="sm">Aplicar</Boton>
        </form>
      </div>

      {pagosFiltrados.length === 0 ? (
        <EstadoVacio icono={<Wallet />} titulo="Ningún pago con estos filtros" descripcion="Prueba quitar alguno, o registra un cobro con el botón de arriba." />
      ) : (
        <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
          {pagosFiltrados.map((pago) => {
            const badge = BADGE_ESTATUS[pago.estatusMostrado];
            return (
              <li key={pago.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5">
                <span className="w-14 shrink-0 text-sm text-texto-suave">#{pago.folio}</span>
                <div className="min-w-40 flex-1">
                  <ClienteLink id={pago.cliente.id} nombre={pago.cliente.nombreCompleto} />
                  <p className="text-sm text-texto-suave">{pago.concepto ?? pago.metodoTexto}</p>
                </div>
                <span className="font-semibold text-texto">{formatoMoneda(pago.monto, configuracion.moneda)}</span>
                <span className="text-sm text-texto-suave">
                  {pago.fechaPago
                    ? formatoFechaCorta(soloDia(pago.fechaPago))
                    : pago.fechaVencimiento
                      ? `Vence ${formatoFechaCorta(soloDia(pago.fechaVencimiento))}`
                      : "Sin fecha"}
                </span>
                <Insignia tone={badge.tone}>{badge.texto}</Insignia>
                <div className="flex gap-1.5">
                  {pago.estatusMostrado !== "PAGADO" && (
                    <form action={marcarPagoPagado.bind(null, pago.id)}>
                      <button
                        type="submit"
                        title="Marcar como pagado"
                        aria-label="Marcar como pagado"
                        className="area-toque flex items-center justify-center rounded-lg text-texto-suave hover:bg-exito/10 hover:text-exito cursor-pointer"
                      >
                        <Check className="size-4" aria-hidden="true" />
                      </button>
                    </form>
                  )}
                  <Link
                    href={`/pagos/${pago.id}/recibo`}
                    title="Generar recibo"
                    aria-label="Generar recibo"
                    className="area-toque flex items-center justify-center rounded-lg text-texto-suave hover:bg-borde/40 hover:text-texto"
                  >
                    <Receipt className="size-4" aria-hidden="true" />
                  </Link>
                  <BotonEliminarPago pagoId={pago.id} />
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <ControlesPaginacion basePath="/pagos" searchParams={spPlano} pagina={pagina} porPagina={POR_PAGINA} total={total} />
    </div>
  );
}
