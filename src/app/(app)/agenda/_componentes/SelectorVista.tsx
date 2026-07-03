import Link from "next/link";
import { cn } from "@/lib/cn";

const VISTAS = [
  { valor: "lista", etiqueta: "Lista" },
  { valor: "semana", etiqueta: "Semana" },
  { valor: "mes", etiqueta: "Mes" },
];

export function SelectorVista({ vistaActual, fecha }: { vistaActual: string; fecha: string }) {
  return (
    <div className="inline-flex rounded-xl border border-borde-fuerte p-1">
      {VISTAS.map((vista) => (
        <Link
          key={vista.valor}
          href={`/agenda?vista=${vista.valor}&fecha=${fecha}`}
          className={cn(
            "area-toque rounded-lg px-3 py-1.5 text-sm font-medium",
            vistaActual === vista.valor ? "bg-marca text-stone-900" : "text-texto-suave hover:bg-borde/40"
          )}
        >
          {vista.etiqueta}
        </Link>
      ))}
    </div>
  );
}
