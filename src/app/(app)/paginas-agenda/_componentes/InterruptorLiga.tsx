"use client";

import { useTransition } from "react";
import { alternarLigaAgenda } from "@/app/acciones/usuarios";
import { useToast } from "@/components/ui/ToastProvider";
import { cn } from "@/lib/cn";

export function InterruptorLiga({ usuarioId, activa }: { usuarioId: string; activa: boolean }) {
  const [pendiente, iniciarTransicion] = useTransition();
  const toast = useToast();

  return (
    <button
      type="button"
      role="switch"
      aria-checked={activa}
      disabled={pendiente}
      onClick={() =>
        iniciarTransicion(async () => {
          await alternarLigaAgenda(usuarioId);
          toast.exito(activa ? "Liga desactivada." : "Liga activada ✓");
        })
      }
      className={cn(
        "area-toque relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors cursor-pointer",
        activa ? "bg-exito" : "bg-borde-fuerte"
      )}
    >
      <span
        className={cn(
          "inline-block size-5 transform rounded-full bg-white shadow transition-transform",
          activa ? "translate-x-6" : "translate-x-1"
        )}
      />
    </button>
  );
}
