import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, ScrollText } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { obtenerAvancePorVendedor } from "@/lib/metas";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Seleccion, Entrada } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { formatoHumano } from "@/lib/fechas";
import { formatoMoneda } from "@/lib/moneda";
import { SemaforoAvance } from "./_componentes/SemaforoAvance";

export const metadata: Metadata = { title: "Actividad del equipo" };

function frasePorAccion(entrada: { accion: string; detalle: string | null; usuarioNombre: string }): string {
  const detalle = entrada.detalle ?? entrada.accion;
  const conMinuscula = detalle.charAt(0).toLowerCase() + detalle.slice(1);
  return `${entrada.usuarioNombre} ${conMinuscula}`;
}

export default async function PaginaActividad({
  searchParams,
}: {
  searchParams: Promise<{ usuarioId?: string; desde?: string; hasta?: string }>;
}) {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");
  if (sesion.user.rol !== "ADMIN") redirect("/tablero");

  const { usuarioId, desde, hasta } = await searchParams;

  const [usuarios, configuracion, avance] = await Promise.all([
    prisma.usuario.findMany({ where: { eliminadoEn: null }, orderBy: { nombre: "asc" } }),
    obtenerConfiguracion(),
    obtenerAvancePorVendedor(),
  ]);

  const bitacora = await prisma.registroAuditoria.findMany({
    where: {
      ...(usuarioId ? { usuarioId } : {}),
      ...(desde || hasta
        ? {
            creadoEn: {
              ...(desde ? { gte: new Date(`${desde}T00:00:00`) } : {}),
              ...(hasta ? { lte: new Date(`${hasta}T23:59:59`) } : {}),
            },
          }
        : {}),
    },
    include: { usuario: { select: { nombre: true } } },
    orderBy: { creadoEn: "desc" },
    take: 100,
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver al panel admin
      </Link>

      <div>
        <h1 className="text-2xl font-semibold text-texto">Actividad del equipo</h1>
        <p className="text-texto-suave">Bitácora de auditoría y avance del mes por vendedor</p>
      </div>

      <Tarjeta padding="lg" className="space-y-3">
        <h2 className="text-lg font-semibold text-texto">Avance del mes</h2>
        <div className="space-y-2">
          {avance.map((v) => (
            <div key={v.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-borde px-3 py-2.5">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex size-8 items-center justify-center rounded-full text-sm font-semibold text-stone-900"
                  style={{ backgroundColor: v.avatarColor }}
                  aria-hidden="true"
                >
                  {v.nombre.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-texto">{v.nombre}</p>
                  <p className="text-sm text-texto-suave">
                    {formatoMoneda(v.ganadoMonto, configuracion.moneda)} · {v.ganadoClientes} cliente(s) ganado(s)
                    {v.clientesEnRiesgo > 0 ? ` · ${v.clientesEnRiesgo} en riesgo` : ""}
                    {v.pagosVencidos > 0 ? ` · ${v.pagosVencidos} pago(s) vencido(s)` : ""}
                  </p>
                </div>
              </div>
              <SemaforoAvance porcentaje={v.porcentaje} semaforo={v.semaforo} />
            </div>
          ))}
        </div>
      </Tarjeta>

      <Tarjeta padding="lg" className="space-y-4">
        <h2 className="text-lg font-semibold text-texto">Bitácora</h2>
        <form className="flex flex-wrap items-end gap-3" method="get">
          <div className="min-w-40">
            <label htmlFor="usuarioId" className="mb-1 block text-sm font-medium text-texto">
              Usuario
            </label>
            <Seleccion id="usuarioId" name="usuarioId" defaultValue={usuarioId ?? ""}>
              <option value="">Todos</option>
              {usuarios.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.nombre}
                </option>
              ))}
            </Seleccion>
          </div>
          <div>
            <label htmlFor="desde" className="mb-1 block text-sm font-medium text-texto">
              Desde
            </label>
            <Entrada id="desde" name="desde" type="date" defaultValue={desde ?? ""} />
          </div>
          <div>
            <label htmlFor="hasta" className="mb-1 block text-sm font-medium text-texto">
              Hasta
            </label>
            <Entrada id="hasta" name="hasta" type="date" defaultValue={hasta ?? ""} />
          </div>
          <Boton type="submit" variante="secundario">
            Filtrar
          </Boton>
          {(usuarioId || desde || hasta) && (
            <Link href="/admin/actividad" className="text-sm font-medium text-texto-suave hover:text-texto">
              Limpiar filtros
            </Link>
          )}
        </form>

        {bitacora.length === 0 ? (
          <EstadoVacio icono={<ScrollText />} titulo="Sin actividad todavía" descripcion="Aquí verás cada acción importante de tu equipo." />
        ) : (
          <ul className="divide-y divide-borde">
            {bitacora.map((entrada) => (
              <li key={entrada.id} className="py-2.5 text-sm text-texto">
                {frasePorAccion({
                  accion: entrada.accion,
                  detalle: entrada.detalle,
                  usuarioNombre: entrada.usuario?.nombre ?? "Alguien",
                })}
                <span className="text-texto-suave"> · {formatoHumano(entrada.creadoEn)}</span>
              </li>
            ))}
          </ul>
        )}
      </Tarjeta>
    </div>
  );
}
