"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/cn";

export function BotonCopiar({ texto, etiqueta = "Copiar liga", className }: { texto: string; etiqueta?: string; className?: string }) {
  const [copiado, setCopiado] = useState(false);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      window.setTimeout(() => setCopiado(false), 2000);
    } catch {
      // Si el navegador bloquea el portapapeles, no rompemos nada.
    }
  }

  return (
    <button
      type="button"
      onClick={copiar}
      className={cn(
        "area-toque inline-flex items-center gap-1.5 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-medium text-texto hover:bg-borde/40 cursor-pointer",
        copiado && "border-exito text-exito",
        className
      )}
    >
      {copiado ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      {copiado ? "Copiado ✓" : etiqueta}
    </button>
  );
}
