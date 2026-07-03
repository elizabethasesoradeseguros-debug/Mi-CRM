import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ModalNuevoUsuario } from "./_componentes/ModalNuevoUsuario";
import { TablaUsuarios } from "./_componentes/TablaUsuarios";

export const metadata: Metadata = { title: "Usuarios" };

export default async function PaginaUsuarios() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");
  if (sesion.user.rol !== "ADMIN") redirect("/tablero");

  const usuarios = await prisma.usuario.findMany({
    where: { eliminadoEn: null },
    orderBy: [{ activo: "desc" }, { nombre: "asc" }],
    select: {
      id: true,
      nombre: true,
      correo: true,
      rol: true,
      activo: true,
      avatarColor: true,
      metaMensualMonto: true,
      metaMensualClientes: true,
      comisionPorcentaje: true,
      _count: { select: { clientes: true } },
    },
  });

  const filas = usuarios.map((u) => ({
    id: u.id,
    nombre: u.nombre,
    correo: u.correo,
    rol: u.rol,
    activo: u.activo,
    avatarColor: u.avatarColor,
    metaMensualMonto: u.metaMensualMonto,
    metaMensualClientes: u.metaMensualClientes,
    comisionPorcentaje: u.comisionPorcentaje,
    clientesActivos: u._count.clientes,
  }));

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver al panel admin
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-texto">Usuarios</h1>
          <p className="text-texto-suave">Alta, roles, metas y contraseñas de tu equipo</p>
        </div>
        <ModalNuevoUsuario />
      </div>

      <TablaUsuarios usuarios={filas} miId={sesion.user.id} />
    </div>
  );
}
