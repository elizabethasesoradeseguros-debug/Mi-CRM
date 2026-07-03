"use client";

import { useState, useTransition } from "react";
import { Star, Pencil, Copy, Trash2, Mail, MessageCircle } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  actualizarPlantilla,
  duplicarPlantilla,
  eliminarPlantilla,
  alternarFavoritaPlantilla,
} from "@/app/acciones/plantillas";
import { FormularioPlantilla } from "./FormularioPlantilla";
import { CATEGORIAS_PLANTILLA } from "@/lib/constantes";
import { cn } from "@/lib/cn";

export interface PlantillaItem {
  id: string;
  nombre: string;
  canal: string;
  categoria: string;
  asunto: string | null;
  cuerpo: string;
  esFavorita: boolean;
  esDelSistema: boolean;
  creadaPorId: string | null;
}

export function TarjetaPlantilla({
  plantilla,
  puedeEditar,
}: {
  plantilla: PlantillaItem;
  puedeEditar: boolean;
}) {
  const [editando, setEditando] = useState(false);
  const [pendiente, iniciarTransicion] = useTransition();
  const toast = useToast();
  const categoria = CATEGORIAS_PLANTILLA.find((c) => c.clave === plantilla.categoria)?.etiqueta ?? plantilla.categoria;

  return (
    <div className="rounded-tarjeta border border-borde bg-superficie p-4 shadow-suave">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <p className="font-semibold text-texto">{plantilla.nombre}</p>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-texto-suave">
            <span className="inline-flex items-center gap-1 rounded-full bg-borde/50 px-2 py-0.5">
              {plantilla.canal === "WHATSAPP" ? (
                <MessageCircle className="size-3" aria-hidden="true" />
              ) : (
                <Mail className="size-3" aria-hidden="true" />
              )}
              {plantilla.canal === "WHATSAPP" ? "WhatsApp" : "Correo"}
            </span>
            <span className="rounded-full bg-borde/50 px-2 py-0.5">{categoria}</span>
            {plantilla.esDelSistema && <span className="rounded-full bg-marca/15 px-2 py-0.5">Del sistema</span>}
          </div>
        </div>
        <button
          type="button"
          aria-label={plantilla.esFavorita ? "Quitar de favoritas" : "Marcar como favorita"}
          aria-pressed={plantilla.esFavorita}
          disabled={pendiente}
          onClick={() => iniciarTransicion(() => alternarFavoritaPlantilla(plantilla.id))}
          className="area-toque flex items-center justify-center rounded-lg text-advertencia hover:bg-borde/40 cursor-pointer"
        >
          <Star className={cn("size-5", plantilla.esFavorita && "fill-advertencia")} aria-hidden="true" />
        </button>
      </div>

      <p className="mb-3 line-clamp-3 whitespace-pre-line text-sm text-texto-suave">{plantilla.cuerpo}</p>

      <div className="flex gap-1.5">
        {puedeEditar && (
          <button
            type="button"
            onClick={() => setEditando(true)}
            className="area-toque inline-flex items-center gap-1 rounded-lg border border-borde-fuerte px-2.5 py-1.5 text-sm text-texto hover:bg-borde/40 cursor-pointer"
          >
            <Pencil className="size-3.5" aria-hidden="true" /> Editar
          </button>
        )}
        <button
          type="button"
          disabled={pendiente}
          onClick={() =>
            iniciarTransicion(async () => {
              await duplicarPlantilla(plantilla.id);
              toast.exito("Plantilla duplicada ✓");
            })
          }
          className="area-toque inline-flex items-center gap-1 rounded-lg border border-borde-fuerte px-2.5 py-1.5 text-sm text-texto hover:bg-borde/40 cursor-pointer"
        >
          <Copy className="size-3.5" aria-hidden="true" /> Duplicar
        </button>
        {puedeEditar && (
          <button
            type="button"
            disabled={pendiente}
            onClick={() => {
              if (!confirm(`¿Borrar la plantilla "${plantilla.nombre}"? Esto no se puede deshacer.`)) return;
              iniciarTransicion(async () => {
                try {
                  await eliminarPlantilla(plantilla.id);
                  toast.exito("Plantilla borrada.");
                } catch {
                  toast.error("No se pudo borrar.");
                }
              });
            }}
            className="area-toque ml-auto inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-sm text-peligro hover:bg-peligro/10 cursor-pointer"
          >
            <Trash2 className="size-3.5" aria-hidden="true" /> Borrar
          </button>
        )}
      </div>

      <Modal abierto={editando} onCerrar={() => setEditando(false)} titulo="Editar plantilla" ancho="lg">
        <FormularioPlantilla
          accion={actualizarPlantilla.bind(null, plantilla.id)}
          valoresIniciales={{
            nombre: plantilla.nombre,
            canal: plantilla.canal,
            categoria: plantilla.categoria,
            asunto: plantilla.asunto ?? undefined,
            cuerpo: plantilla.cuerpo,
          }}
          textoBoton="Guardar cambios"
          onExito={() => {
            toast.exito("Plantilla actualizada ✓");
            setEditando(false);
          }}
        />
      </Modal>
    </div>
  );
}
