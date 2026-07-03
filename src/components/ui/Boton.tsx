"use client";

import { forwardRef } from "react";
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

type VarianteBoton = "primario" | "secundario" | "fantasma" | "peligro";
type TamanoBoton = "sm" | "md" | "lg";

export interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBoton;
  tamano?: TamanoBoton;
  cargando?: boolean;
  textoCargando?: string;
  iconoIzquierda?: ReactNode;
  iconoDerecha?: ReactNode;
  anchoCompleto?: boolean;
}

const CLASES_VARIANTE: Record<VarianteBoton, string> = {
  primario:
    "bg-marca text-stone-900 hover:brightness-95 active:brightness-90 shadow-suave",
  secundario:
    "bg-superficie text-texto border border-borde-fuerte hover:bg-borde/40",
  fantasma: "bg-transparent text-texto hover:bg-borde/40",
  peligro: "bg-peligro text-white hover:brightness-95 active:brightness-90",
};

const CLASES_TAMANO: Record<TamanoBoton, string> = {
  sm: "text-sm px-3 py-1.5 gap-1.5",
  md: "text-base px-4 py-2.5 gap-2",
  lg: "text-lg px-6 py-3.5 gap-2.5",
};

// Botón base del sistema de diseño: cubre reposo, hover, activo (presionado),
// foco visible (heredado del anillo global), cargando y deshabilitado — ver
// PROMPT-ORIGINAL.md sección 3.4.
export const Boton = forwardRef<HTMLButtonElement, BotonProps>(function Boton(
  {
    variante = "primario",
    tamano = "md",
    cargando = false,
    textoCargando = "Guardando…",
    iconoIzquierda,
    iconoDerecha,
    anchoCompleto = false,
    disabled,
    className,
    children,
    ...resto
  },
  ref
) {
  const deshabilitado = disabled || cargando;
  return (
    <button
      ref={ref}
      disabled={deshabilitado}
      aria-busy={cargando}
      className={cn(
        "area-toque inline-flex items-center justify-center rounded-xl font-medium",
        "transition-all duration-150 cursor-pointer select-none",
        "active:scale-[0.98]",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:active:scale-100",
        CLASES_VARIANTE[variante],
        CLASES_TAMANO[tamano],
        anchoCompleto && "w-full",
        className
      )}
      {...resto}
    >
      {cargando ? (
        <>
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          <span>{textoCargando}</span>
        </>
      ) : (
        <>
          {iconoIzquierda}
          {children}
          {iconoDerecha}
        </>
      )}
    </button>
  );
});
