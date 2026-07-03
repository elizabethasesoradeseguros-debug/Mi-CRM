"use client";

import { useState, useTransition } from "react";
import {
  Sparkles,
  MessageSquareText,
  Thermometer,
  ListChecks,
  FileText,
  ShieldQuestion,
  MessageCircle,
  Mail,
} from "lucide-react";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Boton } from "@/components/ui/Boton";
import { Modal } from "@/components/ui/Modal";
import { Insignia } from "@/components/ui/Insignia";
import { Entrada, AreaTexto } from "@/components/ui/Campo";
import { BotonCopiar } from "@/components/BotonCopiar";
import { useToast } from "@/components/ui/ToastProvider";
import { TEMPERATURA_INFO, TEMPERATURAS, type Temperatura } from "@/lib/constantes";
import { ligaWhatsapp, ligaCorreo } from "@/lib/mensajeria";
import { aFechaISO } from "@/lib/fechas";
import {
  iaRedactarMensaje,
  iaClasificarTemperatura,
  iaAplicarTemperatura,
  iaSugerirProximaAccion,
  iaAprobarProximaAccion,
  iaResumirExpediente,
  iaManejarObjecion,
} from "@/app/acciones/asistenteIA";

type Accion = "mensaje" | "temperatura" | "proximaAccion" | "resumen" | "objecion" | null;

function InsigniaFuente({ fuente }: { fuente: "ia" | "plantilla" }) {
  return fuente === "ia" ? (
    <Insignia tone="marca" icono={<Sparkles className="size-3" aria-hidden="true" />}>
      Generado con IA
    </Insignia>
  ) : (
    <Insignia tone="neutral">Plantilla local</Insignia>
  );
}

