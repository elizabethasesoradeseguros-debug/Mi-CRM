import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

interface TarjetaProps extends HTMLAttributes<HTMLDivElement> {
  vidrio?: boolean;
  elevaAlPasar?: boolean;
  padding?: "ninguno" | "sm" | "md" | "lg";
}

const PADDINGS = {
  ninguno: "",
  sm: "p-3",
  md: "p-4 sm:p-5",
  lg: "p-6 sm:p-8",
};

// Tarjeta reutilizable del sistema de diseño (bento grid, embudo, listas...).
export function Tarjeta({
  vidrio = false,
  elevaAlPasar = false,
  padding = "md",
  className,
  ...resto
}: TarjetaProps) {
  return (
    <div
      className={cn(
        "rounded-tarjeta border border-borde shadow-suave",
        vidrio ? "vidrio" : "bg-superficie",
        elevaAlPasar &&
          "transition-shadow duration-200 hover:shadow-elevada",
        PADDINGS[padding],
        className
      )}
      {...resto}
    />
  );
}
