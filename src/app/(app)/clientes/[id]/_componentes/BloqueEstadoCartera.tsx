"use client";

import { useState, useTransition } from "react";
import { PartyPopper, XCircle, Archive, RotateCcw } from "lucide-react";
import { Boton } from "@/components/ui/Boton";
import { Confeti } from "@/components/ui/Confeti";
import { useToast } from "@/components/ui/ToastProvider";
import {
  marcarGanado,
  archivarCliente,
  restaurarCliente,
  reactivarPerdido,
  reactivarGanado,
} from "@/app/acciones/embudo";
import { ModalMarcarPerdido } from "./ModalMarcarPerdido";
import { formatoMoneda } from "@/lib/moneda";

interface MotivoOpcion {
  id: string;
  texto: string;
}

export function BloqueEstadoCartera({
  clienteId,
  nombreCliente,
  valorEstimado,
  moneda,
  estadoCartera,
  motivos,
}: {
  clienteId: string;
  nombreCliente: string;
  valorEstimado: number;
  moneda: string;
  estadoCartera: string;
  motivos: MotivoOpcion[];
}) {
  const [pendiente, iniciarTransicion] = useTransition();
  const [modalPerdidoAbierto, setModalPerdidoAbierto] = useState(false);
  const [confetiActivo, setConfetiActivo] = useState(false);
  const toast = useToast();

  function ejecutar(
    accion: () => Promise<void>,
    mensajeExito: string,
    deshacer?: { etiquetaAccion: string; alPresionarAccion: () => void }
  ) {
    iniciarTransicion(async () => {
      try {
        await accion();
        toast.exito(mensajeExito, deshacer);
      } catch {
        toast.error("No se pudo completar la acción. Intenta de nuevo.");
      }
    });
  }

  function archivar() {
    if (!confirm(`¿Archivar a ${nombreCliente}? Podrás restaurarlo cuando quieras.`)) return;
    ejecutar(() => archivarCliente(clienteId), `${nombreCliente} se archivó.`, {
      etiquetaAccion: "Deshacer",
      alPresionarAccion: () => ejecutar(() => restaurarCliente(clienteId), `${nombreCliente} se restauró.`),
    });
  }

  if (estadoCartera === "ACTIVO") {
    return (
      <div className="flex flex-wrap gap-2">
        <Confeti activo={confetiActivo} onFin={() => setConfetiActivo(false)} />
        <Boton
          variante="primario"
          cargando={pendiente}
          iconoIzquierda={<PartyPopper className="size-4" />}
          onClick={() => {
            setConfetiActivo(true);
            ejecutar(
              () => marcarGanado(clienteId),
              `¡Cerraste a ${nombreCliente}! 🎉 +${formatoMoneda(valorEstimado, moneda)}`
            );
          }}
        >
          Marcar como ganado 🎉
        </Boton>
        <Boton
          variante="secundario"
          iconoIzquierda={<XCircle className="size-4" />}
          onClick={() => setModalPerdidoAbierto(true)}
        >
          Marcar como perdido
        </Boton>
        <Boton
          variante="secundario"
          iconoIzquierda={<Archive className="size-4" />}
          onClick={archivar}
        >
          Archivar
        </Boton>
        <ModalMarcarPerdido
          clienteId={clienteId}
          nombreCliente={nombreCliente}
          motivos={motivos}
          abierto={modalPerdidoAbierto}
          onCerrar={() => setModalPerdidoAbierto(false)}
        />
      </div>
    );
  }

  if (estadoCartera === "GANADO") {
    return (
      <div className="flex flex-wrap gap-2">
        <Boton
          variante="secundario"
          cargando={pendiente}
          iconoIzquierda={<RotateCcw className="size-4" />}
          onClick={() => ejecutar(() => reactivarGanado(clienteId), `${nombreCliente} se reactivó.`)}
        >
          Reactivar (recompra)
        </Boton>
        <Boton
          variante="secundario"
          iconoIzquierda={<Archive className="size-4" />}
          onClick={archivar}
        >
          Archivar
        </Boton>
      </div>
    );
  }

  if (estadoCartera === "PERDIDO") {
    return (
      <div className="flex flex-wrap gap-2">
        <Boton
          variante="secundario"
          cargando={pendiente}
          iconoIzquierda={<RotateCcw className="size-4" />}
          onClick={() => ejecutar(() => reactivarPerdido(clienteId), `${nombreCliente} se reactivó.`)}
        >
          Reactivar
        </Boton>
        <Boton
          variante="secundario"
          iconoIzquierda={<Archive className="size-4" />}
          onClick={archivar}
        >
          Archivar
        </Boton>
      </div>
    );
  }

  return (
    <Boton
      variante="secundario"
      cargando={pendiente}
      iconoIzquierda={<RotateCcw className="size-4" />}
      onClick={() => ejecutar(() => restaurarCliente(clienteId), `${nombreCliente} se restauró.`)}
    >
      Restaurar
    </Boton>
  );
}
