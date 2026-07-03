"use client";

import { useActionState, useEffect } from "react";
import { Campo, Entrada, Seleccion } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { ROLES, NOMBRES_ROL } from "@/lib/constantes";
import type { EstadoUsuario } from "@/app/acciones/admin";
import { claveFormulario } from "@/lib/formularios";

interface ValoresIniciales {
  nombre?: string;
  correo?: string;
  rol?: string;
  metaMensualMonto?: number | null;
  metaMensualClientes?: number | null;
  comisionPorcentaje?: number | null;
}

export function FormularioUsuario({
  accion,
  valoresIniciales,
  textoBoton = "Guardar",
  onExito,
}: {
  accion: (estado: EstadoUsuario, formData: FormData) => Promise<EstadoUsuario>;
  valoresIniciales?: ValoresIniciales;
  textoBoton?: string;
  onExito?: (estado: EstadoUsuario) => void;
}) {
  const [estado, ejecutarAccion, pendiente] = useActionState(accion, {});

  useEffect(() => {
    if (estado.ok) onExito?.(estado);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);

  const v = { ...valoresIniciales, ...estado.valoresEnviados };
  const error = (campo: string) => estado.camposError?.[campo];

  return (
    <form key={claveFormulario(estado)} action={ejecutarAccion} className="space-y-4">
      {estado.error && (
        <p className="rounded-lg bg-peligro/10 px-3 py-2 text-sm font-medium text-peligro" role="alert">
          {estado.error}
        </p>
      )}

      <Campo etiqueta="Nombre completo" idCampo="nombre" error={error("nombre")} requerido>
        {(id) => (
          <Entrada id={id} name="nombre" defaultValue={v.nombre} conError={!!error("nombre")} required />
        )}
      </Campo>

      <Campo etiqueta="Correo" idCampo="correo" error={error("correo")} requerido>
        {(id) => (
          <Entrada
            id={id}
            name="correo"
            type="email"
            defaultValue={v.correo}
            conError={!!error("correo")}
            required
          />
        )}
      </Campo>

      <Campo etiqueta="Rol" idCampo="rol" error={error("rol")} requerido>
        {(id) => (
          <Seleccion id={id} name="rol" defaultValue={v.rol ?? "VENDEDOR"} conError={!!error("rol")}>
            {ROLES.map((rol) => (
              <option key={rol} value={rol}>
                {NOMBRES_ROL[rol]}
              </option>
            ))}
          </Seleccion>
        )}
      </Campo>

      <div className="grid grid-cols-2 gap-3">
        <Campo etiqueta="Meta mensual ($)" idCampo="metaMensualMonto" ayuda="Opcional">
          {(id) => (
            <Entrada
              id={id}
              name="metaMensualMonto"
              type="number"
              min={0}
              step="any"
              defaultValue={v.metaMensualMonto ?? ""}
            />
          )}
        </Campo>
        <Campo etiqueta="Meta mensual (clientes)" idCampo="metaMensualClientes" ayuda="Opcional">
          {(id) => (
            <Entrada
              id={id}
              name="metaMensualClientes"
              type="number"
              min={0}
              defaultValue={v.metaMensualClientes ?? ""}
            />
          )}
        </Campo>
      </div>

      <Campo etiqueta="Comisión (%)" idCampo="comisionPorcentaje" ayuda="Opcional — déjalo vacío si no aplica">
        {(id) => (
          <Entrada
            id={id}
            name="comisionPorcentaje"
            type="number"
            min={0}
            max={100}
            step="any"
            defaultValue={v.comisionPorcentaje ?? ""}
          />
        )}
      </Campo>

      <Boton type="submit" cargando={pendiente} anchoCompleto>
        {textoBoton}
      </Boton>
    </form>
  );
}
