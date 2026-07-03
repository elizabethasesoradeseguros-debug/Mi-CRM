"use client";

import { useActionState } from "react";
import { AlertCircle } from "lucide-react";
import { iniciarSesion } from "@/app/acciones/auth";
import { Campo, Entrada } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";

export function FormularioLogin({ destino }: { destino: string }) {
  const [estado, accion, pendiente] = useActionState(iniciarSesion, {});

  return (
    <form action={accion} className="space-y-4">
      <input type="hidden" name="destino" value={destino} />

      <Campo etiqueta="Correo" idCampo="correo" requerido>
        {(id) => (
          <Entrada
            id={id}
            name="correo"
            type="email"
            autoComplete="email"
            placeholder="tucorreo@ejemplo.com"
            required
          />
        )}
      </Campo>

      <Campo etiqueta="Contraseña" idCampo="contrasena" requerido>
        {(id) => (
          <Entrada
            id={id}
            name="contrasena"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            required
            minLength={8}
          />
        )}
      </Campo>

      {estado.error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl bg-peligro/10 p-3 text-sm text-peligro"
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{estado.error}</span>
        </div>
      )}

      <Boton
        type="submit"
        anchoCompleto
        cargando={pendiente}
        textoCargando="Entrando…"
      >
        Entrar
      </Boton>
    </form>
  );
}
