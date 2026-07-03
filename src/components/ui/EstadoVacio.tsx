import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

interface EstadoVacioProps {
  icono: ReactNode;
  titulo: string;
  descripcion?: string;
  accion?: ReactNode;
  className?: string;
}

// Estado vacío cálido: ícono + mensaje humano + qué hacer (sección 3.4).
// Úsalo en cualquier lista/sección que todavía no tiene datos.
export function EstadoVacio({
  icono,
  titulo,
  descripcion,
  accion,
  className,
}: EstadoVacioProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-tarjeta border border-dashed border-borde-fuerte px-6 py-14 text-center",
        className
      )}
    >
      <div className="flex size-14 items-center justify-center rounded-full bg-marca/15 text-stone-700 dark:text-marca [&>svg]:size-7">
        {icono}
      </div>
      <p className="text-lg font-medium text-texto">{titulo}</p>
      {descripcion && (
        <p className="max-w-sm text-sm text-texto-suave">{descripcion}</p>
      )}
      {accion}
    </div>
  );
}
