"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star, Mail, MessageCircle, Pencil, Trash2, CalendarPlus, MessageSquareText, Copy } from "lucide-react";
import { Boton } from "@/components/ui/Boton";
import { Insignia } from "@/components/ui/Insignia";
import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { useToast } from "@/components/ui/ToastProvider";
import { ModalSelectorMensaje, type PlantillaOpcion } from "@/components/ModalSelectorMensaje";
import { TEMPERATURA_INFO } from "@/lib/constantes";
import { formatoHumano, diasDesde, estaVencida, soloDia } from "@/lib/fechas";
import { ligaWhatsapp, ligaCorreo, sustituirVariables } from "@/lib/mensajeria";
import { variablesDeCliente } from "@/lib/plantillas";
import { alternarFavorito, eliminarCliente, duplicarCliente } from "@/app/acciones/clientes";
import { restaurarClienteDePapelera } from "@/app/acciones/papelera";

interface EncabezadoVentaProps {
  cliente: {
    id: string;
    nombreCompleto: string;
    telefono: string;
    correo: string | null;
    temperatura: string;
    objecionPrincipal: string | null;
    proximaAccion: string | null;
    proximaAccionFecha: Date | null;
    fechaUltimoContacto: Date | null;
    estadoCartera: string;
    valorEstimado: number;
    empresa?: { nombre: string } | null;
    etapa?: { nombre: string } | null;
    vendedor?: { nombre: string } | null;
  };
  esFavorito: boolean;
  mensajeTipo: string;
  umbralEstancamientoDias: number;
  puedeEditar: boolean;
  plantillas: PlantillaOpcion[];
}

