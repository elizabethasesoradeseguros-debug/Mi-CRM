import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { obtenerParaReactivar } from "@/lib/reactivacion";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { ClienteLink } from "@/components/ClienteLink";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { BotonAccionEstado } from "@/components/BotonAccionEstado";
import { formatoMoneda } from "@/lib/moneda";
import { formatoFechaCorta } from "@/lib/fechas";
import { reactivarPerdido, reactivarFrioActivo } from "@/app/acciones/embudo";

export const metadata: Metadata = { title: "Para reactivar" };

export default async function PaginaParaReactivar() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const [{ perdidosViejos, friosSinMovimiento, diasSinMovimiento }, configuracion] = await Promise.all([
    obtenerParaReactivar(sesion.user),
    obtenerConfiguracion(),
  ]);

  const sinNada = perdidosViejos.length === 0 && friosSinMovimiento.length === 0;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/clientes" className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver a clientes
      </Link>
      <div>
        <h1 className="text-2xl font-semibold text-texto">Para reactivar</h1>
        <p className="text-texto-suave">
          Perdidos viejos y clientes fríos sin movimiento en más de {diasSinMovimiento} días.
        </p>
      </div>

      {sinNada ? (
        <EstadoVacio icono={<RotateCcw />} titulo="Nada por aquí" descripcion="No tienes clientes esperando reactivación. Buen trabajo." />
      ) : (
        <>
          {friosSinMovimiento.length > 0 && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-texto">🔵 Fríos sin movimiento</h2>
              <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
                {friosSinMovimiento.map((cliente) => (
                  <li key={cliente.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                    <div>
                      <ClienteLink id={cliente.id} nombre={cliente.nombreCompleto} />
                      <p className="text-sm text-texto-suave">
                        {formatoMoneda(cliente.valorEstimado, configuracion.moneda)} · última actividad {formatoFechaCorta(cliente.actualizadoEn)}
                      </p>
                    </div>
                    <BotonAccionEstado
                      accion={reactivarFrioActivo.bind(null, cliente.id)}
                      mensajeExito={`${cliente.nombreCompleto} se reactivó.`}
                      icono={<RotateCcw className="size-4" />}
                    >
                      Reactivar
                    </BotonAccionEstado>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {perdidosViejos.length > 0 && (
            <section>
              <h2 className="mb-2 text-lg font-semibold text-texto">Perdidos viejos</h2>
              <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
                {perdidosViejos.map((cliente) => (
                  <li key={cliente.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                    <div>
                      <ClienteLink id={cliente.id} nombre={cliente.nombreCompleto} />
                      <p className="text-sm text-texto-suave">
                        {cliente.motivoPerdida?.texto ?? "Otro"} · perdido el {formatoFechaCorta(cliente.actualizadoEn)}
                      </p>
                    </div>
                    <BotonAccionEstado
                      accion={reactivarPerdido.bind(null, cliente.id)}
                      mensajeExito={`${cliente.nombreCompleto} se reactivó.`}
                      icono={<RotateCcw className="size-4" />}
                    >
                      Reactivar
                    </BotonAccionEstado>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
