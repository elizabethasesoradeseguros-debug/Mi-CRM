"use client";

import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import type { FilaMesCrecimiento } from "@/lib/tablero";
import { formatoMoneda } from "@/lib/moneda";

// Gráfica de crecimiento de 6 meses (función 11): SIEMPRE dibuja los 6
// puntos aunque estén en cero — nunca un cuadro roto o vacío. El texto de
// "aún juntando historial" se muestra aparte, encima de la gráfica.
export function GraficaCrecimiento({ datos, moneda }: { datos: FilaMesCrecimiento[]; moneda: string }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={datos} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-borde)" vertical={false} />
          <XAxis
            dataKey="etiqueta"
            tick={{ fill: "var(--color-texto-suave)", fontSize: 12 }}
            axisLine={{ stroke: "var(--color-borde)" }}
            tickLine={false}
          />
          <YAxis
            yAxisId="ingresos"
            tick={{ fill: "var(--color-texto-suave)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={0}
          />
          <YAxis
            yAxisId="clientes"
            orientation="right"
            tick={{ fill: "var(--color-texto-suave)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={28}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "var(--color-superficie)",
              border: "1px solid var(--color-borde)",
              borderRadius: 12,
              fontSize: 13,
            }}
            formatter={(valor, nombre) =>
              nombre === "Ingresos"
                ? [formatoMoneda(Number(valor), moneda), nombre]
                : [String(valor), "Clientes ganados"]
            }
          />
          <Bar yAxisId="ingresos" dataKey="ingresos" name="Ingresos" fill="var(--color-marca)" radius={[6, 6, 0, 0]} maxBarSize={36} />
          <Line
            yAxisId="clientes"
            type="monotone"
            dataKey="clientesGanados"
            name="Clientes"
            stroke="var(--color-acento-completados)"
            strokeWidth={2.5}
            dot={{ r: 3 }}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
