import Link from "next/link";
import { Compass, Home } from "lucide-react";

// Página 404 de marca (sección 3.19): nunca la pantalla blanca de error
// técnico de Next.js.
export default function NoEncontrado() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-fondo px-6 text-center">
      <div className="flex size-16 items-center justify-center rounded-full bg-marca/15 text-stone-700 dark:text-marca">
        <Compass className="size-8" aria-hidden="true" />
      </div>
      <h1 className="text-2xl font-semibold text-texto">No encontramos esta página</h1>
      <p className="max-w-sm text-texto-suave">
        Puede que el enlace esté viejo o que la página se haya movido. Vamos de regreso.
      </p>
      <Link
        href="/tablero"
        className="area-toque mt-2 inline-flex items-center gap-2 rounded-xl bg-marca px-5 py-3 font-semibold text-stone-900 shadow-suave hover:brightness-95"
      >
        <Home className="size-5" aria-hidden="true" /> Volver al inicio
      </Link>
    </div>
  );
}
