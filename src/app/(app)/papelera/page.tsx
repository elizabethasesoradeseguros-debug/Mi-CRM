import type { Metadata } from "next";
import { Trash2, RotateCcw } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { BotonAccionEstado } from "@/components/BotonAccionEstado";
import { formatoMoneda } from "@/lib/moneda";
import { formatoFechaCorta, addDays } from "@/lib/fechas";
import {
  restaurarClienteDePapelera,
  restaurarPagoDePapelera,
  restaurarArchivoDePapelera,
} from "@/app/acciones/papelera";
import { DIAS_EN_PAPELERA } from "@/lib/papelera";
import { BotonVaciarPapelera } from "./_componentes/BotonVaciarPapelera";

export const metadata: Metadata = { title: "Papelera" };

export default async function PaginaPapelera() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const desde = addDays(new Date(), -DIAS_EN_PAPELERA);
  const filtroCliente = filtroPorRol(sesion.user);

  const [clientes, pagos, archivos, configuracion] = await Promise.all([
    prisma.cliente.findMany({
      where: { eliminadoEn: { gte: desde, not: null }, ...filtroCliente },
      orderBy: { eliminadoEn: "desc" },
    }),
    prisma.pago.findMany({
      where: { eliminadoEn: { gte: desde, not: null }, cliente: filtroCliente },
      include: { cliente: { select: { nombreCompleto: true } } },
      orderBy: { eliminadoEn: "desc" },
    }),
    prisma.archivo.findMany({
      where: { eliminadoEn: { gte: desde, not: null }, cliente: filtroCliente },
      include: { cliente: { select: { nombreCompleto: true } } },
      orderBy: { eliminadoEn: "desc" },
    }),
    obtenerConfiguracion(),
  ]);

  const total = clientes.length + pagos.length + archivos.length;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-texto">Papelera</h1>
          <p className="text-texto-suave">Lo borrado en los últimos {DIAS_EN_PAPELERA} días — nada se pierde hasta que decidas vaciarla</p>
        </div>
        {sesion.user.rol === "ADMIN" && <BotonVaciarPapelera total={total} />}
      </div>

      {total === 0 ? (
        <EstadoVacio icono={<Trash2 />} titulo="La papelera está vacía" descripcion="Lo que borres aparecerá aquí durante 30 días antes de irse para siempre." />
      ) : (
        <div className="space-y-6">
          {clientes.length > 0 && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-texto">Clientes</h2>
              <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
                {clientes.map((cliente) => (
                  <li key={cliente.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                    <div>
                      <p className="font-medium text-texto">{cliente.nombreCompleto}</p>
                      <p className="text-sm text-texto-suave">
                        {formatoMoneda(cliente.valorEstimado, configuracion.moneda)} · borrado el{" "}
                        {cliente.eliminadoEn ? formatoFechaCorta(cliente.eliminadoEn) : "—"}
                      </p>
                    </div>
                    <BotonAccionEstado
                      accion={restaurarClienteDePapelera.bind(null, cliente.id)}
                      mensajeExito={`${cliente.nombreCompleto} se restauró.`}
                      icono={<RotateCcw className="size-4" />}
                    >
                      Restaurar
                    </BotonAccionEstado>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {pagos.length > 0 && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-texto">Pagos</h2>
              <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
                {pagos.map((pago) => (
                  <li key={pago.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                    <div>
                      <p className="font-medium text-texto">
                        {formatoMoneda(pago.monto, configuracion.moneda)} · {pago.cliente.nombreCompleto}
                      </p>
                      <p className="text-sm text-texto-suave">
                        Folio #{pago.folio} · borrado el {pago.eliminadoEn ? formatoFechaCorta(pago.eliminadoEn) : "—"}
                      </p>
                    </div>
                    <BotonAccionEstado
                      accion={restaurarPagoDePapelera.bind(null, pago.id)}
                      mensajeExito="El pago se restauró."
                      icono={<RotateCcw className="size-4" />}
                    >
                      Restaurar
                    </BotonAccionEstado>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {archivos.length > 0 && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-texto">Archivos</h2>
              <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
                {archivos.map((archivo) => (
                  <li key={archivo.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                    <div>
                      <p className="font-medium text-texto">{archivo.nombreArchivo}</p>
                      <p className="text-sm text-texto-suave">
                        {archivo.cliente.nombreCompleto} · borrado el{" "}
                        {archivo.eliminadoEn ? formatoFechaCorta(archivo.eliminadoEn) : "—"}
                      </p>
                    </div>
                    <BotonAccionEstado
                      accion={restaurarArchivoDePapelera.bind(null, archivo.id)}
                      mensajeExito="El archivo se restauró."
                      icono={<RotateCcw className="size-4" />}
                    >
                      Restaurar
                    </BotonAccionEstado>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
