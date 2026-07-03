"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronUp, ChevronDown, Archive, ArchiveRestore, Plus, Pencil } from "lucide-react";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Boton } from "@/components/ui/Boton";
import { Entrada } from "@/components/ui/Campo";
import { useToast } from "@/components/ui/ToastProvider";
import { crearEtapa, renombrarEtapa, alternarArchivadaEtapa, moverEtapa } from "@/app/acciones/configuracionNegocio";

export interface FilaEtapa {
  id: string;
  nombre: string;
  color: string;
  orden: number;
  archivada: boolean;
}

export function GestorEtapas({ etapas }: { etapas: FilaEtapa[] }) {
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nombreEdit, setNombreEdit] = useState("");
  const [colorEdit, setColorEdit] = useState("#6366f1");
  const [nuevaNombre, setNuevaNombre] = useState("");
  const [pendiente, iniciarTransicion] = useTransition();
  const router = useRouter();
  const toast = useToast();

  function conRefresco(promesa: Promise<unknown>) {
    iniciarTransicion(async () => {
      try {
        await promesa;
        router.refresh();
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "No se pudo completar la acción.");
      }
    });
  }

  return (
    <Tarjeta padding="lg" className="space-y-3">
      <h2 className="text-lg font-semibold text-texto">Etapas del embudo</h2>
      <p className="text-sm text-texto-suave">Agrega, renombra, reordena o archiva las columnas de tu embudo de ventas.</p>

      <ul className="divide-y divide-borde rounded-xl border border-borde">
        {etapas.map((etapa, indice) => (
          <li key={etapa.id} className="flex flex-wrap items-center gap-3 px-3 py-2.5">
            {editandoId === etapa.id ? (
              <>
                <input
                  type="color"
                  value={colorEdit}
                  onChange={(e) => setColorEdit(e.target.value)}
                  className="h-9 w-9 shrink-0 rounded-lg border border-borde-fuerte p-0.5"
                  aria-label="Color de la etapa"
                />
                <Entrada
                  value={nombreEdit}
                  onChange={(e) => setNombreEdit(e.target.value)}
                  className="max-w-56"
                  autoFocus
                />
                <Boton
                  tamano="sm"
                  cargando={pendiente}
                  onClick={() => {
                    conRefresco(renombrarEtapa(etapa.id, nombreEdit, colorEdit));
                    setEditandoId(null);
                  }}
                >
                  Guardar
                </Boton>
                <Boton variante="fantasma" tamano="sm" onClick={() => setEditandoId(null)}>
                  Cancelar
                </Boton>
              </>
            ) : (
              <>
                <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: etapa.color }} aria-hidden="true" />
                <span className={`flex-1 font-medium ${etapa.archivada ? "text-texto-suave line-through" : "text-texto"}`}>
                  {etapa.nombre}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={indice === 0 || pendiente}
                    onClick={() => conRefresco(moverEtapa(etapa.id, "arriba"))}
                    className="area-toque rounded-lg p-1.5 text-texto-suave hover:bg-borde/40 disabled:opacity-30 cursor-pointer"
                    aria-label={`Subir ${etapa.nombre}`}
                  >
                    <ChevronUp className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={indice === etapas.length - 1 || pendiente}
                    onClick={() => conRefresco(moverEtapa(etapa.id, "abajo"))}
                    className="area-toque rounded-lg p-1.5 text-texto-suave hover:bg-borde/40 disabled:opacity-30 cursor-pointer"
                    aria-label={`Bajar ${etapa.nombre}`}
                  >
                    <ChevronDown className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditandoId(etapa.id);
                      setNombreEdit(etapa.nombre);
                      setColorEdit(etapa.color);
                    }}
                    className="area-toque rounded-lg p-1.5 text-texto-suave hover:bg-borde/40 cursor-pointer"
                    aria-label={`Editar ${etapa.nombre}`}
                  >
                    <Pencil className="size-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={pendiente}
                    onClick={() => conRefresco(alternarArchivadaEtapa(etapa.id))}
                    className="area-toque rounded-lg p-1.5 text-texto-suave hover:bg-borde/40 cursor-pointer"
                    aria-label={etapa.archivada ? `Reactivar ${etapa.nombre}` : `Archivar ${etapa.nombre}`}
                  >
                    {etapa.archivada ? <ArchiveRestore className="size-4" aria-hidden="true" /> : <Archive className="size-4" aria-hidden="true" />}
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>

      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!nuevaNombre.trim()) return;
          conRefresco(crearEtapa(nuevaNombre, "#6366f1"));
          setNuevaNombre("");
        }}
      >
        <Entrada
          value={nuevaNombre}
          onChange={(e) => setNuevaNombre(e.target.value)}
          placeholder="Nombre de la etapa nueva…"
          className="max-w-64"
        />
        <Boton type="submit" tamano="sm" variante="secundario" iconoIzquierda={<Plus className="size-4" />} cargando={pendiente}>
          Agregar etapa
        </Boton>
      </form>
    </Tarjeta>
  );
}
