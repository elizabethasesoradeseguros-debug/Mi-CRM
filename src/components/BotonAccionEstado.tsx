"use client";

import { useTransition } from "react";
import type { ReactNode } from "react";
import { Boton } from "@/components/ui/Boton";
import { useToast } from "@/components/ui/ToastProvider";

export function BotonAccionEstado({
  accion,
  mensajeExito,
  icono,
  children,
  variante = "secundario",
}: {
  accion: () => Promise<void>;
  mensajeExito: string;
  icono?: ReactNode;
  children: ReactNode;
  variante?: "secundario" | "primario" | "peligro";
}) {
  const [pendiente, iniciarTransicion] = useTransition();
  const toast = useToast();

  return (
    <Boton
      variante={variante}
      tamano="sm"
      cargando={pendiente}
      iconoIzquierda={icono}
      onClick={() =>
        iniciarTransicion(async () => {
          try {
            await accion();
            toast.exito(mensajeExito);
          } catch {
            toast.error("No se pudo completar la acción. Intenta de nuevo.");
          }
        })
      }
    >
      {children}
    </Boton>
  );
}
