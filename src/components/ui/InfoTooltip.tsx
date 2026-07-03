"use client";

import { useId, useState } from "react";
import { Info } from "lucide-react";
import { cn } from "@/lib/cn";

interface InfoTooltipProps {
  children: string;
  className?: string;
}

// Ícono "i" con tooltip/popover accesible (sección 3.12): explica el campo o
// la sección en español sencillo y da un consejo práctico de venta. Se abre
// con hover o toque, y también por teclado (foco + Enter/Escape).
export function InfoTooltip({ children, className }: InfoTooltipProps) {
  const [abierto, setAbierto] = useState(false);
  const id = useId();

  return (
    <span className={cn("relative inline-flex", className)}>
      <button
        type="button"
        aria-describedby={id}
        aria-label="Más información"
        onMouseEnter={() => setAbierto(true)}
        onMouseLeave={() => setAbierto(false)}
        onFocus={() => setAbierto(true)}
        onBlur={() => setAbierto(false)}
        onClick={() => setAbierto((valor) => !valor)}
        onKeyDown={(evento) => {
          if (evento.key === "Escape") setAbierto(false);
        }}
        className="area-toque flex size-5 items-center justify-center rounded-full text-texto-suave/80 hover:text-marca cursor-help"
      >
        <Info className="size-4" aria-hidden="true" />
      </button>
      {abierto && (
        <span
          id={id}
          role="tooltip"
          className="vidrio absolute bottom-full left-1/2 z-50 mb-2 w-64 -translate-x-1/2 rounded-xl p-3 text-sm text-texto shadow-elevada"
        >
          {children}
        </span>
      )}
    </span>
  );
}
