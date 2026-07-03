"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Boton } from "@/components/ui/Boton";
import { useToast } from "@/components/ui/ToastProvider";
import { crearPlantilla } from "@/app/acciones/plantillas";
import { FormularioPlantilla } from "./FormularioPlantilla";

export function BotonNuevaPlantilla() {
  const [abierto, setAbierto] = useState(false);
  const toast = useToast();

  return (
    <>
      <Boton iconoIzquierda={<Plus className="size-4" />} onClick={() => setAbierto(true)}>
        Nueva plantilla
      </Boton>
      <Modal abierto={abierto} onCerrar={() => setAbierto(false)} titulo="Nueva plantilla" ancho="lg">
        <FormularioPlantilla
          accion={crearPlantilla}
          textoBoton="Crear plantilla"
          onExito={() => {
            toast.exito("Plantilla creada ✓");
            setAbierto(false);
          }}
        />
      </Modal>
    </>
  );
}
