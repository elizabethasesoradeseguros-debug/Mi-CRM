"use client";

import { useActionState, useEffect, useRef } from "react";
import { Plus } from "lucide-react";
import { Entrada } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { useToast } from "@/components/ui/ToastProvider";
import { crearRecordatorio, type EstadoRecordatorio } from "@/app/acciones/recordatorios";
import { claveFormulario } from "@/lib/formularios";

export function FormularioRecordatorio() {
  const [estado, accion, pendiente] = useActionState<EstadoRecordatorio, FormData>(crearRecordatorio, {});
  const formRef = useRef<HTMLFormElement>(null);
  const estabaPendiente = useRef(false);
  const toast = useToast();

  useEffect(() => {
    if (estabaPendiente.current && !pendiente && !estado.error) {
      toast.exito("Recordatorio guardado ✓");
      formRef.current?.reset();
    }
    estabaPendiente.current = pendiente;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendiente]);

  return (
    <form
      key={claveFormulario(estado)}
      ref={formRef}
      action={accion}
      className="flex flex-wrap items-end gap-2"
    >
      <div className="min-w-48 flex-1">
        <label htmlFor="texto-recordatorio" className="mb-1 block text-sm font-medium text-texto">
          Nuevo recordatorio
        </label>
        <Entrada
          id="texto-recordatorio"
          name="texto"
          defaultValue={estado.valoresEnviados?.texto}
          placeholder="Ej. Llamar al banco por la póliza"
          required
        />
      </div>
      <Entrada name="fecha" type="date" defaultValue={estado.valoresEnviados?.fecha} required className="w-auto" />
      <Entrada name="hora" type="time" defaultValue={estado.valoresEnviados?.hora ?? "09:00"} className="w-auto" />
      <Boton type="submit" cargando={pendiente} iconoIzquierda={<Plus className="size-4" />}>
        Agregar
      </Boton>
      {estado.error && <p className="w-full text-sm text-peligro">{estado.error}</p>}
    </form>
  );
}
