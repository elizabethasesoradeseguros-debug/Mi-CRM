import { Trophy } from "lucide-react";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { formatoMoneda } from "@/lib/moneda";
import type { DatosTablero } from "@/lib/tablero";

export function TablaRanking({
  ranking,
  mostrarComision,
  moneda,
}: {
  ranking: DatosTablero["ranking"];
  mostrarComision: boolean;
  moneda: string;
}) {
  if (ranking.length === 0) {
    return (
      <EstadoVacio icono={<Trophy />} titulo="Todavía no hay equipo" descripcion="Da de alta vendedores en Panel admin → Usuarios." />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-sm">
        <thead>
          <tr className="border-b border-borde text-left text-texto-suave">
            <th className="py-2 pr-3 font-medium">Vendedor</th>
            <th className="py-2 pr-3 font-medium">Ganado del mes</th>
            <th className="py-2 pr-3 font-medium">% de meta</th>
            <th className="py-2 pr-3 font-medium">En riesgo</th>
            <th className="py-2 pr-3 font-medium">Vencidos</th>
            {mostrarComision && <th className="py-2 pr-3 font-medium">Comisión</th>}
          </tr>
        </thead>
        <tbody>
          {ranking.map((v) => (
            <tr key={v.id} className="border-b border-borde/60 last:border-0">
              <td className="py-2.5 pr-3">
                <span className="inline-flex items-center gap-1.5 font-medium text-texto">
                  {v.medalla && <span aria-hidden="true">{v.medalla}</span>}
                  {v.nombre}
                </span>
              </td>
              <td className="py-2.5 pr-3 text-texto">{formatoMoneda(v.ganadoMonto, moneda)}</td>
              <td className="py-2.5 pr-3 text-texto-suave">{v.porcentaje === null ? "—" : `${v.porcentaje}%`}</td>
              <td className="py-2.5 pr-3 text-texto-suave">{v.clientesEnRiesgo}</td>
              <td className="py-2.5 pr-3 text-texto-suave">{v.pagosVencidos}</td>
              {mostrarComision && (
                <td className="py-2.5 pr-3 text-texto">{v.comision !== null ? formatoMoneda(v.comision, moneda) : "—"}</td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
