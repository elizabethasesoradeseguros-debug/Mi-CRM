"use client";

import { useState } from "react";
import { ClienteLink } from "@/components/ClienteLink";
import { Insignia } from "@/components/ui/Insignia";
import { TEMPERATURA_INFO } from "@/lib/constantes";
import { formatoMoneda } from "@/lib/moneda";
import { formatoHumano, estaVencida, soloDia } from "@/lib/fechas";
import { BarraAccionesLote, type OpcionSimple } from "./BarraAccionesLote";
import { cn } from "@/lib/cn";

export interface ClienteFila {
  id: string;
  nombreCompleto: string;
  valorEstimado: number;
  temperatura: string;
  proximaAccionFecha: Date | null;
  estadoCartera: string;
  empresaNombre: string | null;
  telefonoDisplay: string;
}

const BADGE_ESTADO: Record<string, { texto: string; tone: "marca" | "exito" | "neutral" }> = {
  ACTIVO: { texto: "Activo", tone: "marca" },
  GANADO: { texto: "Ganado", tone: "exito" },
  PERDIDO: { texto: "Perdido", tone: "neutral" },
  ARCHIVADO: { texto: "Archivado", tone: "neutral" },
};

export function TablaClientesSeleccionable({
  clientes,
  moneda,
  etapas,
  vendedores,
  etiquetas,
  esAdmin,
}: {
  clientes: ClienteFila[];
  moneda: string;
  etapas: OpcionSimple[];
  vendedores?: OpcionSimple[];
  etiquetas: OpcionSimple[];
  esAdmin: boolean;
}) {
  const [seleccionados, setSeleccionados] = useState<Set<string>>(new Set());

  function alternar(id: string) {
    setSeleccionados((actuales) => {
      const nuevos = new Set(actuales);
      if (nuevos.has(id)) nuevos.delete(id);
      else nuevos.add(id);
      return nuevos;
    });
  }

  return (
    <div className="overflow-hidden rounded-tarjeta border border-borde">
      <div className="hidden grid-cols-[auto_2fr_1fr_1fr_1fr_1fr] gap-4 border-b border-borde bg-borde/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-wide text-texto-suave sm:grid">
        <span />
        <span>Cliente</span>
        <span>Valor</span>
        <span>Temperatura</span>
        <span>Próxima acción</span>
        <span>Estado</span>
      </div>
      <ul className="divide-y divide-borde">
        {clientes.map((cliente) => {
          const temperatura = TEMPERATURA_INFO[cliente.temperatura as keyof typeof TEMPERATURA_INFO];
          const badge = BADGE_ESTADO[cliente.estadoCartera] ?? BADGE_ESTADO.ACTIVO;
          const vencida = cliente.proximaAccionFecha ? estaVencida(soloDia(cliente.proximaAccionFecha)) : false;
          const marcado = seleccionados.has(cliente.id);
          return (
            <li
              key={cliente.id}
              className={cn(
                "grid grid-cols-[auto_1fr] gap-2 px-4 py-3.5 sm:grid-cols-[auto_2fr_1fr_1fr_1fr_1fr] sm:items-center sm:gap-4",
                marcado && "bg-marca/5"
              )}
            >
              <input
                type="checkbox"
                checked={marcado}
                onChange={() => alternar(cliente.id)}
                aria-label={`Seleccionar a ${cliente.nombreCompleto}`}
                className="area-toque size-5 cursor-pointer accent-[var(--marca-runtime)]"
              />
              <div>
                <ClienteLink id={cliente.id} nombre={cliente.nombreCompleto} />
                <p className="truncate text-sm text-texto-suave">
                  {cliente.empresaNombre ?? cliente.telefonoDisplay}
                </p>
              </div>
              <span className="text-sm text-texto sm:text-base">
                {formatoMoneda(cliente.valorEstimado, moneda)}
              </span>
              <span className="text-sm">
                {temperatura.emoji} {temperatura.etiqueta}
              </span>
              <span className={vencida ? "text-sm font-medium text-peligro" : "text-sm text-texto-suave"}>
                {cliente.proximaAccionFecha
                  ? formatoHumano(soloDia(cliente.proximaAccionFecha))
                  : "🟠 Sin seguimiento"}
              </span>
              <Insignia tone={badge.tone}>{badge.texto}</Insignia>
            </li>
          );
        })}
      </ul>

      <BarraAccionesLote
        seleccionados={Array.from(seleccionados)}
        etapas={etapas}
        vendedores={vendedores}
        etiquetas={etiquetas}
        esAdmin={esAdmin}
        onTerminar={() => setSeleccionados(new Set())}
      />
    </div>
  );
}
