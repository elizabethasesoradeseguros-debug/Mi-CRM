import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";
import { FormularioPago } from "./_componentes/FormularioPago";

export const metadata: Metadata = { title: "Registrar pago" };

export default async function PaginaNuevoPago({
  searchParams,
}: {
  searchParams: Promise<{ clienteId?: string }>;
}) {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const { clienteId } = await searchParams;

  const [clientes, metodos] = await Promise.all([
    prisma.cliente.findMany({
      where: { eliminadoEn: null, estadoCartera: { not: "ARCHIVADO" }, ...filtroPorRol(sesion.user) },
      orderBy: { nombreCompleto: "asc" },
      select: { id: true, nombreCompleto: true },
    }),
    prisma.metodoPago.findMany({ where: { archivado: false }, orderBy: { orden: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Link href="/pagos" className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver a pagos
      </Link>
      <div>
        <h1 className="text-2xl font-semibold text-texto">Registrar pago</h1>
      </div>
      <FormularioPago clientes={clientes} metodos={metodos} clienteIdInicial={clienteId} />
    </div>
  );
}
