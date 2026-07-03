"use client";

import { useEffect, useState, useTransition } from "react";
import { AlertTriangle, CheckCircle2, MessageCircle, RefreshCw } from "lucide-react";
import { crearLeadPublico, type EstadoLeadPublico } from "@/app/acciones/publico";
import { SelectorHorarios } from "./SelectorHorarios";
import { PAISES_TELEFONO } from "@/lib/telefono";
import { ligaWhatsapp } from "@/lib/mensajeria";

const LLAVE_BORRADOR = "crm_borrador_lead";

interface DatosFormulario {
  nombreCompleto: string;
  ladaTelefono: string;
  telefonoNacional: string;
  correo: string;
  fecha: string;
  hora: string;
}

const VACIO: DatosFormulario = {
  nombreCompleto: "",
  ladaTelefono: "52",
  telefonoNacional: "",
  correo: "",
  fecha: "",
  hora: "",
};

export function FormularioAgendar({
  vendedorId,
  nombreVendedorMostrado,
  origen,
  utmCanal,
  whatsappNegocio,
}: {
  vendedorId: string;
  nombreVendedorMostrado: string;
  origen: string;
  utmCanal?: string;
  whatsappNegocio?: string | null;
}) {
  const [datos, setDatos] = useState<DatosFormulario>(VACIO);
  const [pendiente, iniciarTransicion] = useTransition();
  const [resultado, setResultado] = useState<EstadoLeadPublico | null>(null);
  const [avisoRed, setAvisoRed] = useState(false);

  // Anti-pérdida de leads (OBLIGATORIO, función 1): si ya había un intento
  // guardado (por ejemplo, se fue la conexión justo al enviar), lo
  // recuperamos para reintentar en cuanto vuelva internet.
  useEffect(() => {
    const guardado = window.localStorage.getItem(LLAVE_BORRADOR);
    if (guardado) {
      try {
        setDatos(JSON.parse(guardado));
        setAvisoRed(true);
      } catch {
        window.localStorage.removeItem(LLAVE_BORRADOR);
      }
    }
  }, []);

  function construirFormData(valores: DatosFormulario): FormData {
    const fd = new FormData();
    fd.set("nombreCompleto", valores.nombreCompleto);
    fd.set("ladaTelefono", valores.ladaTelefono);
    fd.set("telefonoNacional", valores.telefonoNacional);
    fd.set("correo", valores.correo);
    fd.set("vendedorId", vendedorId);
    fd.set("fecha", valores.fecha);
    fd.set("hora", valores.hora);
    fd.set("utmCanal", utmCanal ?? "");
    fd.set("origen", origen);
    return fd;
  }

  async function intentarEnviar(valores: DatosFormulario) {
    try {
      const respuesta = await crearLeadPublico({}, construirFormData(valores));
      if (respuesta.ok) {
        window.localStorage.removeItem(LLAVE_BORRADOR);
        setAvisoRed(false);
      }
      setResultado(respuesta);
    } catch {
      // Anti-pérdida: no se traga el envío en silencio — se guarda para
      // reintentar solo, y se avisa con un tono tranquilo (no un error rojo).
      window.localStorage.setItem(LLAVE_BORRADOR, JSON.stringify(valores));
      setAvisoRed(true);
      setResultado({ error: "Se nos fue la conexión un instante. Tu información quedó guardada — vamos a reintentar." });
    }
  }

  function alEnviar(evento: React.FormEvent) {
    evento.preventDefault();
    iniciarTransicion(() => intentarEnviar(datos));
  }

  // Reintenta solo en cuanto vuelva la conexión.
  useEffect(() => {
    function alReconectar() {
      const guardado = window.localStorage.getItem(LLAVE_BORRADOR);
      if (guardado) {
        iniciarTransicion(() => intentarEnviar(JSON.parse(guardado)));
      }
    }
    window.addEventListener("online", alReconectar);
    return () => window.removeEventListener("online", alReconectar);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (resultado?.ok) {
    const primerNombre = datos.nombreCompleto.split(" ")[0];
    return (
      <div className="rounded-tarjeta border border-exito/30 bg-exito/10 p-6 text-center">
        <CheckCircle2 className="mx-auto mb-3 size-10 text-exito" aria-hidden="true" />
        <p className="text-lg font-semibold text-texto">¡Listo, {primerNombre}!</p>
        <p className="mt-1 text-texto-suave">Te contactamos en menos de 24 horas.</p>
        {resultado.fechaCitaTexto && (
          <p className="mt-2 font-medium text-texto">
            Tu cita con {resultado.nombreVendedor}: {resultado.fechaCitaTexto}
          </p>
        )}
        {whatsappNegocio && (
          <a
            href={ligaWhatsapp(whatsappNegocio, `Hola, acabo de agendar como ${primerNombre} y quisiera platicar ya.`)}
            target="_blank"
            rel="noopener noreferrer"
            className="area-toque mt-4 inline-flex items-center gap-2 rounded-xl bg-exito px-5 py-3 font-semibold text-white hover:brightness-95"
          >
            <MessageCircle className="size-5" aria-hidden="true" /> Escríbenos ya por WhatsApp
          </a>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={alEnviar} className="space-y-4">
      {avisoRed && (
        <div className="flex items-start gap-2 rounded-xl border border-advertencia/30 bg-advertencia/10 p-3 text-sm text-texto">
          <RefreshCw className="mt-0.5 size-4 shrink-0 text-advertencia" aria-hidden="true" />
          <span>Estamos reintentando guardar tu información, no la perdimos.</span>
        </div>
      )}
      {resultado?.error && !avisoRed && (
        <div className="flex items-start gap-2 rounded-xl border border-peligro/30 bg-peligro/10 p-3 text-sm text-texto">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-peligro" aria-hidden="true" />
          <span>{resultado.error}</span>
        </div>
      )}

      <p className="text-sm font-medium text-texto-suave">
        Elige un horario para hablar con {nombreVendedorMostrado}
      </p>
      <SelectorHorarios
        vendedorId={vendedorId}
        fechaSeleccionada={datos.fecha || null}
        horaSeleccionada={datos.hora || null}
        onElegir={(fecha, hora) => setDatos((d) => ({ ...d, fecha, hora }))}
      />

      <div>
        <label htmlFor="nombreCompleto" className="mb-1 block text-sm font-medium text-texto">
          Tu nombre
        </label>
        <input
          id="nombreCompleto"
          required
          value={datos.nombreCompleto}
          onChange={(e) => setDatos((d) => ({ ...d, nombreCompleto: e.target.value }))}
          className="area-toque w-full rounded-xl border border-borde-fuerte bg-superficie px-3.5 py-2.5 text-base text-texto"
        />
      </div>

      <div>
        <label htmlFor="telefonoNacional" className="mb-1 block text-sm font-medium text-texto">
          Tu WhatsApp
        </label>
        <div className="flex gap-2">
          <select
            value={datos.ladaTelefono}
            onChange={(e) => setDatos((d) => ({ ...d, ladaTelefono: e.target.value }))}
            className="area-toque w-24 shrink-0 rounded-xl border border-borde-fuerte bg-superficie px-2 text-base text-texto"
          >
            {PAISES_TELEFONO.map((pais) => (
              <option key={pais.codigo} value={pais.codigo}>
                {pais.bandera} +{pais.codigo}
              </option>
            ))}
          </select>
          <input
            id="telefonoNacional"
            required
            inputMode="tel"
            value={datos.telefonoNacional}
            onChange={(e) => setDatos((d) => ({ ...d, telefonoNacional: e.target.value }))}
            className="area-toque w-full rounded-xl border border-borde-fuerte bg-superficie px-3.5 py-2.5 text-base text-texto"
          />
        </div>
      </div>

      <div>
        <label htmlFor="correo" className="mb-1 block text-sm font-medium text-texto">
          Correo (opcional)
        </label>
        <input
          id="correo"
          type="email"
          value={datos.correo}
          onChange={(e) => setDatos((d) => ({ ...d, correo: e.target.value }))}
          className="area-toque w-full rounded-xl border border-borde-fuerte bg-superficie px-3.5 py-2.5 text-base text-texto"
        />
      </div>

      <button
        type="submit"
        disabled={pendiente}
        className="area-toque w-full rounded-xl bg-marca px-5 py-3.5 text-lg font-bold text-stone-900 shadow-suave transition-transform hover:brightness-95 active:scale-[0.99] disabled:opacity-60"
      >
        {pendiente ? "Agendando…" : "Agenda tu cita"}
      </button>
    </form>
  );
}