export function PanelAsistenteIA({
  clienteId,
  telefono,
  correo,
  objecionPrincipal,
  iaActiva,
  puedeEditar,
}: {
  clienteId: string;
  telefono: string;
  correo: string | null;
  objecionPrincipal: string | null;
  iaActiva: boolean;
  puedeEditar: boolean;
}) {
  const [accionAbierta, setAccionAbierta] = useState<Accion>(null);
  const [pendiente, iniciarTransicion] = useTransition();
  const toast = useToast();

  // Estado de cada resultado (uno por función)
  const [canalMensaje, setCanalMensaje] = useState<"WHATSAPP" | "CORREO">("WHATSAPP");
  const [mensaje, setMensaje] = useState<{ asunto: string | null; cuerpo: string; fuente: "ia" | "plantilla" } | null>(null);
  const [temperatura, setTemperatura] = useState<{ temperatura: Temperatura; frase: string; fuente: "ia" | "plantilla" } | null>(null);
  const [proximaAccion, setProximaAccion] = useState<{ accion: string; fechaISO: string; fuente: "ia" | "plantilla" } | null>(null);
  const [resumen, setResumen] = useState<{ resumen: string; fuente: "ia" | "plantilla" } | null>(null);
  const [objecionTexto, setObjecionTexto] = useState(objecionPrincipal ?? "");
  const [objecion, setObjecion] = useState<{ respuesta: string; siguientePaso: string; fuente: "ia" | "plantilla" } | null>(null);

  function abrir(accion: Accion) {
    setAccionAbierta(accion);
  }
  function cerrar() {
    setAccionAbierta(null);
  }

  function generarMensaje(canal: "WHATSAPP" | "CORREO") {
    setCanalMensaje(canal);
    iniciarTransicion(async () => {
      const resultado = await iaRedactarMensaje(clienteId, canal);
      if ("error" in resultado) {
        toast.error(resultado.error);
        return;
      }
      setMensaje(resultado);
    });
  }

  function generarTemperatura() {
    iniciarTransicion(async () => {
      const resultado = await iaClasificarTemperatura(clienteId);
      if ("error" in resultado) {
        toast.error(resultado.error);
        return;
      }
      setTemperatura(resultado);
    });
  }

  function generarProximaAccion() {
    iniciarTransicion(async () => {
      const resultado = await iaSugerirProximaAccion(clienteId);
      if ("error" in resultado) {
        toast.error(resultado.error);
        return;
      }
      setProximaAccion({ accion: resultado.accion, fechaISO: aFechaISO(resultado.fecha), fuente: resultado.fuente });
    });
  }

  function generarResumen() {
    iniciarTransicion(async () => {
      const resultado = await iaResumirExpediente(clienteId);
      if ("error" in resultado) {
        toast.error(resultado.error);
        return;
      }
      setResumen(resultado);
    });
  }

  function generarObjecion() {
    iniciarTransicion(async () => {
      const resultado = await iaManejarObjecion(clienteId, objecionTexto);
      if ("error" in resultado) {
        toast.error(resultado.error);
        return;
      }
      setObjecion(resultado);
    });
  }

  const BOTONES = [
    { accion: "mensaje" as const, icono: MessageSquareText, etiqueta: "Redactar mensaje", onAbrir: () => { abrir("mensaje"); if (!mensaje) generarMensaje("WHATSAPP"); } },
    { accion: "temperatura" as const, icono: Thermometer, etiqueta: "Clasificar temperatura", onAbrir: () => { abrir("temperatura"); if (!temperatura) generarTemperatura(); } },
    { accion: "proximaAccion" as const, icono: ListChecks, etiqueta: "Sugerir próxima acción", onAbrir: () => { abrir("proximaAccion"); if (!proximaAccion) generarProximaAccion(); } },
    { accion: "resumen" as const, icono: FileText, etiqueta: "Resumir expediente", onAbrir: () => { abrir("resumen"); if (!resumen) generarResumen(); } },
    { accion: "objecion" as const, icono: ShieldQuestion, etiqueta: "Manejar objeción", onAbrir: () => abrir("objecion") },
  ];

  return (
    <Tarjeta padding="lg" vidrio>
      <div className="mb-3 flex items-center gap-1.5">
        <Sparkles className="size-5 text-marca" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-texto">Asistente IA</h2>
      </div>
      {!iaActiva && (
        <p className="mb-3 rounded-lg bg-info/10 px-3 py-2 text-sm text-texto">
          Activa el asistente de IA poniendo tu llave para respuestas más personalizadas. Mientras tanto, uso
          plantillas locales inteligentes — sigue funcionando igual.
        </p>
      )}
      <div className="flex flex-wrap gap-2">
        {BOTONES.map((b) => (
          <Boton key={b.accion} variante="secundario" tamano="sm" iconoIzquierda={<b.icono className="size-4" />} onClick={b.onAbrir}>
            {b.etiqueta}
          </Boton>
        ))}
      </div>

      {/* a) Redactar mensaje */}
      <Modal abierto={accionAbierta === "mensaje"} onCerrar={cerrar} titulo="Redacta el mensaje que cierra" ancho="lg">
        <div className="space-y-3">
          <div className="inline-flex rounded-xl border border-borde-fuerte p-1">
            <button type="button" onClick={() => generarMensaje("WHATSAPP")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium cursor-pointer ${canalMensaje === "WHATSAPP" ? "bg-marca text-stone-900" : "text-texto-suave hover:bg-borde/40"}`}>
              <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
            </button>
            <button type="button" onClick={() => generarMensaje("CORREO")} className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium cursor-pointer ${canalMensaje === "CORREO" ? "bg-marca text-stone-900" : "text-texto-suave hover:bg-borde/40"}`}>
              <Mail className="size-4" aria-hidden="true" /> Correo
            </button>
          </div>
          {pendiente && <p className="text-sm text-texto-suave">Generando…</p>}
          {mensaje && !pendiente && (
            <>
              <InsigniaFuente fuente={mensaje.fuente} />
              {mensaje.asunto !== null && (
                <Entrada value={mensaje.asunto} onChange={(e) => setMensaje({ ...mensaje, asunto: e.target.value })} placeholder="Asunto" />
              )}
              <AreaTexto
                value={mensaje.cuerpo}
                onChange={(e) => setMensaje({ ...mensaje, cuerpo: e.target.value })}
                className="min-h-32"
              />
              <div className="flex flex-wrap gap-2">
                {canalMensaje === "WHATSAPP" ? (
                  <Boton iconoIzquierda={<MessageCircle className="size-4" />} onClick={() => window.open(ligaWhatsapp(telefono, mensaje.cuerpo), "_blank")}>
                    Abrir WhatsApp
                  </Boton>
                ) : (
                  <Boton
                    iconoIzquierda={<Mail className="size-4" />}
                    disabled={!correo}
                    onClick={() => correo && (window.location.href = ligaCorreo(correo, mensaje.asunto || "Mensaje", mensaje.cuerpo))}
                  >
                    Abrir correo
                  </Boton>
                )}
                <Boton variante="secundario" onClick={() => generarMensaje(canalMensaje)}>
                  Generar de nuevo
                </Boton>
              </div>
            </>
          )}
        </div>
      </Modal>

      {/* b) Clasificar temperatura */}
      <Modal abierto={accionAbierta === "temperatura"} onCerrar={cerrar} titulo="Clasifica la temperatura del cliente">
        <div className="space-y-3">
          {pendiente && <p className="text-sm text-texto-suave">Analizando…</p>}
          {temperatura && !pendiente && (
            <>
              <InsigniaFuente fuente={temperatura.fuente} />
              <div className="rounded-xl border border-borde p-4 text-center">
                <p className="text-4xl">{TEMPERATURA_INFO[temperatura.temperatura].emoji}</p>
                <p className="mt-1 text-lg font-semibold text-texto">{TEMPERATURA_INFO[temperatura.temperatura].etiqueta}</p>
                <p className="mt-1 text-sm text-texto-suave">{temperatura.frase}</p>
              </div>
              {puedeEditar && (
                <Boton
                  anchoCompleto
                  cargando={pendiente}
                  onClick={() =>
                    iniciarTransicion(async () => {
                      await iaAplicarTemperatura(clienteId, temperatura.temperatura);
                      toast.exito("Temperatura actualizada.");
                      cerrar();
                    })
                  }
                >
                  Usar esta temperatura
                </Boton>
              )}
            </>
          )}
        </div>
      </Modal>

      {/* c) Sugerir próxima acción */}
      <Modal abierto={accionAbierta === "proximaAccion"} onCerrar={cerrar} titulo="Sugiere la próxima acción">
        <div className="space-y-3">
          {pendiente && <p className="text-sm text-texto-suave">Pensando…</p>}
          {proximaAccion && !pendiente && (
            <>
              <InsigniaFuente fuente={proximaAccion.fuente} />
              <Entrada
                value={proximaAccion.accion}
                onChange={(e) => setProximaAccion({ ...proximaAccion, accion: e.target.value })}
              />
              <Entrada
                type="date"
                value={proximaAccion.fechaISO}
                onChange={(e) => setProximaAccion({ ...proximaAccion, fechaISO: e.target.value })}
              />
              {puedeEditar && (
                <Boton
                  anchoCompleto
                  cargando={pendiente}
                  onClick={() =>
                    iniciarTransicion(async () => {
                      await iaAprobarProximaAccion(clienteId, proximaAccion.accion, proximaAccion.fechaISO);
                      toast.exito("Se guardó como próxima acción.");
                      cerrar();
                    })
                  }
                >
                  Guardar como próxima acción
                </Boton>
              )}
            </>
          )}
        </div>
      </Modal>

      {/* d) Resumir expediente */}
      <Modal abierto={accionAbierta === "resumen"} onCerrar={cerrar} titulo="Resume el expediente" ancho="lg">
        <div className="space-y-3">
          {pendiente && <p className="text-sm text-texto-suave">Resumiendo…</p>}
          {resumen && !pendiente && (
            <>
              <InsigniaFuente fuente={resumen.fuente} />
              <p className="whitespace-pre-line rounded-xl border border-borde bg-borde/10 p-3 text-sm text-texto">{resumen.resumen}</p>
              <BotonCopiar texto={resumen.resumen} etiqueta="Copiar resumen" />
            </>
          )}
        </div>
      </Modal>

      {/* e) Manejar objeción */}
      <Modal abierto={accionAbierta === "objecion"} onCerrar={cerrar} titulo="Maneja la objeción" ancho="lg">
        <div className="space-y-3">
          <AreaTexto
            value={objecionTexto}
            onChange={(e) => setObjecionTexto(e.target.value)}
            placeholder="¿Qué dijo el cliente?"
            className="min-h-20"
          />
          <Boton cargando={pendiente} onClick={generarObjecion}>
            Generar respuesta
          </Boton>
          {objecion && !pendiente && (
            <>
              <InsigniaFuente fuente={objecion.fuente} />
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-texto-suave">Qué responder</p>
                <p className="rounded-xl border border-borde bg-borde/10 p-3 text-sm text-texto">{objecion.respuesta}</p>
              </div>
              <div>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-texto-suave">Siguiente paso</p>
                <p className="rounded-xl border border-borde bg-borde/10 p-3 text-sm text-texto">{objecion.siguientePaso}</p>
              </div>
            </>
          )}
        </div>
      </Modal>
    </Tarjeta>
  );
}