export function EncabezadoVenta({
  cliente,
  esFavorito,
  mensajeTipo,
  umbralEstancamientoDias,
  puedeEditar,
  plantillas,
}: EncabezadoVentaProps) {
  const [pendiente, iniciarTransicion] = useTransition();
  const [modalCanal, setModalCanal] = useState<"WHATSAPP" | "CORREO" | null>(null);
  const toast = useToast();
  const router = useRouter();
  const temperatura = TEMPERATURA_INFO[cliente.temperatura as keyof typeof TEMPERATURA_INFO];
  const diasSinContacto = diasDesde(cliente.fechaUltimoContacto);
  const vencida = cliente.proximaAccionFecha != null && estaVencida(soloDia(cliente.proximaAccionFecha));

  const primerNombre = cliente.nombreCompleto.split(" ")[0];
  const mensajeWhatsapp = sustituirVariables(mensajeTipo, { nombre: primerNombre });
  const variables = variablesDeCliente(cliente);

  return (
    <div className="rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-semibold text-texto">{cliente.nombreCompleto}</h1>
            <button
              type="button"
              disabled={pendiente}
              aria-pressed={esFavorito}
              aria-label={esFavorito ? "Quitar de favoritos" : "Marcar como favorito"}
              onClick={() =>
                iniciarTransicion(async () => {
                  await alternarFavorito(cliente.id);
                })
              }
              className="area-toque flex items-center justify-center rounded-lg text-advertencia hover:bg-borde/40 cursor-pointer"
            >
              <Star className={esFavorito ? "size-5 fill-advertencia" : "size-5"} aria-hidden="true" />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <Insignia icono={<span>{temperatura.emoji}</span>}>{temperatura.etiqueta}</Insignia>
            {cliente.objecionPrincipal && (
              <Insignia tone="advertencia">Objeción: {cliente.objecionPrincipal}</Insignia>
            )}
            <InfoTooltip>
              Temperatura: qué tan cerca está de comprar. Objeción: la razón por la que no
              te ha comprado — anótala apenas la oigas.
            </InfoTooltip>
          </div>
        </div>

        {puedeEditar && (
          <div className="flex shrink-0 gap-2">
            <Link href={`/clientes/${cliente.id}/editar`}>
              <Boton variante="secundario" tamano="sm" iconoIzquierda={<Pencil className="size-4" />}>
                Editar
              </Boton>
            </Link>
            <Boton
              variante="secundario"
              tamano="sm"
              iconoIzquierda={<Copy className="size-4" />}
              onClick={() => iniciarTransicion(() => duplicarCliente(cliente.id))}
            >
              Duplicar
            </Boton>
            <Boton
              variante="peligro"
              tamano="sm"
              iconoIzquierda={<Trash2 className="size-4" />}
              onClick={() => {
                if (!confirm(`¿Enviar a la papelera a ${cliente.nombreCompleto}? Podrás restaurarlo durante 30 días.`)) return;
                iniciarTransicion(async () => {
                  try {
                    await eliminarCliente(cliente.id);
                    router.push("/clientes");
                    toast.exito(`${cliente.nombreCompleto} se envió a la papelera.`, {
                      etiquetaAccion: "Deshacer",
                      alPresionarAccion: () => restaurarClienteDePapelera(cliente.id),
                    });
                  } catch {
                    toast.error("No se pudo eliminar. Intenta de nuevo.");
                  }
                });
              }}
            >
              Eliminar
            </Boton>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl bg-borde/20 p-4 text-sm sm:grid-cols-3">
        <div>
          <p className="text-texto-suave">Último contacto</p>
          <p className={diasSinContacto != null && diasSinContacto > umbralEstancamientoDias ? "font-semibold text-peligro" : "font-medium text-texto"}>
            {cliente.fechaUltimoContacto ? formatoHumano(cliente.fechaUltimoContacto) : "Sin contacto todavía"}
            {diasSinContacto != null && diasSinContacto > umbralEstancamientoDias && ` (${diasSinContacto} días)`}
          </p>
        </div>
        <div>
          <p className="text-texto-suave">Próxima acción</p>
          <p className={vencida ? "font-semibold text-peligro" : "font-medium text-texto"}>
            {cliente.proximaAccion ?? "🟠 Sin seguimiento — defínele una acción"}
            {cliente.proximaAccionFecha && ` · ${formatoHumano(soloDia(cliente.proximaAccionFecha))}`}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 sm:justify-end">
          <Link
            href={`/agenda/nueva?clienteId=${cliente.id}`}
            className="area-toque inline-flex items-center gap-1.5 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-semibold text-texto hover:bg-borde/40"
          >
            <CalendarPlus className="size-4" aria-hidden="true" /> Agendar
          </Link>
          <a
            href={ligaWhatsapp(cliente.telefono, mensajeWhatsapp)}
            target="_blank"
            rel="noopener noreferrer"
            className="area-toque inline-flex items-center gap-1.5 rounded-xl bg-exito px-3 py-2 text-sm font-semibold text-white hover:brightness-95"
          >
            <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
          </a>
          {cliente.correo && (
            <a
              href={ligaCorreo(cliente.correo, `Sobre tu asesoría, ${primerNombre}`, mensajeWhatsapp)}
              className="area-toque inline-flex items-center gap-1.5 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-semibold text-texto hover:bg-borde/40"
            >
              <Mail className="size-4" aria-hidden="true" /> Correo
            </a>
          )}
          <button
            type="button"
            onClick={() => setModalCanal("WHATSAPP")}
            className="area-toque inline-flex items-center gap-1.5 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-semibold text-texto hover:bg-borde/40 cursor-pointer"
            title="Elegir una plantilla que cierre"
          >
            <MessageSquareText className="size-4" aria-hidden="true" /> Plantillas
          </button>
        </div>
      </div>

      {modalCanal && (
        <ModalSelectorMensaje
          abierto={!!modalCanal}
          onCerrar={() => setModalCanal(null)}
          plantillas={plantillas}
          variables={variables}
          telefono={cliente.telefono}
          correo={cliente.correo}
          canalInicial={modalCanal}
        />
      )}
    </div>
  );
}
