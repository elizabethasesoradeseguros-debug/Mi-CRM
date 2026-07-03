"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAVEGACION } from "@/lib/navegacion";
import { cn } from "@/lib/cn";
import type { Rol } from "@/lib/constantes";

const TOUR_POR_HREF: Record<string, string> = {
  "/seguimiento": "seguimiento-nav",
  "/clientes": "clientes-nav",
  "/admin": "admin-nav",
  "/equipo": "equipo-nav",
  "/embudo": "embudo-nav",
};

// Barra lateral de escritorio: ícono + nombre + sección activa resaltada
// con su propio matiz (sección 3.5). Siempre visible en pantallas grandes.
export function Sidebar({
  rol,
  nombreNegocio,
  contadorNuevos = 0,
}: {
  rol: Rol;
  nombreNegocio: string;
  contadorNuevos?: number;
}) {
  const rutaActual = usePathname();

  return (
    <aside data-tour="menu" className="vidrio sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r p-4 lg:flex print:hidden">
      <div className="mb-6 flex items-center gap-2 px-2">
        <div className="flex size-9 items-center justify-center rounded-xl bg-marca font-bold text-stone-900">
          {nombreNegocio.charAt(0).toUpperCase()}
        </div>
        <span className="truncate font-semibold text-texto">{nombreNegocio}</span>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto">
        {NAVEGACION.filter((item) => !item.soloAdmin || rol === "ADMIN").map((item) => {
          const activo = rutaActual === item.href || rutaActual?.startsWith(item.href + "/");
          const Icono = item.icono;
          return (
            <Link
              key={item.href}
              href={item.href}
              data-tour={TOUR_POR_HREF[item.href]}
              className={cn(
                "area-toque flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                activo
                  ? "bg-borde/60 text-texto"
                  : "text-texto-suave hover:bg-borde/40 hover:text-texto"
              )}
              aria-current={activo ? "page" : undefined}
            >
              <Icono
                className={cn("size-5 shrink-0", activo && item.acento)}
                aria-hidden="true"
              />
              <span className="truncate">{item.etiqueta}</span>
              {item.href === "/clientes" && contadorNuevos > 0 && (
                <span
                  className="ml-auto flex min-w-5 items-center justify-center rounded-full bg-peligro px-1.5 py-0.5 text-xs font-bold text-white"
                  aria-label={`Tienes ${contadorNuevos} nuevo${contadorNuevos === 1 ? "" : "s"} interesado${contadorNuevos === 1 ? "" : "s"} sin contactar`}
                >
                  {contadorNuevos > 99 ? "99+" : contadorNuevos}
                </span>
              )}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
