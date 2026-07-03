import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, FileJson, FileSpreadsheet } from "lucide-react";
import { auth } from "@/auth";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { FormularioRestaurar } from "./_componentes/FormularioRestaurar";

export const metadata: Metadata = { title: "Respaldar y restaurar" };

export default async function PaginaRespaldo() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");
  if (sesion.user.rol !== "ADMIN") redirect("/tablero");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver al panel admin
      </Link>

      <div>
        <h1 className="text-2xl font-semibold text-texto">Respaldar y restaurar</h1>
        <p className="text-texto-suave">Tus datos de clientes son el activo más valioso de tu negocio</p>
      </div>

      <Tarjeta padding="lg" className="space-y-3">
        <h2 className="text-lg font-semibold text-texto">Respaldar todo</h2>
        <p className="text-sm text-texto-suave">
          Descarga toda tu base para guardarla o restaurarla después. Nunca incluye contraseñas ni llaves. Los
          archivos adjuntos (PDF, fotos) no van en este respaldo por ser demasiado pesados.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="/api/exportar/respaldo"
            className="area-toque inline-flex items-center gap-2 rounded-xl bg-marca px-4 py-2.5 text-sm font-medium text-stone-900 hover:brightness-95"
          >
            <FileJson className="size-4" aria-hidden="true" /> Respaldo completo (.json)
          </a>
        </div>
        <div className="flex flex-wrap gap-3">
          <a
            href="/api/exportar/clientes"
            className="area-toque inline-flex items-center gap-2 rounded-xl border border-borde-fuerte px-4 py-2.5 text-sm font-medium text-texto hover:bg-borde/40"
          >
            <FileSpreadsheet className="size-4" aria-hidden="true" /> Clientes (.csv)
          </a>
          <a
            href="/api/exportar/pagos"
            className="area-toque inline-flex items-center gap-2 rounded-xl border border-borde-fuerte px-4 py-2.5 text-sm font-medium text-texto hover:bg-borde/40"
          >
            <FileSpreadsheet className="size-4" aria-hidden="true" /> Pagos (.csv)
          </a>
          <a
            href="/api/exportar/citas"
            className="area-toque inline-flex items-center gap-2 rounded-xl border border-borde-fuerte px-4 py-2.5 text-sm font-medium text-texto hover:bg-borde/40"
          >
            <FileSpreadsheet className="size-4" aria-hidden="true" /> Citas (.csv)
          </a>
        </div>
      </Tarjeta>

      <Tarjeta padding="lg" className="space-y-3">
        <h2 className="text-lg font-semibold text-texto">Restaurar desde respaldo</h2>
        <FormularioRestaurar />
      </Tarjeta>
    </div>
  );
}
