"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, HelpCircle, LogOut } from "lucide-react";
import { NAVEGACION, NAVEGACION_MOVIL_PRINCIPAL } from "@/lib/navegacion";
import { cn } from "@/lib/cn";
import type { Rol } from "@/lib/constantes";
import { signOut } from "next-auth/react";

// Barra inferior fija de celular con las secciones más usadas + "Más"
// (sección 3.5). El botón "+ Nuevo" flotante va aparte, sobre esta barra.
export function BottomNav({ rol, contadorNuevos = 0 }: { rol: Rol; contadorNuevos?: number }) {
  const rutaActual = usePathname();
  const [masAbierto, setMasAbierto] = useState(false);

  const principales = NAVEGACION.filter((item) =>
    NAVEGACION_MOVIL_PRINCIPAL.includes(item.href)
  );
  const resto = NAVEGACION.filter(
    (item) => !NAVEGACION_MOVIL_PRINCIPAL.includes(item.href) && (!item.soloAdmin || rol === "ADMIN")
  );

  return (
    <>
      {masAbierto && (
        <div className="fixed inset-0 z-40 flex flex-col justify-end lg:hidden">
          <div
            className="absolute inset-0 bg-stone-950/40"
            onClick={() => setMasAbierto(false)}
            aria-hidden="true"
          />
          <div className="vidrio relative z-10 max-h-[70vh] overflow-y-auto rounded-t-3xl p-4 pb-8">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-lg font-semibold text-texto">Más opciones</p>
              <button
                type="button"
                onClick={() => setMasAbierto(false)}
                aria-label="Cerrar"
                className="area-toque rounded-lg p-2 text-texto-suave cursor-pointer"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {resto.map((item) => {
                const Icono = item.icono;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMasAbierto(false)}
                    className="area-toque flex flex-col items-center gap-2 rounded-xl border border-borde-fuerte p-3 text-center text-texto-suave hover:bg-borde/40"
                  >
                    <Icono className={cn("size-6", item.acento)} aria-hidden="true" />
                    <span className="text-xs font-medium">{item.etiqueta}</span>
                  </Link>
                );
              })}
              <Link
                href="/ayuda"
                onClick={() => setMasAbierto(false)}
                className="area-toque flex flex-col items-center gap-2 rounded-xl border border-borde-fuerte p-3 text-center text-texto-suave hover:bg-borde/40"
              >
                <HelpCircle className="size-6" aria-hidden="true" />
                <span className="text-xs font-medium">Ayuda</span>
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="area-toque flex flex-col items-center gap-2 rounded-xl border border-borde-fuerte p-3 text-center text-texto-suave hover:bg-borde/40 cursor-pointer"
              >
                <LogOut className="size-6" aria-hidden="true" />
                <span className="text-xs font-medium">Salir</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <nav className="vidrio fixed inset-x-0 bottom-0 z-30 flex items-stretch justify-around border-t pb-[env(safe-area-inset-bottom)] lg:hidden print:hidden">
        {principales.map((item) => {
          const activo = rutaActual === item.href || rutaActual?.startsWith(item.href + "/");
          const Icono = item.icono;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={activo ? "page" : undefined}
              className="area-toque relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-texto-suave"
            >
              <span className="relative">
                <Icono
                  className={cn("size-5", activo ? item.acento : undefined)}
                  aria-hidden="true"
                />
                {item.href === "/clientes" && contadorNuevos > 0 && (
                  <span
                    className="absolute -right-1.5 -top-1.5 flex size-3.5 items-center justify-center rounded-full bg-peligro"
                    aria-label={`Tienes ${contadorNuevos} nuevo${contadorNuevos === 1 ? "" : "s"} interesado${contadorNuevos === 1 ? "" : "s"} sin contactar`}
                  />
                )}
              </span>
              <span className={cn("text-[11px] font-medium", activo && "text-texto")}>
                {item.etiqueta}
              </span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setMasAbierto(true)}
          className="area-toque flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-texto-suave cursor-pointer"
        >
          <Menu className="size-5" aria-hidden="true" />
          <span className="text-[11px] font-medium">Más</span>
        </button>
      </nav>
    </>
  );
}
