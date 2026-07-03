import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede } from "@/lib/permisos";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { formatoMoneda } from "@/lib/moneda";
import { formatoFechaCorta, soloDia } from "@/lib/fechas";
import { BotonImprimir } from "./_componentes/BotonImprimir";

export const metadata = { title: "Recibo" };

export default async function PaginaRecibo({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const [pago, configuracion] = await Promise.all([
    prisma.pago.findUnique({
      where: { id },
      include: { cliente: true, registradoPor: { select: { nombre: true } } },
    }),
    obtenerConfiguracion(),
  ]);

  if (!pago || pago.eliminadoEn) notFound();
  if (!puede(sesion.user, "ver", { vendedorId: pago.cliente.vendedorId })) {
    redirect("/pagos");
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <Link href="/pagos" className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto print:hidden">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver a pagos
      </Link>

      <div className="flex justify-end print:hidden">
        <BotonImprimir />
      </div>

      <div className="rounded-tarjeta border border-borde bg-superficie p-8 shadow-suave print:border-none print:shadow-none">
        <div className="mb-6 flex items-center justify-between border-b border-borde pb-6">
          <div className="flex items-center gap-3">
            <div className="flex size-12 items-center justify-center rounded-xl bg-marca text-lg font-bold text-stone-900">
              {configuracion.nombreNegocio.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-semibold text-texto">{configuracion.nombreNegocio}</p>
              <p className="text-sm text-texto-suave">{configuracion.giroIndustria}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm text-texto-suave">Recibo</p>
            <p className="text-xl font-bold text-texto">#{String(pago.folio).padStart(5, "0")}</p>
          </div>
        </div>

        <dl className="space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-texto-suave">Cliente</dt>
            <dd className="font-medium text-texto">{pago.cliente.nombreCompleto}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-texto-suave">Concepto</dt>
            <dd className="font-medium text-texto">{pago.concepto ?? "Pago de servicios"}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-texto-suave">Método</dt>
            <dd className="font-medium text-texto">{pago.metodoTexto}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-texto-suave">Fecha</dt>
            <dd className="font-medium text-texto">
              {pago.fechaPago ? formatoFechaCorta(soloDia(pago.fechaPago)) : "Pendiente de pago"}
            </dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-texto-suave">Registrado por</dt>
            <dd className="font-medium text-texto">{pago.registradoPor.nombre}</dd>
          </div>
        </dl>

        <div className="mt-6 flex items-center justify-between rounded-xl bg-marca/10 p-4">
          <span className="font-semibold text-texto">Total</span>
          <span className="text-2xl font-bold text-texto">{formatoMoneda(pago.monto, configuracion.moneda)}</span>
        </div>

        <p className="mt-8 text-center text-xs text-texto-suave">Gracias por tu confianza.</p>
      </div>
    </div>
  );
}
