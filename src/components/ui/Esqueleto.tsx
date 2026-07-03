import { cn } from "@/lib/cn";

// Skeleton de carga: nunca pantalla en blanco mientras algo carga (3.4).
export function Esqueleto({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-lg bg-borde/70", className)}
    />
  );
}

export function EsqueletoLista({ filas = 5 }: { filas?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Cargando…">
      {Array.from({ length: filas }).map((_, indice) => (
        <div key={indice} className="flex items-center gap-3">
          <Esqueleto className="size-10 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <Esqueleto className="h-4 w-1/3" />
            <Esqueleto className="h-3 w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function EsqueletoTarjetas({ tarjetas = 4 }: { tarjetas?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      role="status"
      aria-label="Cargando…"
    >
      {Array.from({ length: tarjetas }).map((_, indice) => (
        <div key={indice} className="rounded-tarjeta border border-borde p-5">
          <Esqueleto className="mb-3 h-3 w-1/2" />
          <Esqueleto className="h-8 w-2/3" />
        </div>
      ))}
    </div>
  );
}
