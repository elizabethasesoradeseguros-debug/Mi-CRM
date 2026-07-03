"use client";

import { useActionState, useEffect, useRef } from "react";
import { RotateCcw } from "lucide-react";
import { Campo, Entrada, Seleccion, AreaTexto } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { useToast } from "@/components/ui/ToastProvider";
import { MONEDAS } from "@/lib/constantes";
import { actualizarConfiguracionNegocio, type EstadoConfiguracionNegocio } from "@/app/acciones/configuracionNegocio";
import { claveFormulario } from "@/lib/formularios";
import { useBorradorAutomatico } from "@/lib/useBorrador";

const HUSOS_HORARIOS_COMUNES = [
  "America/Mexico_City",
  "America/Tijuana",
  "America/Cancun",
  "America/Monterrey",
  "America/Bogota",
  "America/Lima",
  "America/Argentina/Buenos_Aires",
  "America/Santiago",
  "America/New_York",
  "Europe/Madrid",
];

interface ConfiguracionInicial {
  nombreNegocio: string;
  giroIndustria: string;
  colorMarca: string;
  moneda: string;
  husoHorario: string;
  horarioInicio: string;
  horarioFin: string;
  duracionCitaMinutos: number;
  metaMensualMonto: number;
  metaMensualClientes: number;
  umbralEstancamientoDias: number;
  mensajeWhatsappTipo: string;
  comisionGlobalPorcentaje: number | null;
  whatsappNegocio: string | null;
}

