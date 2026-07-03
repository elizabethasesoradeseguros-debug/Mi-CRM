"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Trash2, AlertTriangle } from "lucide-react";
import { Boton } from "@/components/ui/Boton";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { vaciarPapelera } from "@/app/acciones/papelera";

// Doble confirmación (4.bis-E): la primera pantalla explica qué va a pasar,
// la segunda pide confirmar de nuevo que es irreversible.
export function BotonVaciarPapelera({ total }: { total: number }) {
  const [paso, setPaso] = useState<0 | 1 | 2>(0);
  const [pendiente, iniciarTransicion] = useTransition();
  const router = useRouter();
  const toast = useToast();

  if (total === 0) return null;

  return (
    <>
      <Boton variante="peligro" tamano="sm" iconoIzquierda={<Trash2 className="size-4" />} onClick={() => setPaso(1)}>
        Vaciar papelera
      </Boton>

      <Modal
        abierto={paso === 1}
        onCerrar={() => setPaso(0)}
        titulo="¿Vaciar la papelera?"
        descripcion={`Se borrarán para siempre ${total} elemento(s).`}
        pie={
          <>
            <Boton variante="secundario" onClick={() => setPaso(0)}>
              Cancelar
            </Boton>
            <Boton variante="peligro" onClick={() => setPaso(2)}>
              Continuar
            </Boton>
          </>
        }
      >
        <p className="text-sm text-texto-suave">Esta acción no se puede deshacer.</p>
      </Modal>

      <Modal
        abierto={paso === 2}
        onCerrar={() => setPaso(0)}
        titulo="Última confirmación"
        pie={
          <>
            <Boton variante="secundario" onClick={() => setPaso(0)}>
              Cancelar
            </Boton>
            <Boton
              variante="peligro"
              cargando={pendiente}
              onClick={() =>
                iniciarTransicion(async () => {
                  try {
                    const resultado = await vaciarPapelera();
                    toast.exito(`Se borraron ${resultado.borrados} elemento(s) para siempre.`);
                    setPaso(0);
                    router.refresh();
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : "No se pudo vaciar la papelera.");
                  }
                })
              }
            >
              Sí, borrar para siempre
            </Boton>
          </>
        }
      >
        <div className="flex items-start gap-2 rounded-xl bg-peligro/10 p-3 text-sm text-texto">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-peligro" aria-hidden="true" />
          <span>De verdad no hay vuelta atrás. ¿Seguro que quieres borrar todo lo que está en la papelera?</span>
        </div>
      </Modal>
    </>
  );
}
