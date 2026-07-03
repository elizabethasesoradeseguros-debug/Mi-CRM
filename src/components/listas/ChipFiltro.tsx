import Link from "next/link";
import { X } from "lucide-react";

// Chip de filtro activo, quitable (sección 3.14): "Etapa: Propuesta ✕".
export function ChipFiltro({ etiqueta, href }: { etiqueta: string; href: string }) {
  return (
    <Link
      href={href}
      className="inline-flex items-center gap-1 rounded-full border border-marca bg-marca/15 px-2.5 py-1 text-sm font-medium text-texto hover:bg-marca/25"
    >
      {etiqueta}
      <X className="size-3.5" aria-hidden="true" />
    </Link>
  );
}
