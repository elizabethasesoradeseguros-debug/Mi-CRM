"use client";

import { useState, useTransition } from "react";
import { AlignJustify, Rows3 } from "lucide-react";
import { guardarDensidad } from "@/app/acciones/preferencias";
import type { Densidad } from "@/lib/constantes";
import { cn } from "@/lib/cn";

const OPCIONES: { valor: Densidad; etiqueta: string; descripcion: string; icono: typeof AlignJustify }[] = [
  { valor: "comoda", etiqueta: "Cómoda", descripcion: "Más aire — ideal para celular", icono: AlignJustify },
  { valor: "compacta", etiqueta: "Compacta", descripcion: "Más filas — ideal para escritorio", icono: Rows3 },
];

// Interruptor de densidad (sección 3.16): cambio inmediato, solo ajusta
// espaciados con el atributo global data-densidad (ver globals.css).
export function SelectorDensidad({ densidadInicial }: { densidadInicial: Densidad }) {
  const [densidad, setDensidad] = useState<Densidad>(densidadInicial);
  const [, iniciarTransicion] = useTransition();

  function elegir(nueva: Densidad) {
    setDensidad(nueva);
    document.documentElement.dataset.densidad = nueva;
    iniciarTransicion(() => {
      guardarDensidad(nueva);
    });
  }

  return (
    <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Densidad">
      {OPCIONES.map(({ valor, etiqueta, descripcion, icono: Icono }) => (
        <button
          key={valor}
          type="button"
          role="radio"
          aria-checked={densidad === valor}
          onClick={() => elegir(valor)}
          className={cn(
            "area-toque flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-colors cursor-pointer",
            densidad === valor
              ? "border-marca bg-marca/10 text-texto"
              : "border-borde-fuerte text-texto-suave hover:bg-borde/40"
          )}
        >
          <Icono className="size-6" aria-hidden="true" />
          <span className="text-sm font-medium">{etiqueta}</span>
          <span className="text-xs text-texto-suave">{descripcion}</span>
        </button>
      ))}
    </div>
  );
}
