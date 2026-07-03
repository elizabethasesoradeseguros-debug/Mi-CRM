"use client";

import { useEffect, useState } from "react";
import { obtenerHorariosLibresPublico } from "@/app/acciones/publico";
import { aFechaISO, addDays, formatoDiaCorto, isSameDay } from "@/lib/fechas";
import { cn } from "@/lib/cn";

const DIAS_A_MOSTRAR = 10;

export function SelectorHorarios({
  vendedorId,
  fechaSeleccionada,
  horaSeleccionada,
  onElegir,
}: {
  vendedorId: string;
  fechaSeleccionada: string | null;
  horaSeleccionada: string | null;
  onElegir: (fecha: string, hora: string) => void;
}) {
  const hoy = new Date();
  const dias = Array.from({ length: DIAS_A_MOSTRAR }, (_, i) => addDays(hoy, i));
  const [diaActivo, setDiaActivo] = useState(dias[0]);
  const [horarios, setHorarios] = useState<string[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let vigente = true;
    setCargando(true);
    obtenerHorariosLibresPublico(vendedorId, aFechaISO(diaActivo)).then((horas) => {
      if (vigente) {
        setHorarios(horas);
        setCargando(false);
      }
    });
    return () => {
      vigente = false;
    };
  }, [vendedorId, diaActivo]);

  return (
    <div>
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {dias.map((dia) => (
          <button
            key={dia.toISOString()}
            type="button"
            onClick={() => setDiaActivo(dia)}
            className={cn(
              "shrink-0 rounded-xl border px-3 py-2 text-sm font-medium capitalize",
              isSameDay(dia, diaActivo)
                ? "border-marca bg-marca text-stone-900"
                : "border-borde-fuerte text-texto-suave hover:bg-borde/40"
            )}
          >
            {formatoDiaCorto(dia)}
          </button>
        ))}
      </div>

      {cargando ? (
        <p className="py-4 text-center text-sm text-texto-suave">Buscando horarios…</p>
      ) : horarios.length === 0 ? (
        <p className="py-4 text-center text-sm text-texto-suave">
          No hay horarios libres este día. Elige otra fecha.
        </p>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {horarios.map((hora) => {
            const fechaISO = aFechaISO(diaActivo);
            const elegido = fechaSeleccionada === fechaISO && horaSeleccionada === hora;
            return (
              <button
                key={hora}
                type="button"
                onClick={() => onElegir(fechaISO, hora)}
                className={cn(
                  "area-toque rounded-xl border px-2 py-2 text-sm font-medium",
                  elegido
                    ? "border-marca bg-marca text-stone-900"
                    : "border-borde-fuerte text-texto hover:bg-borde/40"
                )}
              >
                {hora}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
