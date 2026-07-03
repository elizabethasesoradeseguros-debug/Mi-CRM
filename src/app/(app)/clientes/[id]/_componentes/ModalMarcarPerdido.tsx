"use client";

import { useState, useTransition } from "react";
import { Modal } from "@/components/ui/Modal";
import { Boton } from "@/components/ui/Boton";
import { Campo, Seleccion, Entrada } from "@/components/ui/Campo";
import { useToast } from "@/components/ui/ToastProvider";
import { marcarPerdido } from "@/app/acciones/embudo";

interface MotivoOpcion {
  id: string;
  texto: string;
}

export function ModalMarcarPerdido({
  clienteId,
  nombreCliente,
  motivos,
  abierto,
  onCerrar,
}: {
  clienteId: string;
  nombreCliente: string;
  motivos: MotivoOpcion[];
  abierto: boolean;
  onCerrar: () => void;
}) {
  const [motivoId, setMotivoId] = useState(motivos[0]?.id ?? "");
  const [texto, setTexto] = useState("");
  const [pendiente, iniciarTransicion] = useTransition();
  const toast = useToast();

  function confirmar() {
    iniciarTransicion(async () => {
      try {
        await marcarPerdido(clienteId, motivoId, texto || undefined);
        toast.info(`${nombreCliente} se movió a Perdidos.`);
        onCerrar();
      } catch {
        toast.error("No se pudo marcar como perdido. Intenta de nuevo.");
      }
    });
  }

  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="Marcar como perdido"
      descripcion={`¿Por qué no se cerró con ${nombreCliente}? Esto ayuda a mejorar tus próximas ventas.`}
      pie={
        <>
          <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
          <Boton variante="peligro" cargando={pendiente} onClick={confirmar}>
            Marcar como perdido
          </Boton>
        </>
      }
    >
      <div className="space-y-4">
        <Campo etiqueta="Motivo" idCampo="motivo-perdida" requerido>
          {(id) => (
            <Seleccion id={id} value={motivoId} onChange={(e) => setMotivoId(e.target.value)}>
              {motivos.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.texto}
                </option>
              ))}
            </Seleccion>
          )}
        </Campo>
        <Campo etiqueta="Detalle (opcional)" idCampo="motivo-detalle">
          {(id) => (
            <Entrada
              id={id}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Cuéntanos un poco más…"
            />
          )}
        </Campo>
      </div>
    </Modal>
  );
}
