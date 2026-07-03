import type { Metadata } from "next";
import Link from "next/link";
import { Trophy, XCircle, Archive } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { TableroEmbudo } from "./_componentes/TableroEmbudo";

export const metadata: Metadata = { title: "Embudo" };

export default async function PaginaEmbudo() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const filtroRol = filtroPorRol(sesion.user);

  const [etapas, clientes, configuracion, conteoCompletados, conteoPerdidos, conteoArchivados] =
    await Promise.all([
      prisma.etapaEmbudo.findMany({ where: { archivada: false }, orderBy: { orden: "asc" } }),
      prisma.cliente.findMany({
        where: { eliminadoEn: null, estadoCartera: "ACTIVO", ...filtroRol },
        select: {
          id: true,
          nombreCompleto: true,
          valorEstimado: true,
          temperatura: true,
          proximaAccionFecha: true,
          etapaCambiadaEn: true,
          etapaId: true,
        },
        orderBy: { valorEstimado: "desc" },
      }),
      obtenerConfiguracion(),
      prisma.cliente.count({ where: { eliminadoEn: null, estadoCartera: "GANADO", ...filtroRol } }),
      prisma.cliente.count({ where: { eliminadoEn: null, estadoCartera: "PERDIDO", ...filtroRol } }),
      prisma.cliente.count({ where: { eliminadoEn: null, estadoCartera: "ARCHIVADO", ...filtroRol } }),
    ]);

  const clientesSerializados = clientes.map((c) => ({
    ...c,
    proximaAccionFecha: c.proximaAccionFecha?.toISOString() ?? null,
    etapaCambiadaEn: c.etapaCambiadaEn.toISOString(),
  }));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="flex items-center gap-1.5 text-2xl font-semibold text-texto">
          Embudo
          <InfoTooltip>
            Arrastra cada cliente a la etapa en la que va. Abajo de cada columna ves cuánto dinero hay ahí.
          </InfoTooltip>
        </h1>
        <p className="text-texto-suave">Mueve a cada cliente hacia la venta</p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/completados"
          className="area-toque inline-flex items-center gap-2 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-medium text-texto hover:bg-borde/40"
        >
          <Trophy className="size-4 text-acento-completados" aria-hidden="true" /> Completados ({conteoCompletados})
        </Link>
        <Link
          href="/perdidos"
          className="area-toque inline-flex items-center gap-2 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-medium text-texto hover:bg-borde/40"
        >
          <XCircle className="size-4 text-acento-perdidos" aria-hidden="true" /> Perdidos ({conteoPerdidos})
        </Link>
        <Link
          href="/archivados"
          className="area-toque inline-flex items-center gap-2 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-medium text-texto hover:bg-borde/40"
        >
          <Archive className="size-4 text-acento-archivados" aria-hidden="true" /> Archivados ({conteoArchivados})
        </Link>
      </div>

      <TableroEmbudo
        etapas={etapas}
        clientesIniciales={clientesSerializados}
        moneda={configuracion.moneda}
        umbralEstancamientoDias={configuracion.umbralEstancamientoDias}
      />
    </div>
  );
}
