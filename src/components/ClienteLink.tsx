import Link from "next/link";
import { cn } from "@/lib/cn";

// El nombre de un cliente SIEMPRE es un enlace clicable a su expediente
// (sección 3.13): en Clientes, Embudo, Buscador, Hoy te toca, Pagos, Agenda,
// Completados, Perdidos, Archivados y el ranking del equipo. Nunca un
// nombre "muerto". Área de toque cómoda en celular.
export function ClienteLink({
  id,
  nombre,
  className,
}: {
  id: string;
  nombre: string;
  className?: string;
}) {
  return (
    <Link
      href={`/clientes/${id}`}
      className={cn(
        "area-toque inline-flex items-center font-medium text-texto underline-offset-2 hover:text-marca hover:underline cursor-pointer",
        className
      )}
    >
      {nombre}
    </Link>
  );
}
