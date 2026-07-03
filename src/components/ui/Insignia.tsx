import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type ToneInsignia =
  | "neutral"
  | "exito"
  | "advertencia"
  | "peligro"
  | "info"
  | "marca";

interface InsigniaProps {
  icono?: ReactNode;
  tone?: ToneInsignia;
  children: ReactNode;
  className?: string;
}

const CLASES_TONE: Record<ToneInsignia, string> = {
  neutral: "bg-borde/60 text-texto-suave",
  exito: "bg-exito/15 text-exito",
  advertencia: "bg-advertencia/15 text-advertencia",
  peligro: "bg-peligro/15 text-peligro",
  info: "bg-info/15 text-info",
  marca: "bg-marca/20 text-stone-900 dark:text-marca",
};

// Etiqueta de estado: SIEMPRE palabra + ícono + color (nunca solo color),
// ver PROMPT-ORIGINAL.md sección 3.20.
export function Insignia({ icono, tone = "neutral", children, className }: InsigniaProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-sm font-medium",
        CLASES_TONE[tone],
        className
      )}
    >
      {icono}
      {children}
    </span>
  );
}
