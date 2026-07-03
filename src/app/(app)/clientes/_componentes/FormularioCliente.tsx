"use client";

import { useActionState, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, ExternalLink, RotateCcw } from "lucide-react";
import { Campo, Entrada, AreaTexto, Seleccion } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { PAISES_TELEFONO } from "@/lib/telefono";
import { TEMPERATURA_INFO, TEMPERATURAS, OBJECIONES_FRECUENTES } from "@/lib/constantes";
import type { EstadoCliente } from "@/app/acciones/clientes";
import { claveFormulario } from "@/lib/formularios";
import { useBorradorAutomatico } from "@/lib/useBorrador";

export interface OpcionEtapa {
  id: string;
  nombre: string;
}
export interface OpcionVendedor {
  id: string;
  nombre: string;
}

interface ValoresIniciales {
  nombreCompleto?: string;
  ladaTelefono?: string;
  telefonoNacional?: string;
  correo?: string;
  puestoCargo?: string;
  origenCanal?: string;
  etapaId?: string;
  valorEstimado?: number;
  temperatura?: string;
  objecionPrincipal?: string;
  proximaAccion?: string;
  proximaAccionFecha?: string;
  tipoPoliza?: string;
  beneficiarios?: string;
  fechaCumpleanos?: string;
  fechaRenovacion?: string;
  presupuesto?: number | null;
  vehiculoModelo?: string;
  documentosRecibidos?: string;
  zonaUbicacion?: string;
  deteccionNecesidades?: string;
  notasGenerales?: string;
  empresaNombre?: string;
  empresaGiro?: string;
  empresaSitioWeb?: string;
  empresaDireccion?: string;
  empresaTamano?: string;
  empresaRfc?: string;
  empresaNotas?: string;
  vendedorId?: string;
}

interface FormularioClienteProps {
  accion: (estado: EstadoCliente, formData: FormData) => Promise<EstadoCliente>;
  valoresIniciales?: ValoresIniciales;
  etapas: OpcionEtapa[];
  vendedores?: OpcionVendedor[];
  textoBoton?: string;
  claveBorrador?: string;
}

