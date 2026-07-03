import { useDraggable } from "@dnd-kit/core";
import { Clock } from "lucide-react";
import { ClienteLink } from "@/components/ClienteLink";
import { TEMPERATURA_INFO } from "@/lib/constantes";
import { formatoMoneda } from "@/lib/moneda";
import { diasDesde, estaVencida, soloDia } from "@/lib/fechas";
import { cn } from "@/lib/cn";

export interface ClienteEmbudo {
  id: string;
  nombreCompleto: string;
  valorEstimado: number;
  temperatura: string;
  proximaAccionFecha: string | null;
  etapaCambiadaEn: string;
  etapaId: string | null;
}

export function TarjetaEmbudo({
  cliente,
  moneda,
  umbralEstancamientoDias,
}: {
  cliente: ClienteEmbudo;
  moneda: string;
  umbralEstancamientoDias: number;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: cliente.id,
  });
  const temperatura = TEMPERATURA_INFO[cliente.temperatura as keyof typeof TEMPERATURA_INFO];
  const vencida = cliente.proximaAccionFecha ? estaVencida(soloDia(cliente.proximaAccionFecha)) : false;
  const diasEnEtapa = diasDesde(cliente.etapaCambiadaEn) ?? 0;
  const estancado = diasEnEtapa >= umbralEstancamientoDias;

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      style={
        transform
          ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 20 }
          : undefined
      }
      className={cn(
        "cursor-grab touch-none rounded-xl border border-borde bg-superficie p-3 shadow-suave active:cursor-grabbing",
        isDragging && "opacity-50"
      )}
    >
      <div className="mb-1.5 flex items-start justify-between gap-2">
        <ClienteLink id={cliente.id} nombre={cliente.nombreCompleto} className="text-sm" />
        <span className="shrink-0 text-base" title={temperatura.etiqueta}>
          {temperatura.emoji}
        </span>
      </div>
      <p className="mb-2 text-sm font-semibold text-texto">
        {formatoMoneda(cliente.valorEstimado, moneda)}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {vencida && (
          <span className="rounded-full bg-peligro/15 px-2 py-0.5 text-xs font-medium text-peligro">
            Acción vencida
          </span>
        )}
        {estancado && (
          <span className="inline-flex items-center gap-1 rounded-full bg-advertencia/15 px-2 py-0.5 text-xs font-medium text-advertencia">
            <Clock className="size-3" aria-hidden="true" /> {diasEnEtapa} días sin avanzar
          </span>
        )}
      </div>
    </div>
  );
}
