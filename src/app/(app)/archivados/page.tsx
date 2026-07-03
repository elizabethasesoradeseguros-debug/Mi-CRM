import type { Metadata } from "next";
import { Archive, RotateCcw } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { ClienteLink } from "@/components/ClienteLink";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { BotonAccionEstado } from "@/components/BotonAccionEstado";
import { Seleccion } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { ControlesPaginacion } from "@/components/listas/ControlesPaginacion";
import { formatoMoneda } from "@/lib/moneda";
import { formatoFechaCorta } from "@/lib/fechas";
import { restaurarCliente } from "@/app/acciones/embudo";

export const metadata: Metadata = { title: "Archivados" };

const POR_PAGINA = 25;

const ORDENES = [
  { valor: "reciente", etiqueta: "Más reciente" },
  { valor: "nombre", etiqueta: "Nombre (A–Z)" },
  { valor: "valor", etiqueta: "Valor (mayor primero)" },
] as const;

export default async function PaginaArchivados({
  searchParams,
}: {
  searchParams: Promise<{ vendedor?: string; orden?: string; pagina?: string }>;
}) {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");
  const sp = await searchParams;
  const esAdmin = sesion.user.rol === "ADMIN";
  const pagina = Math.max(1, Number(sp.pagina) || 1);
  const orden = ORDENES.some((o) => o.valor === sp.orden) ? sp.orden! : "reciente";

  const filtroBase = {
    eliminadoEn: null,
    estadoCartera: "ARCHIVADO",
    ...filtroPorRol(sesion.user),
    ...(esAdmin && sp.vendedor ? { vendedorId: sp.vendedor } : {}),
  };
  const ordenPrisma =
    orden === "nombre"
      ? { nombreCompleto: "asc" as const }
      : orden === "valor"
        ? { valorEstimado: "desc" as const }
        : { actualizadoEn: "desc" as const };

  const [clientes, total, configuracion, vendedores] = await Promise.all([
    prisma.cliente.findMany({
      where: filtroBase,
      orderBy: ordenPrisma,
      skip: (pagina - 1) * POR_PAGINA,
      take: POR_PAGINA,
    }),
    prisma.cliente.count({ where: filtroBase }),
    obtenerConfiguracion(),
    esAdmin ? prisma.usuario.findMany({ where: { activo: true, eliminadoEn: null }, orderBy: { nombre: "asc" } }) : Promise.resolve(undefined),
  ]);

  const spPlano: Record<string, string | undefined> = { vendedor: sp.vendedor, orden: sp.orden };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-texto">Archivados</h1>
          <p className="text-texto-suave">Guardados sin perder nada</p>
        </div>
        {(esAdmin || total > 0) && (
          <form action="/archivados" className="flex flex-wrap items-center gap-2">
            {esAdmin && (
              <Seleccion name="vendedor" defaultValue={sp.vendedor ?? ""} className="py-1.5 text-sm">
                <option value="">Cualquier vendedor</option>
                {vendedores?.map((v) => (
                  <option key={v.id} value={v.id}>{v.nombre}</option>
                ))}
              </Seleccion>
            )}
            <Seleccion name="orden" defaultValue={orden} className="py-1.5 text-sm">
              {ORDENES.map((o) => (
                <option key={o.valor} value={o.valor}>{o.etiqueta}</option>
              ))}
            </Seleccion>
            <Boton type="submit" variante="secundario" tamano="sm">Aplicar</Boton>
          </form>
        )}
      </div>

      {clientes.length === 0 ? (
        <EstadoVacio icono={<Archive />} titulo="No hay nada archivado" descripcion="Archivar un cliente lo guarda sin borrar nada; podrás restaurarlo cuando quieras." />
      ) : (
        <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
          {clientes.map((cliente) => (
            <li key={cliente.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
              <div>
                <ClienteLink id={cliente.id} nombre={cliente.nombreCompleto} />
                <p className="text-sm text-texto-suave">
                  {formatoMoneda(cliente.valorEstimado, configuracion.moneda)} · Archivado el {formatoFechaCorta(cliente.actualizadoEn)}
                </p>
              </div>
              <BotonAccionEstado
                accion={restaurarCliente.bind(null, cliente.id)}
                mensajeExito={`${cliente.nombreCompleto} se restauró.`}
                icono={<RotateCcw className="size-4" />}
              >
                Restaurar
              </BotonAccionEstado>
            </li>
          ))}
        </ul>
      )}

      <ControlesPaginacion basePath="/archivados" searchParams={spPlano} pagina={pagina} porPagina={POR_PAGINA} total={total} />
    </div>
  );
}
