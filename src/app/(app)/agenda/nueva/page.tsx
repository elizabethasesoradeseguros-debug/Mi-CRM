import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";
import { aFechaISO } from "@/lib/fechas";
import { FormularioCita } from "./_componentes/FormularioCita";

export const metadata: Metadata = { title: "Agendar cita" };

export default async function PaginaNuevaCita({
  searchParams,
}: {
  searchParams: Promise<{ fecha?: string; hora?: string; clienteId?: string }>;
}) {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const { fecha, hora, clienteId } = await searchParams;

  const clientes = await prisma.cliente.findMany({
    where: { eliminadoEn: null, estadoCartera: "ACTIVO", ...filtroPorRol(sesion.user) },
    orderBy: { nombreCompleto: "asc" },
    select: { id: true, nombreCompleto: true },
  });

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <Link href="/agenda" className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver a la agenda
      </Link>
      <div>
        <h1 className="text-2xl font-semibold text-texto">Agendar cita</h1>
      </div>
      <FormularioCita
        clientes={clientes}
        clienteIdInicial={clienteId}
        fechaInicial={fecha ?? aFechaISO(new Date())}
        horaInicial={hora ?? "09:00"}
      />
    </div>
  );
}
