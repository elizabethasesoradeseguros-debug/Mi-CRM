"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Campo, Entrada, Seleccion, AreaTexto } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { crearCita, type EstadoCita } from "@/app/acciones/citas";
import { claveFormulario } from "@/lib/formularios";

interface OpcionCliente {
  id: string;
  nombreCompleto: string;
}

export function FormularioCita({
  clientes,
  clienteIdInicial,
  fechaInicial,
  horaInicial,
}: {
  clientes: OpcionCliente[];
  clienteIdInicial?: string;
  fechaInicial: string;
  horaInicial: string;
}) {
  const router = useRouter();
  const [estado, accion, pendiente] = useActionState<EstadoCita, FormData>(crearCita, {});

  // Si el servidor rechazó el envío, se usa lo que la persona ya había
  // escrito (nunca un formulario vacío otra vez — ver src/lib/formularios.ts).
  const v = estado.valoresEnviados;

  return (
    <form
      key={claveFormulario(estado)}
      action={accion}
      className="space-y-4 rounded-tarjeta border border-borde bg-superficie p-5"
    >
      {estado.error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl bg-peligro/10 p-3 text-sm text-peligro">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{estado.error}</span>
        </div>
      )}

      <Campo etiqueta="Cliente" idCampo="clienteId" requerido error={estado.camposError?.clienteId}>
        {(id) => (
          <Seleccion id={id} name="clienteId" defaultValue={v?.clienteId ?? clienteIdInicial} required>
            <option value="">Elige un cliente…</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombreCompleto}
              </option>
            ))}
          </Seleccion>
        )}
      </Campo>

      <Campo etiqueta="Título de la cita" idCampo="titulo">
        {(id) => <Entrada id={id} name="titulo" defaultValue={v?.titulo ?? "Llamada de asesoría"} />}
      </Campo>

      <div className="grid grid-cols-2 gap-4">
        <Campo etiqueta="Fecha" idCampo="fecha" requerido error={estado.camposError?.fecha}>
          {(id) => <Entrada id={id} name="fecha" type="date" defaultValue={v?.fecha ?? fechaInicial} required />}
        </Campo>
        <Campo
          etiqueta="Hora"
          idCampo="hora"
          requerido
          error={estado.camposError?.hora}
          ayuda="Cada cita dura lo que definiste en Configuración."
        >
          {(id) => <Entrada id={id} name="hora" type="time" defaultValue={v?.hora ?? horaInicial} required />}
        </Campo>
      </div>

      <Campo etiqueta="Notas (opcional)" idCampo="notas">
        {(id) => (
          <AreaTexto
            id={id}
            name="notas"
            defaultValue={v?.notas}
            placeholder="Algo que quieras recordar antes de la llamada…"
          />
        )}
      </Campo>

      <div className="flex justify-end gap-3">
        <Boton type="button" variante="secundario" onClick={() => router.back()}>
          Cancelar
        </Boton>
        <Boton type="submit" cargando={pendiente}>
          Agendar cita
        </Boton>
      </div>
    </form>
  );
}
