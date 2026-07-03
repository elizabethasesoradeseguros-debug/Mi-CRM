"use client";

import { useActionState, useEffect } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import { Campo, Entrada, Seleccion, AreaTexto } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { CANALES_PLANTILLA, CATEGORIAS_PLANTILLA } from "@/lib/constantes";
import { claveFormulario } from "@/lib/formularios";
import type { EstadoPlantilla } from "@/app/acciones/plantillas";

interface ValoresIniciales {
  nombre?: string;
  canal?: string;
  categoria?: string;
  asunto?: string;
  cuerpo?: string;
}

export function FormularioPlantilla({
  accion,
  valoresIniciales,
  textoBoton = "Guardar plantilla",
  onExito,
}: {
  accion: (estado: EstadoPlantilla, formData: FormData) => Promise<EstadoPlantilla>;
  valoresIniciales?: ValoresIniciales;
  textoBoton?: string;
  onExito?: () => void;
}) {
  const [estado, ejecutarAccion, pendiente] = useActionState(accion, {});
  const v = { ...valoresIniciales, ...estado.valoresEnviados };

  useEffect(() => {
    if (estado.ok) onExito?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);

  return (
    <form key={claveFormulario(estado)} action={ejecutarAccion} className="space-y-4">
      {estado.error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl bg-peligro/10 p-3 text-sm text-peligro">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{estado.error}</span>
        </div>
      )}
      {estado.ok && (
        <div className="flex items-center gap-2 rounded-xl bg-exito/10 p-3 text-sm text-exito">
          <CheckCircle2 className="size-4" aria-hidden="true" /> Guardada ✓
        </div>
      )}

      <Campo etiqueta="Nombre de la plantilla" idCampo="nombre" requerido error={estado.camposError?.nombre}>
        {(id) => <Entrada id={id} name="nombre" defaultValue={v.nombre} required />}
      </Campo>

      <div className="grid grid-cols-2 gap-4">
        <Campo etiqueta="Canal" idCampo="canal">
          {(id) => (
            <Seleccion id={id} name="canal" defaultValue={v.canal ?? "WHATSAPP"}>
              {CANALES_PLANTILLA.map((c) => (
                <option key={c} value={c}>
                  {c === "WHATSAPP" ? "WhatsApp" : "Correo"}
                </option>
              ))}
            </Seleccion>
          )}
        </Campo>
        <Campo etiqueta="Categoría" idCampo="categoria">
          {(id) => (
            <Seleccion id={id} name="categoria" defaultValue={v.categoria ?? "general"}>
              {CATEGORIAS_PLANTILLA.map((c) => (
                <option key={c.clave} value={c.clave}>
                  {c.etiqueta}
                </option>
              ))}
            </Seleccion>
          )}
        </Campo>
      </div>

      <Campo etiqueta="Asunto (solo para correo)" idCampo="asunto">
        {(id) => <Entrada id={id} name="asunto" defaultValue={v.asunto} />}
      </Campo>

      <Campo
        etiqueta="Mensaje"
        idCampo="cuerpo"
        requerido
        error={estado.camposError?.cuerpo}
        ayuda="Usa {nombre} {empresa} {etapa} {valor} {vendedor} {objecion} — se sustituyen solos."
      >
        {(id) => <AreaTexto id={id} name="cuerpo" defaultValue={v.cuerpo} required className="min-h-32" />}
      </Campo>

      <Boton type="submit" cargando={pendiente}>
        {textoBoton}
      </Boton>
    </form>
  );
}
