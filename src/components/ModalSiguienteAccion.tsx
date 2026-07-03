"use client";

import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Boton } from "@/components/ui/Boton";
import { Campo, Entrada } from "@/components/ui/Campo";
import { useToast } from "@/components/ui/ToastProvider";
import { completarYDefinirSiguiente } from "@/app/acciones/clientes";
import { aFechaISO } from "@/lib/fechas";

// Al completar la acción de hoy, el sistema pide de inmediato la siguiente
// (función 7): "¿Qué sigue con este cliente y para cuándo?" — para que la
// cadena de seguimiento nunca se rompa.
export function ModalSiguienteAccion({
  clienteId,
  nombreCliente,
  abierto,
  onCerrar,
}: {
  clienteId: string;
  nombreCliente: string;
  abierto: boolean;
  onCerrar: () => void;
}) {
  const manana = new Date();
  manana.setDate(manana.getDate() + 1);
  const [accion, setAccion] = useState("");
  const [fecha, setFecha] = useState(aFechaISO(manana));
  const [pendiente, iniciarTransicion] = useTransition();
  const toast = useToast();

  function confirmar() {
    if (!accion.trim()) return;
    iniciarTransicion(async () => {
      try {
        await completarYDefinirSiguiente(clienteId, accion, fecha);
        toast.exito(`Listo. Quedó la siguiente acción con ${nombreCliente}.`);
        onCerrar();
        setAccion("");
      } catch {
        toast.error("No se pudo guardar. Intenta de nuevo.");
      }
    });
  }

  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="¡Bien! ¿Qué sigue?"
      descripcion={`Define la siguiente acción con ${nombreCliente} para que no se te enfríe.`}
      pie={
        <>
          <Boton variante="secundario" onClick={onCerrar}>Ahora no</Boton>
          <Boton
            cargando={pendiente}
            iconoIzquierda={<CheckCircle2 className="size-4" />}
            onClick={confirmar}
            disabled={!accion.trim()}
          >
            Guardar
          </Boton>
        </>
      }
    >
      <div className="space-y-4">
        <Campo etiqueta="Siguiente acción" idCampo="siguiente-accion" requerido>
          {(id) => (
            <Entrada
              id={id}
              value={accion}
              onChange={(e) => setAccion(e.target.value)}
              placeholder="Ej. Llamar para confirmar la propuesta"
              autoFocus
            />
          )}
        </Campo>
        <Campo etiqueta="¿Para cuándo?" idCampo="siguiente-fecha" requerido>
          {(id) => (
            <Entrada id={id} type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} />
          )}
        </Campo>
      </div>
    </Modal>
  );
}
