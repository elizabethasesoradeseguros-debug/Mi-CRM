"use client";

import { useState, useTransition } from "react";
import { DndContext, PointerSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { ColumnaEmbudo } from "./ColumnaEmbudo";
import type { ClienteEmbudo } from "./TarjetaEmbudo";
import { moverClienteEtapa } from "@/app/acciones/embudo";
import { useToast } from "@/components/ui/ToastProvider";

interface EtapaConClientes {
  id: string;
  nombre: string;
  color: string;
}

export function TableroEmbudo({
  etapas,
  clientesIniciales,
  moneda,
  umbralEstancamientoDias,
}: {
  etapas: EtapaConClientes[];
  clientesIniciales: ClienteEmbudo[];
  moneda: string;
  umbralEstancamientoDias: number;
}) {
  const [clientes, setClientes] = useState(clientesIniciales);
  const [, iniciarTransicion] = useTransition();
  const toast = useToast();
  const sensores = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  function mover(clienteId: string, nuevaEtapaId: string, alFallar: () => void, alExito?: () => void) {
    setClientes((actuales) =>
      actuales.map((c) =>
        c.id === clienteId
          ? { ...c, etapaId: nuevaEtapaId, etapaCambiadaEn: new Date().toISOString() }
          : c
      )
    );
    iniciarTransicion(async () => {
      try {
        await moverClienteEtapa(clienteId, nuevaEtapaId);
        alExito?.();
      } catch {
        alFallar();
        toast.error("No se pudo mover al cliente. Intenta de nuevo.");
      }
    });
  }

  function alSoltar(evento: DragEndEvent) {
    const { active, over } = evento;
    if (!over) return;
    const clienteId = String(active.id);
    const nuevaEtapaId = String(over.id);
    const cliente = clientes.find((c) => c.id === clienteId);
    if (!cliente || cliente.etapaId === nuevaEtapaId) return;

    const etapaAnteriorId = cliente.etapaId;
    const etapaNueva = etapas.find((e) => e.id === nuevaEtapaId);

    mover(
      clienteId,
      nuevaEtapaId,
      () => setClientes((actuales) => actuales.map((c) => (c.id === clienteId ? { ...c, etapaId: etapaAnteriorId } : c))),
      () => {
        if (!etapaAnteriorId) return;
        toast.exito(`${cliente.nombreCompleto} se movió a "${etapaNueva?.nombre ?? "otra etapa"}".`, {
          etiquetaAccion: "Deshacer",
          alPresionarAccion: () => mover(clienteId, etapaAnteriorId, () => {}),
        });
      }
    );
  }

  return (
    // "id" fijo: evita que dnd-kit genere ids de accesibilidad distintos en
    // el servidor y en el cliente (que causaría un error de hidratación).
    <DndContext id="tablero-embudo" sensors={sensores} onDragEnd={alSoltar}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {etapas.map((etapa) => (
          <ColumnaEmbudo
            key={etapa.id}
            etapaId={etapa.id}
            nombre={etapa.nombre}
            color={etapa.color}
            clientes={clientes.filter((c) => c.etapaId === etapa.id)}
            moneda={moneda}
            umbralEstancamientoDias={umbralEstancamientoDias}
          />
        ))}
      </div>
    </DndContext>
  );
}
