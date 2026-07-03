"use client";

import { useActionState, useState } from "react";
import { AlertTriangle, CheckCircle2, Upload } from "lucide-react";
import { Boton } from "@/components/ui/Boton";
import { restaurarRespaldo } from "@/app/acciones/respaldo";
import { claveFormulario } from "@/lib/formularios";

export function FormularioRestaurar() {
  const [estado, ejecutarAccion, pendiente] = useActionState(restaurarRespaldo, {});
  const [entendido, setEntendido] = useState(false);
  const [archivoElegido, setArchivoElegido] = useState(false);

  return (
    <form key={claveFormulario(estado)} action={ejecutarAccion} className="space-y-4">
      <div className="flex items-start gap-2 rounded-xl bg-advertencia/10 p-3 text-sm text-texto">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-advertencia" aria-hidden="true" />
        <span>
          Esto va a <strong>agregar o reemplazar</strong> datos en tu base a partir del archivo que elijas.
          No borra lo que no esté en el respaldo, pero sí sobrescribe lo que coincida. ¿Seguro que quieres continuar?
        </span>
      </div>

      <input
        type="file"
        name="archivo"
        accept="application/json"
        required
        onChange={(e) => setArchivoElegido(!!e.target.files?.length)}
        className="area-toque w-full rounded-xl border border-borde-fuerte bg-superficie px-3.5 py-2.5 text-sm text-texto"
      />

      {archivoElegido && (
        <label className="flex items-start gap-2 text-sm text-texto">
          <input
            type="checkbox"
            checked={entendido}
            onChange={(e) => setEntendido(e.target.checked)}
            className="mt-0.5 size-4 shrink-0"
          />
          Entiendo que esto puede agregar o reemplazar datos en mi base.
        </label>
      )}

      {estado.error && (
        <p className="rounded-lg bg-peligro/10 px-3 py-2 text-sm font-medium text-peligro" role="alert">
          {estado.error}
        </p>
      )}
      {estado.ok && estado.resumen && (
        <p className="flex items-start gap-2 rounded-lg bg-exito/10 px-3 py-2 text-sm text-texto">
          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-exito" aria-hidden="true" />
          {estado.resumen}
        </p>
      )}

      <Boton
        type="submit"
        variante="peligro"
        cargando={pendiente}
        disabled={!archivoElegido || !entendido}
        iconoIzquierda={<Upload className="size-4" aria-hidden="true" />}
      >
        Restaurar desde este respaldo
      </Boton>
    </form>
  );
}
