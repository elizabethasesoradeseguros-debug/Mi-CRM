import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { ImportadorCSV } from "./_componentes/ImportadorCSV";

export const metadata: Metadata = { title: "Importar clientes" };

export default async function PaginaImportarClientes() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/clientes" className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver a clientes
      </Link>
      <div>
        <h1 className="text-2xl font-semibold text-texto">Importar clientes desde CSV</h1>
        <p className="text-texto-suave">Trae tu lista de Excel o Google Sheets en unos clics.</p>
      </div>
      <ImportadorCSV />
    </div>
  );
}
