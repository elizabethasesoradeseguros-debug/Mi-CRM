import type { Metadata } from "next";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { FormularioLogin } from "./FormularioLogin";

export const metadata: Metadata = { title: "Entrar" };

export default async function PaginaLogin({
  searchParams,
}: {
  searchParams: Promise<{ desde?: string }>;
}) {
  const { desde } = await searchParams;
  const configuracion = await obtenerConfiguracion();

  return (
    <main className="flex min-h-dvh items-center justify-center bg-fondo px-4">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-marca text-2xl font-bold text-stone-900">
            {configuracion.nombreNegocio.charAt(0).toUpperCase()}
          </div>
          <h1 className="text-2xl font-semibold text-texto">
            {configuracion.nombreNegocio}
          </h1>
          <p className="mt-1 text-texto-suave">Entra a tu CRM</p>
        </div>

        <div className="rounded-tarjeta border border-borde bg-superficie p-6 shadow-suave">
          <FormularioLogin destino={desde ?? "/tablero"} />
        </div>
      </div>
    </main>
  );
}
