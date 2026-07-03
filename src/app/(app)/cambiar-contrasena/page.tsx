import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { KeyRound } from "lucide-react";
import { auth } from "@/auth";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { FormularioCambiarContrasena } from "@/components/FormularioCambiarContrasena";

export const metadata: Metadata = { title: "Cambiar contraseña" };

export default async function PaginaCambiarContrasena() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  return (
    <div className="mx-auto max-w-md space-y-6">
      <div className="text-center">
        <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full bg-marca/15 text-stone-700 dark:text-marca">
          <KeyRound className="size-6" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-semibold text-texto">Cambia tu contraseña</h1>
        <p className="text-texto-suave">
          {sesion.user.debeCambiarContrasena
            ? "Por seguridad, primero elige una contraseña nueva antes de seguir."
            : "Elige una contraseña nueva para tu cuenta."}
        </p>
      </div>
      <Tarjeta padding="lg">
        <FormularioCambiarContrasena />
      </Tarjeta>
    </div>
  );
}