export function FormularioCliente({
  accion,
  valoresIniciales,
  etapas,
  vendedores,
  textoBoton = "Guardar cliente",
  claveBorrador = "cliente-nuevo",
}: FormularioClienteProps) {
  const router = useRouter();
  const [estado, ejecutarAccion, pendiente] = useActionState(accion, {});
  const [confirmarDuplicado, setConfirmarDuplicado] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const { huboBorrador, aplicarBorrador, descartarBorrador, limpiarBorrador } = useBorradorAutomatico(claveBorrador, formRef);

  // Si el servidor rechazó el envío (error de validación o posible
  // duplicado), se usa lo último que la persona escribió, nunca un
  // formulario vacío otra vez (ver src/lib/formularios.ts).
  const v: Record<string, string | number | undefined> = {
    ...valoresIniciales,
    ...estado.valoresEnviados,
    presupuesto: estado.valoresEnviados?.presupuesto ?? valoresIniciales?.presupuesto ?? undefined,
  };
  const error = (campo: string) => estado.camposError?.[campo];

  return (
    <form
      key={claveFormulario(estado)}
      ref={formRef}
      action={ejecutarAccion}
      onSubmit={() => limpiarBorrador()}
      className="space-y-6"
    >
      <input type="hidden" name="confirmarDuplicado" value={String(confirmarDuplicado)} />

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

      {estado.duplicado && (
        <div className="flex flex-col gap-3 rounded-tarjeta border border-advertencia/40 bg-advertencia/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2 text-sm text-texto">
            <AlertCircle className="mt-0.5 size-4 shrink-0 text-advertencia" aria-hidden="true" />
            <span>
              Ya tienes a <strong>{estado.duplicado.nombre}</strong> con este WhatsApp o
              correo. ¿Abrir su ficha o crear uno nuevo de todas formas?
            </span>
          </div>
          <div className="flex shrink-0 gap-2">
            <Boton
              type="button"
              variante="secundario"
              tamano="sm"
              iconoDerecha={<ExternalLink className="size-4" />}
              onClick={() => router.push(`/clientes/${estado.duplicado?.id}`)}
            >
              Abrir su ficha
            </Boton>
            <Boton
              type="submit"
              variante="peligro"
              tamano="sm"
              onClick={() => setConfirmarDuplicado(true)}
            >
              Crear de todas formas
            </Boton>
          </div>
        </div>
      )}

      {estado.error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl bg-peligro/10 p-3 text-sm text-peligro">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>{estado.error}</span>
        </div>
      )}

      <Tarjeta>
        <h2 className="mb-4 text-lg font-semibold text-texto">Datos básicos</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Campo etiqueta="Nombre completo" idCampo="nombreCompleto" requerido error={error("nombreCompleto")}>
              {(id) => (
                <Entrada id={id} name="nombreCompleto" defaultValue={v.nombreCompleto} required conError={!!error("nombreCompleto")} />
              )}
            </Campo>
          </div>

          <Campo
            etiqueta="WhatsApp / Teléfono"
            idCampo="telefonoNacional"
            requerido
            ayuda="Pon el número con lada, ej. 33 1234 5678"
            error={error("telefonoNacional")}
          >
            {(id) => (
              <div className="flex gap-2">
                <Seleccion name="ladaTelefono" defaultValue={v.ladaTelefono ?? "52"} className="w-28 shrink-0">
                  {PAISES_TELEFONO.map((pais) => (
                    <option key={pais.codigo} value={pais.codigo}>
                      {pais.bandera} +{pais.codigo}
                    </option>
                  ))}
                </Seleccion>
                <Entrada
                  id={id}
                  name="telefonoNacional"
                  inputMode="tel"
                  defaultValue={v.telefonoNacional}
                  required
                  conError={!!error("telefonoNacional")}
                />
              </div>
            )}
          </Campo>

          <Campo etiqueta="Correo" idCampo="correo" error={error("correo")}>
            {(id) => (
              <Entrada id={id} name="correo" type="email" defaultValue={v.correo} conError={!!error("correo")} />
            )}
          </Campo>

          <Campo etiqueta="Puesto o cargo (si aplica)" idCampo="puestoCargo">
            {(id) => <Entrada id={id} name="puestoCargo" defaultValue={v.puestoCargo} />}
          </Campo>

          <Campo etiqueta="Origen / canal" idCampo="origenCanal" info="De dónde llegó este cliente. Sirve para saber qué canal te trae más ventas.">
            {(id) => (
              <Entrada id={id} name="origenCanal" defaultValue={v.origenCanal ?? "Manual"} />
            )}
          </Campo>

          {vendedores && vendedores.length > 0 && (
            <Campo etiqueta="Vendedor dueño" idCampo="vendedorId">
              {(id) => (
                <Seleccion id={id} name="vendedorId" defaultValue={v.vendedorId}>
                  {vendedores.map((vendedor) => (
                    <option key={vendedor.id} value={vendedor.id}>
                      {vendedor.nombre}
                    </option>
                  ))}
                </Seleccion>
              )}
            </Campo>
          )}
        </div>
      </Tarjeta>

      <Tarjeta>
        <h2 className="mb-4 text-lg font-semibold text-texto">Comercial</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Campo etiqueta="Etapa del embudo" idCampo="etapaId">
            {(id) => (
              <Seleccion id={id} name="etapaId" defaultValue={v.etapaId}>
                {etapas.map((etapa) => (
                  <option key={etapa.id} value={etapa.id}>
                    {etapa.nombre}
                  </option>
                ))}
              </Seleccion>
            )}
          </Campo>

          <Campo
            etiqueta="Valor estimado"
            idCampo="valorEstimado"
            info="Cuánto dinero representa este cliente si cierra. Sirve para saber a quién priorizar."
          >
            {(id) => (
              <Entrada id={id} name="valorEstimado" type="number" min={0} step="0.01" defaultValue={v.valorEstimado ?? 0} />
            )}
          </Campo>

          <Campo
            etiqueta="Temperatura"
            idCampo="temperatura"
            info="Qué tan cerca está de comprar. 🔥 Caliente = atiéndelo hoy. 🔵 Frío = a futuro. Consejo: gasta tu energía primero en los calientes."
          >
            {(id) => (
              <Seleccion id={id} name="temperatura" defaultValue={v.temperatura ?? "TIBIO"}>
                {TEMPERATURAS.map((t) => (
                  <option key={t} value={t}>
                    {TEMPERATURA_INFO[t].emoji} {TEMPERATURA_INFO[t].etiqueta}
                  </option>
                ))}
              </Seleccion>
            )}
          </Campo>

          <Campo
            etiqueta="Objeción principal"
            idCampo="objecionPrincipal"
            info="La razón por la que NO te ha comprado. Anótala apenas la oigas: es lo que vas a vencer para cerrar."
          >
            {(id) => (
              <Entrada id={id} name="objecionPrincipal" list="objeciones-frecuentes" defaultValue={v.objecionPrincipal} />
            )}
          </Campo>
          <datalist id="objeciones-frecuentes">
            {OBJECIONES_FRECUENTES.map((o) => (
              <option key={o} value={o} />
            ))}
          </datalist>

          <Campo
            etiqueta="Próxima acción"
            idCampo="proximaAccion"
            info="El siguiente paso con este cliente y cuándo. Si lo dejas vacío, el cliente se te enfría. Siempre déjale una."
          >
            {(id) => <Entrada id={id} name="proximaAccion" placeholder="Ej. Llamar para confirmar cita" defaultValue={v.proximaAccion} />}
          </Campo>

          <Campo etiqueta="Fecha de la próxima acción" idCampo="proximaAccionFecha">
            {(id) => (
              <Entrada id={id} name="proximaAccionFecha" type="date" defaultValue={v.proximaAccionFecha} />
            )}
          </Campo>
        </div>
      </Tarjeta>

      <Tarjeta>
        <h2 className="mb-4 text-lg font-semibold text-texto">Datos del giro (seguros y asesoría)</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Campo etiqueta="Tipo de póliza" idCampo="tipoPoliza">
            {(id) => <Entrada id={id} name="tipoPoliza" placeholder="Vida, Gastos médicos, Auto…" defaultValue={v.tipoPoliza} />}
          </Campo>
          <Campo etiqueta="Beneficiarios" idCampo="beneficiarios">
            {(id) => <Entrada id={id} name="beneficiarios" defaultValue={v.beneficiarios} />}
          </Campo>
          <Campo etiqueta="Fecha de cumpleaños" idCampo="fechaCumpleanos">
            {(id) => <Entrada id={id} name="fechaCumpleanos" type="date" defaultValue={v.fechaCumpleanos} />}
          </Campo>
          <Campo etiqueta="Fecha de renovación" idCampo="fechaRenovacion">
            {(id) => <Entrada id={id} name="fechaRenovacion" type="date" defaultValue={v.fechaRenovacion} />}
          </Campo>
          <Campo etiqueta="Presupuesto" idCampo="presupuesto">
            {(id) => <Entrada id={id} name="presupuesto" type="number" min={0} step="0.01" defaultValue={v.presupuesto ?? undefined} />}
          </Campo>
          <Campo etiqueta="Vehículo / modelo (si aplica)" idCampo="vehiculoModelo">
            {(id) => <Entrada id={id} name="vehiculoModelo" defaultValue={v.vehiculoModelo} />}
          </Campo>
          <Campo etiqueta="Documentos recibidos" idCampo="documentosRecibidos">
            {(id) => <Entrada id={id} name="documentosRecibidos" defaultValue={v.documentosRecibidos} />}
          </Campo>
          <Campo etiqueta="Zona o ubicación" idCampo="zonaUbicacion">
            {(id) => <Entrada id={id} name="zonaUbicacion" defaultValue={v.zonaUbicacion} />}
          </Campo>
          <div className="sm:col-span-2">
            <Campo etiqueta="Detección de necesidades" idCampo="deteccionNecesidades">
              {(id) => <AreaTexto id={id} name="deteccionNecesidades" defaultValue={v.deteccionNecesidades} />}
            </Campo>
          </div>
          <div className="sm:col-span-2">
            <Campo etiqueta="Notas generales" idCampo="notasGenerales">
              {(id) => <AreaTexto id={id} name="notasGenerales" defaultValue={v.notasGenerales} />}
            </Campo>
          </div>
        </div>
      </Tarjeta>

      <Tarjeta>
        <h2 className="mb-1 text-lg font-semibold text-texto">Empresa (opcional)</h2>
        <p className="mb-4 text-sm text-texto-suave">
          Si tu cliente es persona física, puedes dejar esto vacío.
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Campo etiqueta="Nombre de la empresa" idCampo="empresaNombre">
            {(id) => <Entrada id={id} name="empresaNombre" defaultValue={v.empresaNombre} />}
          </Campo>
          <Campo etiqueta="Giro / industria" idCampo="empresaGiro">
            {(id) => <Entrada id={id} name="empresaGiro" defaultValue={v.empresaGiro} />}
          </Campo>
          <Campo etiqueta="Sitio web o redes" idCampo="empresaSitioWeb">
            {(id) => <Entrada id={id} name="empresaSitioWeb" defaultValue={v.empresaSitioWeb} />}
          </Campo>
          <Campo etiqueta="RFC o ID fiscal" idCampo="empresaRfc">
            {(id) => <Entrada id={id} name="empresaRfc" defaultValue={v.empresaRfc} />}
          </Campo>
          <Campo etiqueta="Dirección" idCampo="empresaDireccion">
            {(id) => <Entrada id={id} name="empresaDireccion" defaultValue={v.empresaDireccion} />}
          </Campo>
          <Campo etiqueta="Tamaño / número de empleados" idCampo="empresaTamano">
            {(id) => <Entrada id={id} name="empresaTamano" defaultValue={v.empresaTamano} />}
          </Campo>
          <div className="sm:col-span-2">
            <Campo etiqueta="Notas de la empresa" idCampo="empresaNotas">
              {(id) => <AreaTexto id={id} name="empresaNotas" defaultValue={v.empresaNotas} />}
            </Campo>
          </div>
        </div>
      </Tarjeta>

      <div className="flex justify-end gap-3">
        <Boton type="button" variante="secundario" onClick={() => router.back()}>
          Cancelar
        </Boton>
        <Boton type="submit" cargando={pendiente}>
          {textoBoton}
        </Boton>
      </div>
    </form>
  );
}
