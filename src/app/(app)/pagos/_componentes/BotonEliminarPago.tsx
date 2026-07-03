"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { eliminarPago } from "@/app/acciones/pagos";
import { restaurarPagoDePapelera } from "@/app/acciones/papelera";

export function BotonEliminarPago({ pagoId }: { pagoId: string }) {
  const [pendiente, iniciarTransicion] = useTransition();
  const toast = useToast();

  function eliminar() {
    if (!confirm("¿Enviar este pago a la papelera? Podrás restaurarlo durante 30 días.")) return;
    iniciarTransicion(async () => {
      try {
        await eliminarPago(pagoId);
        toast.exito("Pago enviado a la papelera.", {
          etiquetaAccion: "Deshacer",
          alPresionarAccion: () => restaurarPagoDePapelera(pagoId),
        });
      } catch {
        toast.error("No se pudo eliminar el pago. Intenta de nuevo.");
      }
    });
  }

  return (
    <button
      type="button"
      disabled={pendiente}
      onClick={eliminar}
      title="Eliminar"
      aria-label="Eliminar pago"
      className="area-toque flex items-center justify-center rounded-lg text-texto-suave hover:bg-peligro/10 hover:text-peligro cursor-pointer disabled:opacity-50"
    >
      <Trash2 className="size-4" aria-hidden="true" />
    </button>
  );
}
