"use client";

import { useActionState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle } from "lucide-react";
import { Campo, Entrada, Seleccion } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { crearPago, type EstadoPago } from "@/app/acciones/pagos";
import { claveFormulario } from "@/lib/formularios";
import { ESTATUS_PAGO } from "@/lib/constantes";

interface OpcionCliente {
  id: string;
  nombreCompleto: string;
}
interface OpcionMetodo {
  id: string;
  nombre: string;
}

const ETIQUETA_ESTATUS: Record<string, string> = {
  PENDIENTE: "Pendiente",
  PAGADO: "Pagado",
  VENCIDO: "Vencido",
};

export function FormularioPago({
  clientes,
  metodos,
  clienteIdInicial,
}: {
  clientes: OpcionCliente[];
  metodos: OpcionMetodo[];
  clienteIdInicial?: string;
}) {
  const router = useRouter();
  const [estado, accion, pendiente] = useActionState<EstadoPago, FormData>(crearPago, {});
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

      <div className="grid grid-cols-2 gap-4">
        <Campo etiqueta="Monto" idCampo="monto" requerido error={estado.camposError?.monto}>
          {(id) => (
            <Entrada id={id} name="monto" type="number" min={0.01} step="0.01" defaultValue={v?.monto} required />
          )}
        </Campo>
        <Campo etiqueta="Método de pago" idCampo="metodoId" requerido error={estado.camposError?.metodoId}>
          {(id) => (
            <Seleccion id={id} name="metodoId" defaultValue={v?.metodoId}>
              {metodos.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombre}
                </option>
              ))}
            </Seleccion>
          )}
        </Campo>
      </div>

      <Campo etiqueta="Concepto (opcional)" idCampo="concepto">
        {(id) => <Entrada id={id} name="concepto" placeholder="Ej. Anticipo póliza de vida" defaultValue={v?.concepto} />}
      </Campo>

      <div className="grid grid-cols-2 gap-4">
        <Campo
          etiqueta="Estatus"
          idCampo="estatus"
          info="Pendiente: aún no cobras. Pagado: ya lo cobraste. Vencido se calcula solo si pasó la fecha límite."
        >
          {(id) => (
            <Seleccion id={id} name="estatus" defaultValue={v?.estatus ?? "PENDIENTE"}>
              {ESTATUS_PAGO.filter((e) => e !== "VENCIDO").map((e) => (
                <option key={e} value={e}>
                  {ETIQUETA_ESTATUS[e]}
                </option>
              ))}
            </Seleccion>
          )}
        </Campo>
        <Campo etiqueta="Fecha de vencimiento" idCampo="fechaVencimiento" ayuda="Si queda pendiente, para saber cuándo cobrarlo.">
          {(id) => <Entrada id={id} name="fechaVencimiento" type="date" defaultValue={v?.fechaVencimiento} />}
        </Campo>
      </div>

      <Campo etiqueta="Fecha en que se pagó (si ya se pagó)" idCampo="fechaPago">
        {(id) => <Entrada id={id} name="fechaPago" type="date" defaultValue={v?.fechaPago} />}
      </Campo>

      <div className="flex justify-end gap-3">
        <Boton type="button" variante="secundario" onClick={() => router.back()}>
          Cancelar
        </Boton>
        <Boton type="submit" cargando={pendiente}>
          Registrar pago
        </Boton>
      </div>
    </form>
  );
}