export function FormularioNegocio({ configuracion }: { configuracion: ConfiguracionInicial }) {
  const [estado, ejecutarAccion, pendiente] = useActionState<EstadoConfiguracionNegocio, FormData>(
    actualizarConfiguracionNegocio,
    {}
  );
  const toast = useToast();
  const formRef = useRef<HTMLFormElement>(null);
  const { huboBorrador, aplicarBorrador, descartarBorrador, limpiarBorrador } = useBorradorAutomatico("negocio", formRef);

  useEffect(() => {
    if (estado.ok) toast.exito("Configuración guardada.");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estado]);

  const v = { ...configuracion, ...estado.valoresEnviados };
  const error = (campo: string) => estado.camposError?.[campo];
  const husos = HUSOS_HORARIOS_COMUNES.includes(v.husoHorario)
    ? HUSOS_HORARIOS_COMUNES
    : [v.husoHorario, ...HUSOS_HORARIOS_COMUNES];

  return (
    <Tarjeta padding="lg">
      <form
        key={claveFormulario(estado)}
        ref={formRef}
        action={ejecutarAccion}
        onSubmit={() => limpiarBorrador()}
        className="space-y-5"
      >
        {huboBorrador && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-tarjeta border border-info/30 bg-info/10 p-3 text-sm text-texto">
            <span className="flex items-center gap-2">
              <RotateCcw className="size-4 shrink-0 text-info" aria-hidden="true" />
              Encontramos un borrador sin guardar de este formulario.
            </span>
            <div className="flex gap-2">
              <Boton type="button" tamano="sm" onClick={aplicarBorrador}>Recuperarlo</Boton>
              <Boton type="button" variante="secundario" tamano="sm" onClick={descartarBorrador}>Descartar</Boton>
            </div>
          </div>
        )}
        {estado.error && (
          <p className="rounded-lg bg-peligro/10 px-3 py-2 text-sm font-medium text-peligro" role="alert">
            {estado.error}
          </p>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Campo etiqueta="Nombre del negocio" idCampo="nombreNegocio" error={error("nombreNegocio")} requerido>
            {(id) => <Entrada id={id} name="nombreNegocio" defaultValue={v.nombreNegocio} required />}
          </Campo>
          <Campo etiqueta="Giro / industria" idCampo="giroIndustria" error={error("giroIndustria")} requerido>
            {(id) => <Entrada id={id} name="giroIndustria" defaultValue={v.giroIndustria} required />}
          </Campo>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Campo etiqueta="Color de marca" idCampo="colorMarca" error={error("colorMarca")}>
            {(id) => (
              <Entrada id={id} name="colorMarca" type="color" defaultValue={v.colorMarca} className="h-11 p-1" />
            )}
          </Campo>
          <Campo etiqueta="Moneda" idCampo="moneda">
            {(id) => (
              <Seleccion id={id} name="moneda" defaultValue={v.moneda}>
                {MONEDAS.map((m) => (
                  <option key={m.codigo} value={m.codigo}>
                    {m.codigo} — {m.nombre}
                  </option>
                ))}
              </Seleccion>
            )}
          </Campo>
          <Campo etiqueta="Huso horario" idCampo="husoHorario">
            {(id) => (
              <Seleccion id={id} name="husoHorario" defaultValue={v.husoHorario}>
                {husos.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </Seleccion>
            )}
          </Campo>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Campo etiqueta="Horario de atención — inicio" idCampo="horarioInicio">
            {(id) => <Entrada id={id} name="horarioInicio" type="time" defaultValue={v.horarioInicio} />}
          </Campo>
          <Campo etiqueta="Horario de atención — fin" idCampo="horarioFin">
            {(id) => <Entrada id={id} name="horarioFin" type="time" defaultValue={v.horarioFin} />}
          </Campo>
          <Campo etiqueta="Duración de cita (min)" idCampo="duracionCitaMinutos">
            {(id) => (
              <Entrada id={id} name="duracionCitaMinutos" type="number" min={5} max={480} defaultValue={v.duracionCitaMinutos} />
            )}
          </Campo>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Campo etiqueta="Meta mensual ($)" idCampo="metaMensualMonto" info="La meta general del negocio, no la de cada vendedor.">
            {(id) => (
              <Entrada id={id} name="metaMensualMonto" type="number" min={0} step="any" defaultValue={v.metaMensualMonto} />
            )}
          </Campo>
          <Campo etiqueta="Meta mensual (clientes)" idCampo="metaMensualClientes">
            {(id) => (
              <Entrada id={id} name="metaMensualClientes" type="number" min={0} defaultValue={v.metaMensualClientes} />
            )}
          </Campo>
          <Campo etiqueta="Días sin avanzar = estancado" idCampo="umbralEstancamientoDias" info="Después de cuántos días sin mover de etapa se marca un cliente como estancado.">
            {(id) => (
              <Entrada id={id} name="umbralEstancamientoDias" type="number" min={1} max={90} defaultValue={v.umbralEstancamientoDias} />
            )}
          </Campo>
        </div>

        <Campo etiqueta="Comisión global (%)" idCampo="comisionGlobalPorcentaje" ayuda="Déjalo vacío si no pagas comisión, o si cada vendedor tiene la suya (se edita en Usuarios).">
          {(id) => (
            <Entrada
              id={id}
              name="comisionGlobalPorcentaje"
              type="number"
              min={0}
              max={100}
              step="any"
              defaultValue={v.comisionGlobalPorcentaje ?? ""}
            />
          )}
        </Campo>

        <Campo etiqueta="WhatsApp del negocio" idCampo="whatsappNegocio" ayuda="Con lada, sin espacios (ej. 5219931234567). Se usa en la landing pública.">
          {(id) => <Entrada id={id} name="whatsappNegocio" defaultValue={v.whatsappNegocio ?? ""} />}
        </Campo>

        <Campo etiqueta="Mensaje inicial de WhatsApp" idCampo="mensajeWhatsappTipo" ayuda="Se usa como plantilla sugerida al escribirle a un lead nuevo.">
          {(id) => (
            <AreaTexto id={id} name="mensajeWhatsappTipo" defaultValue={v.mensajeWhatsappTipo ?? ""} />
          )}
        </Campo>

        <Boton type="submit" cargando={pendiente}>
          Guardar configuración
        </Boton>
      </form>
    </Tarjeta>
  );
}
