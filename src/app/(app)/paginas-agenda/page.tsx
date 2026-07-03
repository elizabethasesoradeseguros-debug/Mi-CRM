import type { Metadata } from "next";
import Image from "next/image";
import { Download } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { obtenerUrlBase } from "@/lib/url";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { BotonCopiar } from "@/components/BotonCopiar";
import { InterruptorLiga } from "./_componentes/InterruptorLiga";

export const metadata: Metadata = { title: "Páginas de agenda" };

export default async function PaginaPaginasAgenda() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const urlBase = await obtenerUrlBase();
  const usuarios = await prisma.usuario.findMany({
    where: {
      eliminadoEn: null,
      ...(sesion.user.rol === "ADMIN" ? {} : { id: sesion.user.id }),
    },
    orderBy: { nombre: "asc" },
  });

  const conteos = await Promise.all(
    usuarios.map((u) =>
      prisma.cita.count({ where: { vendedorId: u.id, origen: `Agenda ${u.nombre}` } })
    )
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-texto">Páginas de agenda</h1>
        <p className="text-texto-suave">Tu liga para que te agenden solos</p>
      </div>

      <div className="space-y-4">
        {usuarios.map((usuario, indice) => {
          const liga = usuario.ligaAgendaSlug ? `${urlBase}/agendar/${usuario.ligaAgendaSlug}` : null;
          return (
            <Tarjeta key={usuario.id} className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div
                className="flex size-12 shrink-0 items-center justify-center rounded-full font-bold text-stone-900"
                style={{ backgroundColor: usuario.avatarColor }}
              >
                {usuario.nombre.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-texto">{usuario.nombre}</p>
                {liga ? (
                  <code className="block truncate text-sm text-texto-suave">{liga}</code>
                ) : (
                  <p className="text-sm text-texto-suave">Aún sin liga generada.</p>
                )}
                <p className="mt-1 text-sm text-texto-suave">
                  {conteos[indice]} cita{conteos[indice] === 1 ? "" : "s"} generada{conteos[indice] === 1 ? "" : "s"} por esta liga
                </p>
              </div>
              {liga && (
                <div className="flex flex-wrap items-center gap-2">
                  <BotonCopiar texto={liga} etiqueta="Copiar" />
                  <a
                    href={`/api/qr?texto=${encodeURIComponent(liga)}&nombre=agenda-${usuario.ligaAgendaSlug}`}
                    className="area-toque inline-flex items-center gap-1.5 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-medium text-texto hover:bg-borde/40"
                  >
                    <Download className="size-4" aria-hidden="true" /> QR
                  </a>
                  <Image
                    src={`/api/qr?texto=${encodeURIComponent(liga)}&nombre=agenda-${usuario.ligaAgendaSlug}`}
                    alt={`QR de la agenda de ${usuario.nombre}`}
                    width={56}
                    height={56}
                    unoptimized
                    className="rounded-lg border border-borde"
                  />
                  <InterruptorLiga usuarioId={usuario.id} activa={usuario.ligaAgendaActiva} />
                </div>
              )}
            </Tarjeta>
          );
        })}
      </div>
    </div>
  );
}
