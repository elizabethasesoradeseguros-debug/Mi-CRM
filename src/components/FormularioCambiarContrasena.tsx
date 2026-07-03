"use client";

import { useActionState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Campo, Entrada } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { useToast } from "@/components/ui/ToastProvider";
import { cambiarMiContrasena } from "@/app/acciones/miCuenta";
import { claveFormulario } from "@/lib/formularios";

export function FormularioCambiarContrasena({ redirigirAlExito = true }: { redirigirAlExito?: boolean }) {
  const [estado, ejecutarAccion, pendiente] = useActionState(cambiarMiContrasena, {});
  const { update } = useSession();
  const router = useRouter();
  const toast = useToast();

  useEffect(() => {
    if (!estado.ok) return;
    (async () => {
      await update({ debeCambiarContrasena: false });
      toast.exito("Tu contraseña se cambió. ¡Listo!");
      if (redirigirAlExito) router.push("/tablero");
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);

  const error = (campo: string) => estado.camposError?.[campo];

  return (
    <form key={claveFormulario(estado)} action={ejecutarAccion} className="space-y-4">
      {estado.error && (
        <p className="rounded-lg bg-peligro/10 px-3 py-2 text-sm font-medium text-peligro" role="alert">
          {estado.error}
        </p>
      )}

      <Campo etiqueta="Contraseña actual" idCampo="contrasenaActual" error={error("contrasenaActual")} requerido>
        {(id) => (
          <Entrada id={id} name="contrasenaActual" type="password" autoComplete="current-password" conError={!!error("contrasenaActual")} required />
        )}
      </Campo>

      <Campo etiqueta="Contraseña nueva" idCampo="contrasenaNueva" error={error("contrasenaNueva")} ayuda="Al menos 8 caracteres." requerido>
        {(id) => (
          <Entrada id={id} name="contrasenaNueva" type="password" autoComplete="new-password" conError={!!error("contrasenaNueva")} required minLength={8} />
        )}
      </Campo>

      <Campo etiqueta="Confirma la contraseña nueva" idCampo="confirmarContrasena" error={error("confirmarContrasena")} requerido>
        {(id) => (
          <Entrada id={id} name="confirmarContrasena" type="password" autoComplete="new-password" conError={!!error("confirmarContrasena")} required minLength={8} />
        )}
      </Campo>

      <Boton type="submit" cargando={pendiente} anchoCompleto>
        Cambiar contraseña
      </Boton>
    </form>
  );
}
