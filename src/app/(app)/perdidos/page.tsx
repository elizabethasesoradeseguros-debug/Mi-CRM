import type { Metadata } from "next";
import { XCircle, RotateCcw } from "lucide-react";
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
import { reactivarPerdido } from "@/app/acciones/embudo";

export const metadata: Metadata = { title: "Perdidos" };

const POR_PAGINA = 25;

const ORDENES = [
  { valor: "reciente", etiqueta: "Más reciente" },
  { valor: "nombre", etiqueta: "Nombre (A–Z)" },
  { valor: "valor", etiqueta: "Valor (mayor primero)" },
] as const;

export default async function PaginaPerdidos({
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
    estadoCartera: "PERDIDO",
    ...filtroPorRol(sesion.user),
    ...(esAdmin && sp.vendedor ? { vendedorId: sp.vendedor } : {}),
  };
  const ordenPrisma =
    orden === "nombre"
      ? { nombreCompleto: "asc" as const }
      : orden === "valor"
        ? { valorEstimado: "desc" as const }
        : { actualizadoEn: "desc" as const };

  const [clientes, total, todosParaMotivos, configuracion, vendedores] = await Promise.all([
    prisma.cliente.findMany({
      where: filtroBase,
      include: { motivoPerdida: true },
      orderBy: ordenPrisma,
      skip: (pagina - 1) * POR_PAGINA,
      take: POR_PAGINA,
    }),
    prisma.cliente.count({ where: filtroBase }),
    prisma.cliente.findMany({ where: filtroBase, select: { motivoPerdida: { select: { texto: true } } } }),
    obtenerConfiguracion(),
    esAdmin ? prisma.usuario.findMany({ where: { activo: true, eliminadoEn: null }, orderBy: { nombre: "asc" } }) : Promise.resolve(undefined),
  ]);

  const motivosMasComunes = Object.entries(
    todosParaMotivos.reduce<Record<string, number>>((mapa, c) => {
      const clave = c.motivoPerdida?.texto ?? "Otro";
      mapa[clave] = (mapa[clave] ?? 0) + 1;
      return mapa;
    }, {})
  ).sort((a, b) => b[1] - a[1]);

  const spPlano: Record<string, string | undefined> = { vendedor: sp.vendedor, orden: sp.orden };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-texto">Perdidos</h1>
          <p className="text-texto-suave">Aprende por qué y reactiva</p>
        </div>
        {(esAdmin || total > 0) && (
          <form action="/perdidos" className="flex flex-wrap items-center gap-2">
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
        <EstadoVacio icono={<XCircle />} titulo="No hay clientes perdidos" descripcion="Cuando marques a alguien como perdido, aparecerá aquí con el motivo." />
      ) : (
        <>
          {motivosMasComunes.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {motivosMasComunes.map(([motivo, cantidad]) => (
                <span key={motivo} className="rounded-full bg-borde/50 px-3 py-1.5 text-sm text-texto-suave">
                  {motivo}: <strong className="text-texto">{cantidad}</strong>
                </span>
              ))}
            </div>
          )}
          <ul className="divide-y divide-borde rounded-tarjeta border border-borde">
            {clientes.map((cliente) => (
              <li key={cliente.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5">
                <div>
                  <ClienteLink id={cliente.id} nombre={cliente.nombreCompleto} />
                  <p className="text-sm text-texto-suave">
                    {formatoMoneda(cliente.valorEstimado, configuracion.moneda)} · {cliente.motivoPerdida?.texto ?? "Otro"}
                    {cliente.motivoPerdidaTexto ? ` — ${cliente.motivoPerdidaTexto}` : ""} · {formatoFechaCorta(cliente.actualizadoEn)}
                  </p>
                </div>
                <BotonAccionEstado
                  accion={reactivarPerdido.bind(null, cliente.id)}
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

      <ControlesPaginacion basePath="/perdidos" searchParams={spPlano} pagina={pagina} porPagina={POR_PAGINA} total={total} />
    </div>
  );
}
