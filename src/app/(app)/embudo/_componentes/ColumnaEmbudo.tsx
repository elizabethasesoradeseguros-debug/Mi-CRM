import { useDroppable } from "@dnd-kit/core";
import { TarjetaEmbudo, type ClienteEmbudo } from "./TarjetaEmbudo";
import { formatoMoneda } from "@/lib/moneda";
import { cn } from "@/lib/cn";

export function ColumnaEmbudo({
  etapaId,
  nombre,
  color,
  clientes,
  moneda,
  umbralEstancamientoDias,
}: {
  etapaId: string;
  nombre: string;
  color: string;
  clientes: ClienteEmbudo[];
  moneda: string;
  umbralEstancamientoDias: number;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: etapaId });
  const total = clientes.reduce((suma, c) => suma + c.valorEstimado, 0);

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "flex w-72 shrink-0 flex-col rounded-tarjeta border border-borde bg-borde/10 p-3 transition-colors",
        isOver && "border-marca bg-marca/5"
      )}
    >
      <div className="mb-3 flex items-center gap-2 px-1">
        <span className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
        <h2 className="flex-1 truncate font-semibold text-texto">{nombre}</h2>
        <span className="shrink-0 rounded-full bg-borde/60 px-2 py-0.5 text-xs font-medium text-texto-suave">
          {clientes.length}
        </span>
      </div>
      <p className="mb-3 px-1 text-sm font-medium text-texto-suave">
        $ en {nombre}: {formatoMoneda(total, moneda)}
      </p>
      <div className="flex flex-1 flex-col gap-2 overflow-y-auto">
        {clientes.map((cliente) => (
          <TarjetaEmbudo
            key={cliente.id}
            cliente={cliente}
            moneda={moneda}
            umbralEstancamientoDias={umbralEstancamientoDias}
          />
        ))}
        {clientes.length === 0 && (
          <p className="rounded-lg border border-dashed border-borde-fuerte p-4 text-center text-sm text-texto-suave">
            Sin clientes aquí
          </p>
        )}
      </div>
    </div>
  );
}
