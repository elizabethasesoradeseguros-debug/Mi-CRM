import Link from "next/link";
import { Boton } from "@/components/ui/Boton";
import { conQuery } from "@/lib/query";

// Paginación con contador (sección 3.14): "Mostrando 20 de 134", en el
// servidor con skip/take de Prisma — nunca carga todo de golpe.
export function ControlesPaginacion({
  basePath,
  searchParams,
  pagina,
  porPagina,
  total,
}: {
  basePath: string;
  searchParams: Record<string, string | undefined>;
  pagina: number;
  porPagina: number;
  total: number;
}) {
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  if (total === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-texto-suave">
      <span>
        Mostrando {Math.min((pagina - 1) * porPagina + 1, total)}–{Math.min(pagina * porPagina, total)} de {total}
      </span>
      {totalPaginas > 1 && (
        <div className="flex gap-2">
          {pagina > 1 && (
            <Link href={`${basePath}${conQuery(searchParams, { pagina: pagina - 1 })}`}>
              <Boton variante="secundario" tamano="sm">Anterior</Boton>
            </Link>
          )}
          {pagina < totalPaginas && (
            <Link href={`${basePath}${conQuery(searchParams, { pagina: pagina + 1 })}`}>
              <Boton variante="secundario" tamano="sm">Siguiente</Boton>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
