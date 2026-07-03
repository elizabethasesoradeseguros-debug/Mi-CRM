import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { crearCliente } from "@/app/acciones/clientes";
import { FormularioCliente } from "../_componentes/FormularioCliente";

export const metadata: Metadata = { title: "Agregar cliente" };

export default async function PaginaNuevoCliente() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const [etapas, vendedores] = await Promise.all([
    prisma.etapaEmbudo.findMany({
      where: { archivada: false },
      orderBy: { orden: "asc" },
      select: { id: true, nombre: true },
    }),
    sesion.user.rol === "ADMIN"
      ? prisma.usuario.findMany({
          where: { activo: true, eliminadoEn: null },
          orderBy: { nombre: "asc" },
          select: { id: true, nombre: true },
        })
      : Promise.resolve(undefined),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href="/clientes" className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver a clientes
      </Link>
      <div>
        <h1 className="text-2xl font-semibold text-texto">Agregar cliente</h1>
        <p className="text-texto-suave">Captura lo esencial; puedes completar el resto después.</p>
      </div>

      <FormularioCliente
        accion={crearCliente}
        etapas={etapas}
        vendedores={vendedores}
        valoresIniciales={vendedores ? { vendedorId: sesion.user.id } : undefined}
        textoBoton="Agregar cliente"
      />
    </div>
  );
}
