import type { Metadata } from "next";
import { AlertTriangle, Flame, UserX, CalendarClock, Bell as IconoBell, Target } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { obtenerConfiguracion } from "@/lib/configuracion";
import {
  obtenerHoyTeToca,
  obtenerAccionesVencidas,
  obtenerSinSeguimiento,
  obtenerLeadsFrios,
  obtenerCitasDeHoy,
  obtenerRecordatoriosDeHoy,
} from "@/lib/seguimiento";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { ClienteLink } from "@/components/ClienteLink";
import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { formatoMoneda } from "@/lib/moneda";
import { formatoHora } from "@/lib/fechas";
import { FilaClienteSeguimiento } from "./_componentes/FilaClienteSeguimiento";
import { FormularioRecordatorio } from "./_componentes/FormularioRecordatorio";

export const metadata: Metadata = { title: "Hoy te toca" };

export default async function PaginaSeguimiento() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const [vencidas, hoyTeToca, sinSeguimiento, leadsFrios, citasHoy, recordatorios, configuracion, usuario] =
    await Promise.all([
      obtenerAccionesVencidas(sesion.user),
      obtenerHoyTeToca(sesion.user),
      obtenerSinSeguimiento(sesion.user),
      obtenerLeadsFrios(sesion.user),
      obtenerCitasDeHoy(sesion.user),
      obtenerRecordatoriosDeHoy(sesion.user.id),
      obtenerConfiguracion(),
      prisma.usuario.findUnique({ where: { id: sesion.user.id } }),
    ]);

  const idsEnRiesgo = new Set([
    ...vencidas.map((c) => c.id),
    ...leadsFrios.map((c) => c.id),
    ...sinSeguimiento.map((c) => c.id),
  ]);

  let metaPersonal: { avance: number; meta: number; porcentaje: number } | null = null;
  if (usuario?.metaMensualMonto) {
    const inicioMes = new Date();
    inicioMes.setDate(1);
    inicioMes.setHours(0, 0, 0, 0);
    const ganados = await prisma.cliente.aggregate({
      where: {
        vendedorId: sesion.user.id,
        estadoCartera: "GANADO",
        eliminadoEn: null,
        actualizadoEn: { gte: inicioMes },
      },
      _sum: { valorEstimado: true },
    });
    const avance = ganados._sum.valorEstimado ?? 0;
    metaPersonal = {
      avance,
      meta: usuario.metaMensualMonto,
      porcentaje: Math.min(100, Math.round((avance / usuario.metaMensualMonto) * 100)),
    };
  }

  const mostrarVendedor = sesion.user.rol === "ADMIN";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-texto">Hoy te toca</h1>
        <p className="text-texto-suave">A quién toca contactar hoy</p>
      </div>

      {idsEnRiesgo.size > 0 && (
        <div className="rounded-tarjeta border border-peligro/30 bg-peligro/10 p-4">
          <p className="font-semibold text-peligro">
            Llevas {idsEnRiesgo.size} cliente{idsEnRiesgo.size === 1 ? "" : "s"} en riesgo de enfriarse
          </p>
        </div>
      )}

      {metaPersonal && (
        <Tarjeta>
          <div className="mb-2 flex items-center justify-between">
            <p className="flex items-center gap-1.5 font-semibold text-texto">
              <Target className="size-4 text-marca" aria-hidden="true" /> Tu meta del mes
            </p>
            <span className="text-sm text-texto-suave">{metaPersonal.porcentaje}%</span>
          </div>
          <div className="mb-2 h-2.5 overflow-hidden rounded-full bg-borde">
            <div className="h-full bg-marca" style={{ width: `${metaPersonal.porcentaje}%` }} />
          </div>
          <p className="text-sm text-texto-suave">
            Vas en {formatoMoneda(metaPersonal.avance, configuracion.moneda)} de{" "}
            {formatoMoneda(metaPersonal.meta, configuracion.moneda)}
          </p>
        </Tarjeta>
      )}

      <Tarjeta>
        <div className="mb-2 flex items-center gap-1.5">
          <IconoBell className="size-4 text-acento-tareas" aria-hidden="true" />
          <h2 className="font-semibold text-texto">Recordatorios de hoy</h2>
        </div>
        <FormularioRecordatorio />
        {recordatorios.length > 0 && (
          <ul className="mt-3 divide-y divide-borde">
            {recordatorios.map((r) => (
              <li key={r.id} className="py-2 text-sm text-texto">
                {formatoHora(r.fechaHora)} — {r.texto}
                {r.cliente && (
                  <>
                    {" · "}
                    <ClienteLink id={r.cliente.id} nombre={r.cliente.nombreCompleto} className="text-sm" />
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </Tarjeta>

      <section>
        <div className="mb-2 flex items-center gap-1.5">
          <AlertTriangle className="size-5 text-peligro" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-texto">Acciones vencidas</h2>
          <InfoTooltip>
            Ya pasó la fecha que le pusiste a estos clientes. Contáctalos primero.
          </InfoTooltip>
        </div>
        {vencidas.length === 0 ? (
          <EstadoVacio icono={<AlertTriangle />} titulo="Sin acciones vencidas" descripcion="Vas al día 🎉" />
        ) : (
          <ul className="divide-y divide-borde rounded-tarjeta border border-peligro/30">
            {vencidas.map((c) => (
              <FilaClienteSeguimiento key={c.id} cliente={c} moneda={configuracion.moneda} mostrarVendedor={mostrarVendedor} />
            ))}
          </ul>
        )}
      </section>

      <section>
        <div className="mb-2 flex items-center gap-1.5">
          <Flame className="size-5 text-acento-tareas" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-texto">Hoy te toca contactar</h2>
          <InfoTooltip>Ordenado para que ataques primero a los que valen más y están más calientes.</InfoTooltip>
        </div>
        {hoyTeToca.length === 0 ? (
          <EstadoVacio icono={<Flame />} titulo="Hoy no tienes pendientes 🎉" descripcion="Cuando algo se te ponga para hoy, aparecerá aquí." />
        ) : (
          <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
            {hoyTeToca.map((c) => (
              <FilaClienteSeguimiento key={c.id} cliente={c} moneda={configuracion.moneda} mostrarVendedor={mostrarVendedor} />
            ))}
          </ul>
        )}
      </section>

      {citasHoy.length > 0 && (
        <section>
          <div className="mb-2 flex items-center gap-1.5">
            <CalendarClock className="size-5 text-acento-agenda" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-texto">Tus citas de hoy</h2>
          </div>
          <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
            {citasHoy.map((cita) => (
              <li key={cita.id} className="flex items-center gap-3 px-4 py-3 text-sm">
                <span className="font-medium text-texto">{formatoHora(cita.inicio)}</span>
                <span className="text-texto-suave">{cita.titulo}</span>
                {cita.cliente && (
                  <ClienteLink id={cita.cliente.id} nombre={cita.cliente.nombreCompleto} className="ml-auto text-sm" />
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {leadsFrios.length > 0 && (
        <section>
          <div className="mb-2 flex items-center gap-1.5">
            <AlertTriangle className="size-5 text-advertencia" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-texto">⚠️ Leads fríos por demora</h2>
            <InfoTooltip>Llevan más de 24 horas como "Nuevo" sin que nadie los contacte. El primero que contacta, gana.</InfoTooltip>
          </div>
          <ul className="divide-y divide-borde rounded-tarjeta border border-advertencia/30">
            {leadsFrios.map((c) => (
              <FilaClienteSeguimiento key={c.id} cliente={c} moneda={configuracion.moneda} mostrarVendedor={mostrarVendedor} />
            ))}
          </ul>
        </section>
      )}

      {sinSeguimiento.length > 0 && (
        <section>
          <div className="mb-2 flex items-center gap-1.5">
            <UserX className="size-5 text-texto-suave" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-texto">🟠 Sin seguimiento</h2>
            <InfoTooltip>Ningún cliente activo debería quedarse sin una próxima acción. Define una para cada uno.</InfoTooltip>
          </div>
          <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
            {sinSeguimiento.map((c) => (
              <FilaClienteSeguimiento key={c.id} cliente={c} moneda={configuracion.moneda} mostrarVendedor={mostrarVendedor} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
