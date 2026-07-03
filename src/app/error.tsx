"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

// Página de error 500 de marca (sección 3.19): nunca la pantalla técnica en
// blanco. "reset" reintenta renderizar la misma pantalla sin recargar todo.
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-fondo px-6 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-peligro/15 text-peligro">
        <AlertTriangle className="size-8" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-semibold text-texto">Algo salió mal</h1>
      <p className="max-w-sm text-texto-suave">
        No fue tu culpa — tuvimos un tropiezo técnico. Intenta de nuevo, o vuelve al inicio.
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="area-toque inline-flex items-center gap-2 rounded-xl border border-borde-fuerte bg-superficie px-5 py-3 font-semibold text-texto hover:bg-borde/40 cursor-pointer"
        >
          <RotateCcw className="size-5" aria-hidden="true" /> Reintentar
        </button>
        <Link
          href="/tablero"
          className="area-toque inline-flex items-center gap-2 rounded-xl bg-marca px-5 py-3 font-semibold text-stone-900 shadow-suave hover:brightness-95"
        >
          <Home className="size-5" aria-hidden="true" /> Volver al inicio
        </Link>
      </div>
    </div>
  );
}
