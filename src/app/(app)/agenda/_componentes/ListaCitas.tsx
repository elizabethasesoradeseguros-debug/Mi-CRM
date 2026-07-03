import { CalendarDays, Video, X, Check } from "lucide-react";
import { ClienteLink } from "@/components/ClienteLink";
import { Insignia } from "@/components/ui/Insignia";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { formatoHumano } from "@/lib/fechas";
import { cancelarCita, marcarCitaCompletada } from "@/app/acciones/citas";

export interface CitaLista {
  id: string;
  titulo: string;
  inicio: Date;
  estado: string;
  clienteId: string | null;
  clienteNombre: string | null;
  googleMeetUrl: string | null;
}

const BADGE_ESTADO: Record<string, { texto: string; tone: "marca" | "exito" | "neutral" | "peligro" }> = {
  PROGRAMADA: { texto: "Programada", tone: "marca" },
  CONFIRMADA: { texto: "Confirmada", tone: "marca" },
  COMPLETADA: { texto: "Completada", tone: "exito" },
  CANCELADA: { texto: "Cancelada", tone: "neutral" },
};

export function ListaCitas({ citas }: { citas: CitaLista[] }) {
  if (citas.length === 0) {
    return (
      <EstadoVacio
        icono={<CalendarDays />}
        titulo="No hay citas en este rango"
        descripcion="Agenda una cita nueva con el botón + Nuevo."
      />
    );
  }

  return (
    <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
      {citas.map((cita) => {
        const badge = BADGE_ESTADO[cita.estado] ?? BADGE_ESTADO.PROGRAMADA;
        const activa = cita.estado === "PROGRAMADA" || cita.estado === "CONFIRMADA";
        return (
          <li key={cita.id} className="flex flex-wrap items-center gap-3 px-4 py-3.5">
            <div className="min-w-40">
              <p className="font-medium text-texto">{formatoHumano(cita.inicio)}</p>
              <p className="text-sm text-texto-suave">{cita.titulo}</p>
            </div>
            <div className="flex-1">
              {cita.clienteId && cita.clienteNombre ? (
                <ClienteLink id={cita.clienteId} nombre={cita.clienteNombre} />
              ) : (
                <span className="text-texto-suave">—</span>
              )}
            </div>
            {cita.googleMeetUrl && (
              <a
                href={cita.googleMeetUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-info hover:underline"
              >
                <Video className="size-4" aria-hidden="true" /> Meet
              </a>
            )}
            <Insignia tone={badge.tone}>{badge.texto}</Insignia>
            {activa && (
              <div className="flex gap-1.5">
                <form action={marcarCitaCompletada.bind(null, cita.id)}>
                  <button
                    type="submit"
                    aria-label="Marcar como completada"
                    title="Marcar como completada"
                    className="area-toque flex items-center justify-center rounded-lg text-texto-suave hover:bg-exito/10 hover:text-exito cursor-pointer"
                  >
                    <Check className="size-4" aria-hidden="true" />
                  </button>
                </form>
                <form action={cancelarCita.bind(null, cita.id)}>
                  <button
                    type="submit"
                    aria-label="Cancelar cita"
                    title="Cancelar cita"
                    className="area-toque flex items-center justify-center rounded-lg text-texto-suave hover:bg-peligro/10 hover:text-peligro cursor-pointer"
                  >
                    <X className="size-4" aria-hidden="true" />
                  </button>
                </form>
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
