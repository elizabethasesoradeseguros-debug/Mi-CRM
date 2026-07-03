import type { Metadata } from "next";
import { Trophy, RotateCcw } from "lucide-react";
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
import { reactivarGanado } from "@/app/acciones/embudo";

export const metadata: Metadata = { title: "Completados" };

const POR_PAGINA = 25;

const ORDENES = [
  { valor: "reciente", etiqueta: "Más reciente" },
  { valor: "nombre", etiqueta: "Nombre (A–Z)" },
  { valor: "valor", etiqueta: "Valor (mayor primero)" },
] as const;

export default async function PaginaCompletados({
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
    estadoCartera: "GANADO",
    ...filtroPorRol(sesion.user),
    ...(esAdmin && sp.vendedor ? { vendedorId: sp.vendedor } : {}),
  };
  const ordenPrisma =
    orden === "nombre"
      ? { nombreCompleto: "asc" as const }
      : orden === "valor"
        ? { valorEstimado: "desc" as const }
        : { actualizadoEn: "desc" as const };

  const [clientes, total, agregadoTotal, configuracion, vendedores] = await Promise.all([
    prisma.cliente.findMany({
      where: filtroBase,
      orderBy: ordenPrisma,
      skip: (pagina - 1) * POR_PAGINA,
      take: POR_PAGINA,
    }),
    prisma.cliente.count({ where: filtroBase }),
    prisma.cliente.aggregate({ where: filtroBase, _sum: { valorEstimado: true } }),
    obtenerConfiguracion(),
    esAdmin ? prisma.usuario.findMany({ where: { activo: true, eliminadoEn: null }, orderBy: { nombre: "asc" } }) : Promise.resolve(undefined),
  ]);

  const totalGanado = agregadoTotal._sum.valorEstimado ?? 0;
  const spPlano: Record<string, string | undefined> = { vendedor: sp.vendedor, orden: sp.orden };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-texto">Completados</h1>
          <p className="text-texto-suave">Tu muro de victorias</p>
        </div>
        {(esAdmin || total > 0) && (
          <form action="/completados" className="flex flex-wrap items-center gap-2">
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
        <EstadoVacio
          icono={<Trophy />}
          titulo="Aún no tienes clientes completados"
          descripcion="Cierra tu primera venta y aparecerá aquí 🎉"
        />
      ) : (
        <>
          <div className="rounded-tarjeta border border-borde bg-acento-completados/10 p-4">
            <p className="text-sm text-texto-suave">Total ganado</p>
            <p className="text-3xl font-bold text-acento-completados">
              {formatoMoneda(totalGanado, configuracion.moneda)}
            </p>
          </div>
          <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
            {clientes.map((cliente) => (
              <li key={cliente.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                <div>
                  <ClienteLink id={cliente.id} nombre={cliente.nombreCompleto} />
                  <p className="text-sm text-texto-suave">
                    {formatoMoneda(cliente.valorEstimado, configuracion.moneda)} · {formatoFechaCorta(cliente.actualizadoEn)}
                  </p>
                </div>
                <BotonAccionEstado
                  accion={reactivarGanado.bind(null, cliente.id)}
                  mensajeExito={`${cliente.nombreCompleto} se reactivó.`}
                  icono={<RotateCcw className="size-4" />}
                >
                  Reactivar
                </BotonAccionEstado>
              </li>
            ))}
          </ul>
        </>
      )}

      <ControlesPaginacion basePath="/completados" searchParams={spPlano} pagina={pagina} porPagina={POR_PAGINA} total={total} />
    </div>
  );
}
