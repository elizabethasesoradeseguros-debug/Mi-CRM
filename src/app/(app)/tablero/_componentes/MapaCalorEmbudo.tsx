import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { Flame } from "lucide-react";
import type { FilaEtapaCalor } from "@/lib/tablero";
import { formatoMoneda } from "@/lib/moneda";

// Mapa de calor del embudo (función 11): entre más caliente el color, más
// días llevan en promedio los clientes de esa etapa sin avanzar.
export function MapaCalorEmbudo({ etapas, moneda }: { etapas: FilaEtapaCalor[]; moneda: string }) {
  if (etapas.length === 0) {
    return (
      <EstadoVacio
        icono={<Flame />}
        titulo="Todavía no hay etapas"
        descripcion="Configúralas en Panel admin → Configuración del negocio."
      />
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {etapas.map((etapa) => (
        <div
          key={etapa.id}
          className="rounded-xl border border-borde p-3"
          style={{ backgroundColor: `color-mix(in srgb, ${etapa.color} ${Math.round(etapa.intensidad * 40)}%, transparent)` }}
        >
          <p className="truncate text-sm font-semibold text-texto">{etapa.nombre}</p>
          <p className="text-2xl font-bold text-texto">{etapa.totalClientes}</p>
          <p className="text-xs text-texto-suave">{formatoMoneda(etapa.valorTotal, moneda)}</p>
          {etapa.totalClientes > 0 && (
            <p className="mt-1 text-xs text-texto-suave">~{etapa.promedioDias} día(s) en la etapa</p>
          )}
        </div>
      ))}
    </div>
  );
}
