"use client";

import { useMemo, useState } from "react";
import { Mail, MessageCircle, Star } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Boton } from "@/components/ui/Boton";
import { CATEGORIAS_PLANTILLA } from "@/lib/constantes";
import { ligaWhatsapp, ligaCorreo, sustituirVariables } from "@/lib/mensajeria";
import type { VariablesPlantilla } from "@/lib/plantillas";
import { cn } from "@/lib/cn";

export interface PlantillaOpcion {
  id: string;
  nombre: string;
  canal: string;
  categoria: string;
  asunto: string | null;
  cuerpo: string;
  esFavorita: boolean;
}

export function ModalSelectorMensaje({
  abierto,
  onCerrar,
  plantillas,
  variables,
  telefono,
  correo,
  canalInicial,
}: {
  abierto: boolean;
  onCerrar: () => void;
  plantillas: PlantillaOpcion[];
  variables: VariablesPlantilla;
  telefono: string;
  correo: string | null;
  canalInicial: "WHATSAPP" | "CORREO";
}) {
  const [canal, setCanal] = useState(canalInicial);
  const disponibles = useMemo(
    () =>
      plantillas
        .filter((p) => p.canal === canal)
        .sort((a, b) => Number(b.esFavorita) - Number(a.esFavorita)),
    [plantillas, canal]
  );
  const [seleccionadaId, setSeleccionadaId] = useState<string | null>(disponibles[0]?.id ?? null);
  const seleccionada = disponibles.find((p) => p.id === seleccionadaId) ?? disponibles[0] ?? null;

  const cuerpoRelleno = seleccionada ? sustituirVariables(seleccionada.cuerpo, variables) : "";
  const asuntoRelleno = seleccionada?.asunto ? sustituirVariables(seleccionada.asunto, variables) : "";

  function alCambiarCanal(nuevo: "WHATSAPP" | "CORREO") {
    setCanal(nuevo);
    const primera = plantillas.filter((p) => p.canal === nuevo)[0];
    setSeleccionadaId(primera?.id ?? null);
  }

  function enviar() {
    if (canal === "WHATSAPP") {
      window.open(ligaWhatsapp(telefono, cuerpoRelleno), "_blank");
    } else if (correo) {
      window.location.href = ligaCorreo(correo, asuntoRelleno || "Mensaje", cuerpoRelleno);
    }
    onCerrar();
  }

  return (
    <Modal
      abierto={abierto}
      onCerrar={onCerrar}
      titulo="Elige un mensaje"
      descripcion="El vendedor elige, el sistema lo rellena, y se manda en segundos."
      ancho="lg"
      pie={
        <>
          <Boton variante="secundario" onClick={onCerrar}>Cancelar</Boton>
          <Boton onClick={enviar} disabled={!seleccionada || (canal === "CORREO" && !correo)}>
            {canal === "WHATSAPP" ? "Abrir WhatsApp" : "Abrir correo"}
          </Boton>
        </>
      }
    >
      <div className="space-y-4">
        <div className="inline-flex rounded-xl border border-borde-fuerte p-1">
          <button
            type="button"
            onClick={() => alCambiarCanal("WHATSAPP")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium",
              canal === "WHATSAPP" ? "bg-marca text-stone-900" : "text-texto-suave hover:bg-borde/40"
            )}
          >
            <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
          </button>
          <button
            type="button"
            onClick={() => alCambiarCanal("CORREO")}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium",
              canal === "CORREO" ? "bg-marca text-stone-900" : "text-texto-suave hover:bg-borde/40"
            )}
          >
            <Mail className="size-4" aria-hidden="true" /> Correo
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-[1fr_1.3fr]">
          <div className="max-h-72 space-y-1 overflow-y-auto rounded-xl border border-borde p-2">
            {disponibles.length === 0 && (
              <p className="p-3 text-sm text-texto-suave">No tienes plantillas de este canal todavía.</p>
            )}
            {disponibles.map((p) => {
              const etiquetaCategoria = CATEGORIAS_PLANTILLA.find((c) => c.clave === p.categoria)?.etiqueta ?? p.categoria;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSeleccionadaId(p.id)}
                  className={cn(
                    "flex w-full items-start gap-1.5 rounded-lg px-3 py-2 text-left text-sm",
                    seleccionada?.id === p.id ? "bg-marca/15 text-texto" : "text-texto-suave hover:bg-borde/40"
                  )}
                >
                  {p.esFavorita && <Star className="mt-0.5 size-3.5 shrink-0 fill-advertencia text-advertencia" aria-hidden="true" />}
                  <span>
                    <span className="block font-medium">{p.nombre}</span>
                    <span className="text-xs">{etiquetaCategoria}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="rounded-xl border border-borde bg-borde/10 p-3">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-texto-suave">Vista previa</p>
            {asuntoRelleno && <p className="mb-1 text-sm font-medium text-texto">Asunto: {asuntoRelleno}</p>}
            <p className="whitespace-pre-line text-sm text-texto">{cuerpoRelleno || "Elige una plantilla…"}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
