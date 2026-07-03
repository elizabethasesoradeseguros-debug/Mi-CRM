import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Info, CalendarPlus } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { googleConfigurado, tieneGoogleConectado } from "@/lib/google/calendar";
import {
  diasDeLaSemana,
  diasDelMes,
  aFechaISO,
  addDays,
  addWeeks,
  addMonths,
  formatoFechaCorta,
} from "@/lib/fechas";
import { Boton } from "@/components/ui/Boton";
import { SelectorVista } from "./_componentes/SelectorVista";
import { ListaCitas, type CitaLista } from "./_componentes/ListaCitas";
import { SemanaCitas } from "./_componentes/SemanaCitas";
import { MesCitas } from "./_componentes/MesCitas";

export const metadata: Metadata = { title: "Agenda" };

export default async function PaginaAgenda({
  searchParams,
}: {
  searchParams: Promise<{ vista?: string; fecha?: string; aviso?: string }>;
}) {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const { vista: vistaParam, fecha: fechaParam, aviso } = await searchParams;
  const vista = vistaParam ?? "semana";
  const fecha = fechaParam ? new Date(`${fechaParam}T00:00:00`) : new Date();

  let rangoInicio: Date;
  let rangoFin: Date;
  if (vista === "mes") {
    const dias = diasDelMes(fecha);
    rangoInicio = dias[0];
    rangoFin = dias[dias.length - 1];
  } else if (vista === "semana") {
    const dias = diasDeLaSemana(fecha);
    rangoInicio = dias[0];
    rangoFin = dias[dias.length - 1];
  } else {
    rangoInicio = addDays(new Date(), -7);
    rangoFin = addDays(new Date(), 60);
  }
  rangoInicio = new Date(rangoInicio);
  rangoInicio.setHours(0, 0, 0, 0);
  rangoFin = new Date(rangoFin);
  rangoFin.setHours(23, 59, 59, 999);

  const [citasCrudas, configuracion, googleActivo] = await Promise.all([
    prisma.cita.findMany({
      where: {
        eliminadoEn: null,
        inicio: { gte: rangoInicio, lte: rangoFin },
        ...filtroPorRol(sesion.user),
      },
      include: { cliente: { select: { nombreCompleto: true } } },
      orderBy: { inicio: "asc" },
    }),
    obtenerConfiguracion(),
    tieneGoogleConectado(sesion.user.id),
  ]);

  const citas: CitaLista[] = citasCrudas.map((c) => ({
    id: c.id,
    titulo: c.titulo,
    inicio: c.inicio,
    estado: c.estado,
    clienteId: c.clienteId,
    clienteNombre: c.cliente?.nombreCompleto ?? null,
    googleMeetUrl: c.googleMeetUrl,
  }));

  const anterior =
    vista === "mes" ? addMonths(fecha, -1) : vista === "semana" ? addWeeks(fecha, -1) : fecha;
  const siguiente =
    vista === "mes" ? addMonths(fecha, 1) : vista === "semana" ? addWeeks(fecha, 1) : fecha;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-texto">Agenda</h1>
          <p className="text-texto-suave">Tus citas, organizadas solas</p>
        </div>
        <Link href="/agenda/nueva">
          <Boton iconoIzquierda={<CalendarPlus className="size-4" />}>Agendar cita</Boton>
        </Link>
      </div>

      {aviso && (
        <div className="flex items-start gap-2 rounded-xl border border-info/30 bg-info/10 p-3 text-sm text-texto">
          <Info className="mt-0.5 size-4 shrink-0 text-info" aria-hidden="true" />
          <span>{decodeURIComponent(aviso)}</span>
        </div>
      )}

      {!googleActivo && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-borde bg-borde/20 p-3 text-sm text-texto-suave">
          <span>
            {googleConfigurado()
              ? "Conecta tu Google Calendar para crear el evento y el Meet automático en cada cita."
              : "El asistente de Google Calendar es opcional — tus citas se guardan igual sin conectarlo."}
          </span>
          {googleConfigurado() && (
            <a href="/api/google/conectar" className="font-semibold text-marca hover:underline">
              Conectar Google Calendar
            </a>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SelectorVista vistaActual={vista} fecha={aFechaISO(fecha)} />
        {vista !== "lista" && (
          <div className="flex items-center gap-2">
            <Link
              href={`/agenda?vista=${vista}&fecha=${aFechaISO(anterior)}`}
              className="area-toque flex items-center justify-center rounded-lg border border-borde-fuerte hover:bg-borde/40"
              aria-label="Anterior"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </Link>
            <span className="text-sm font-medium text-texto">{formatoFechaCorta(fecha)}</span>
            <Link
              href={`/agenda?vista=${vista}&fecha=${aFechaISO(siguiente)}`}
              className="area-toque flex items-center justify-center rounded-lg border border-borde-fuerte hover:bg-borde/40"
              aria-label="Siguiente"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      {vista === "mes" && <MesCitas fecha={fecha} citas={citas} />}
      {vista === "semana" && (
        <SemanaCitas
          fecha={fecha}
          citas={citas}
          horario={{
            horarioInicio: configuracion.horarioInicio,
            horarioFin: configuracion.horarioFin,
            duracionCitaMinutos: configuracion.duracionCitaMinutos,
          }}
        />
      )}
      {vista === "lista" && <ListaCitas citas={citas} />}
    </div>
  );
}
