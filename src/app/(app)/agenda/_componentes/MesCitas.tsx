import Link from "next/link";
import { diasDelMes, isSameDay, isSameMonth, formatoHora, aFechaISO } from "@/lib/fechas";
import { cn } from "@/lib/cn";
import type { CitaLista } from "./ListaCitas";

const DIAS_SEMANA = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

export function MesCitas({ fecha, citas }: { fecha: Date; citas: CitaLista[] }) {
  const dias = diasDelMes(fecha);
  const hoy = new Date();

  return (
    <div className="grid grid-cols-7 gap-1">
      {DIAS_SEMANA.map((dia) => (
        <div key={dia} className="px-2 py-1 text-center text-xs font-semibold text-texto-suave">
          {dia}
        </div>
      ))}
      {dias.map((dia) => {
        const citasDelDia = citas
          .filter((c) => isSameDay(new Date(c.inicio), dia) && c.estado !== "CANCELADA")
          .sort((a, b) => new Date(a.inicio).getTime() - new Date(b.inicio).getTime());
        const enMesActual = isSameMonth(dia, fecha);

        return (
          <Link
            key={dia.toISOString()}
            href={`/agenda?vista=semana&fecha=${aFechaISO(dia)}`}
            className={cn(
              "min-h-24 rounded-lg border border-borde p-1.5 text-left hover:border-marca",
              !enMesActual && "opacity-40",
              isSameDay(dia, hoy) && "border-marca bg-marca/10"
            )}
          >
            <span className={cn("text-sm font-medium", isSameDay(dia, hoy) ? "text-marca" : "text-texto")}>
              {dia.getDate()}
            </span>
            <div className="mt-1 space-y-0.5">
              {citasDelDia.slice(0, 3).map((cita) => (
                <p key={cita.id} className="truncate rounded bg-acento-agenda/15 px-1 py-0.5 text-[11px] text-texto">
                  {formatoHora(cita.inicio)} {cita.clienteNombre ?? cita.titulo}
                </p>
              ))}
              {citasDelDia.length > 3 && (
                <p className="text-[11px] text-texto-suave">+{citasDelDia.length - 3} más</p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
