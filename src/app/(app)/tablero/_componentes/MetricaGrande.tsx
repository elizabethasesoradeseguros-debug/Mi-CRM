import { ArrowUp, ArrowDown } from "lucide-react";
import { cn } from "@/lib/cn";
import type { MetricaComparada } from "@/lib/tablero";

export function MetricaGrande({
  etiqueta,
  metrica,
  formatoValor,
}: {
  etiqueta: string;
  metrica: MetricaComparada;
  formatoValor: (valor: number) => string;
}) {
  const subio = metrica.cambioPct !== null && metrica.cambioPct >= 0;
  return (
    <div className="rounded-tarjeta border border-borde bg-superficie p-4">
      <p className="text-sm text-texto-suave">{etiqueta}</p>
      <p className="mt-1 text-2xl font-bold text-texto">{formatoValor(metrica.actual)}</p>
      {metrica.cambioPct !== null && (
        <p
          className={cn(
            "mt-1 inline-flex items-center gap-1 text-xs font-medium",
            subio ? "text-exito" : "text-peligro"
          )}
        >
          {subio ? <ArrowUp className="size-3" aria-hidden="true" /> : <ArrowDown className="size-3" aria-hidden="true" />}
          {Math.abs(metrica.cambioPct)}% vs. mismo punto del mes pasado
        </p>
      )}
    </div>
  );
}
