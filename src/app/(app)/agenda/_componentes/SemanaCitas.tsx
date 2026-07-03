import { Fragment } from "react";
import Link from "next/link";
import { Plus, Video } from "lucide-react";
import { diasDeLaSemana, formatoDiaCorto, formatoHora, aFechaISO, isSameDay } from "@/lib/fechas";
import { generarSlotsDia, type HorarioNegocio } from "@/lib/disponibilidad";
import { cn } from "@/lib/cn";
import type { CitaLista } from "./ListaCitas";

export function SemanaCitas({
  fecha,
  citas,
  horario,
}: {
  fecha: Date;
  citas: CitaLista[];
  horario: HorarioNegocio;
}) {
  const dias = diasDeLaSemana(fecha);
  const slots = generarSlotsDia(dias[0], horario);
  const hoy = new Date();

  function citaEnSlot(dia: Date, slot: Date) {
    return citas.find((cita) => {
      const inicioCita = new Date(cita.inicio);
      return (
        isSameDay(inicioCita, dia) &&
        inicioCita.getHours() === slot.getHours() &&
        inicioCita.getMinutes() === slot.getMinutes() &&
        cita.estado !== "CANCELADA"
      );
    });
  }

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[720px] grid-cols-[80px_repeat(7,1fr)] gap-1">
        <div />
        {dias.map((dia) => (
          <div
            key={dia.toISOString()}
            className={cn(
              "rounded-lg px-2 py-1.5 text-center text-sm font-semibold",
              isSameDay(dia, hoy) ? "bg-marca/20 text-stone-900 dark:text-marca" : "text-texto-suave"
            )}
          >
            {formatoDiaCorto(dia)}
          </div>
        ))}

        {slots.map((slot) => (
          <Fragment key={slot.toISOString()}>
            <div className="py-2 text-right text-xs text-texto-suave">
              {formatoHora(slot)}
            </div>
            {dias.map((dia) => {
              const cita = citaEnSlot(dia, slot);
              const horaSlot = `${String(slot.getHours()).padStart(2, "0")}:${String(slot.getMinutes()).padStart(2, "0")}`;
              return (
                <div key={`${dia.toISOString()}-${slot.toISOString()}`} className="min-h-14">
                  {cita ? (
                    <Link
                      href={cita.clienteId ? `/clientes/${cita.clienteId}` : "#"}
                      className="flex h-full flex-col justify-center rounded-lg bg-acento-agenda/15 px-2 py-1.5 text-xs hover:bg-acento-agenda/25"
                    >
                      <span className="truncate font-semibold text-texto">{cita.clienteNombre ?? cita.titulo}</span>
                      <span className="truncate text-texto-suave">
                        {formatoHora(cita.inicio)} {cita.googleMeetUrl && <Video className="inline size-3" aria-hidden="true" />}
                      </span>
                    </Link>
                  ) : (
                    <Link
                      href={`/agenda/nueva?fecha=${aFechaISO(dia)}&hora=${horaSlot}`}
                      className="group flex h-full items-center justify-center rounded-lg border border-dashed border-borde text-borde-fuerte hover:border-marca hover:text-marca"
                      aria-label={`Agendar el ${formatoDiaCorto(dia)} a las ${formatoHora(slot)}`}
                    >
                      <Plus className="size-4 opacity-0 group-hover:opacity-100" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>
    </div>
  );
}
