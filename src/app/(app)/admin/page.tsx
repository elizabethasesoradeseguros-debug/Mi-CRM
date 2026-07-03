import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Users,
  Building2,
  ScrollText,
  DatabaseBackup,
  Trash2,
  Archive,
  ArrowRight,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Tarjeta } from "@/components/ui/Tarjeta";

export const metadata: Metadata = { title: "Panel admin" };

const TARJETAS = [
  {
    href: "/admin/usuarios",
    icono: Users,
    titulo: "Usuarios",
    descripcion: "Alta, roles, metas y resetear contraseñas",
  },
  {
    href: "/admin/negocio",
    icono: Building2,
    titulo: "Configuración del negocio",
    descripcion: "Moneda, horario, etapas, motivos y métodos de pago",
  },
  {
    href: "/admin/actividad",
    icono: ScrollText,
    titulo: "Actividad del equipo",
    descripcion: "Bitácora de auditoría y avance por vendedor",
  },
  {
    href: "/admin/respaldo",
    icono: DatabaseBackup,
    titulo: "Respaldar y restaurar",
    descripcion: "Descarga toda tu base o restaura desde un respaldo",
  },
  {
    href: "/papelera",
    icono: Trash2,
    titulo: "Papelera",
    descripcion: "Lo borrado en los últimos 30 días",
  },
  {
    href: "/archivados",
    icono: Archive,
    titulo: "Archivados",
    descripcion: "Guardados sin perder nada",
  },
] as const;

export default async function PaginaAdmin() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");
  if (sesion.user.rol !== "ADMIN") redirect("/tablero");

  const [usuariosActivos, clientesActivos, enPapelera] = await Promise.all([
    prisma.usuario.count({ where: { activo: true, eliminadoEn: null } }),
    prisma.cliente.count({ where: { eliminadoEn: null } }),
    prisma.cliente.count({ where: { eliminadoEn: { not: null } } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-texto">Panel admin</h1>
        <p className="text-texto-suave">Tu equipo, tus datos, tu negocio</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Tarjeta padding="md">
          <p className="text-sm text-texto-suave">Usuarios activos</p>
          <p className="text-2xl font-semibold text-texto">{usuariosActivos}</p>
        </Tarjeta>
        <Tarjeta padding="md">
          <p className="text-sm text-texto-suave">Clientes en la base</p>
          <p className="text-2xl font-semibold text-texto">{clientesActivos}</p>
        </Tarjeta>
        <Tarjeta padding="md">
          <p className="text-sm text-texto-suave">En la papelera</p>
          <p className="text-2xl font-semibold text-texto">{enPapelera}</p>
        </Tarjeta>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TARJETAS.map((tarjeta) => {
          const Icono = tarjeta.icono;
          return (
            <Link key={tarjeta.href} href={tarjeta.href}>
              <Tarjeta elevaAlPasar padding="md" className="flex h-full flex-col gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-marca/15 text-stone-700 dark:text-marca">
                  <Icono className="size-5" aria-hidden="true" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-texto">{tarjeta.titulo}</p>
                  <p className="text-sm text-texto-suave">{tarjeta.descripcion}</p>
                </div>
                <span className="inline-flex items-center gap-1 text-sm font-medium text-marca">
                  Entrar <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Tarjeta>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
