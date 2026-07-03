"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Bookmark, Plus, X } from "lucide-react";
import { Entrada } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { useToast } from "@/components/ui/ToastProvider";
import { guardarVistaGuardada, eliminarVistaGuardada } from "@/app/acciones/vistasGuardadas";

export interface VistaGuardadaOpcion {
  id: string;
  nombre: string;
  query: string;
}

export function BarraVistasGuardadas({
  pantalla,
  basePath,
  vistas,
}: {
  pantalla: string;
  basePath: string;
  vistas: VistaGuardadaOpcion[];
}) {
  const [creando, setCreando] = useState(false);
  const [nombre, setNombre] = useState("");
  const [pendiente, iniciarTransicion] = useTransition();
  const searchParams = useSearchParams();
  const toast = useToast();

  const queryActual = searchParams.toString();

  function guardar() {
    if (!nombre.trim()) return;
    iniciarTransicion(async () => {
      try {
        await guardarVistaGuardada(pantalla, nombre, queryActual ? `?${queryActual}` : "");
        toast.exito("Vista guardada.");
        setNombre("");
        setCreando(false);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "No se pudo guardar la vista.");
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="flex items-center gap-1 text-sm text-texto-suave">
        <Bookmark className="size-4" aria-hidden="true" /> Vistas:
      </span>
      {vistas.map((v) => (
        <span key={v.id} className="group inline-flex items-center gap-1 rounded-full border border-borde-fuerte px-2.5 py-1 text-sm text-texto hover:bg-borde/40">
          <Link href={`${basePath}${v.query}`}>{v.nombre}</Link>
          <button
            type="button"
            disabled={pendiente}
            onClick={() =>
              iniciarTransicion(async () => {
                await eliminarVistaGuardada(v.id);
                toast.exito("Vista borrada.");
              })
            }
            aria-label={`Borrar vista ${v.nombre}`}
            className="text-texto-suave hover:text-peligro cursor-pointer"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </span>
      ))}
      {creando ? (
        <div className="flex items-center gap-1.5">
          <Entrada
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && guardar()}
            placeholder="Nombre de la vista…"
            className="h-8 w-40 py-1 text-sm"
            autoFocus
          />
          <Boton tamano="sm" cargando={pendiente} onClick={guardar}>
            Guardar
          </Boton>
          <Boton tamano="sm" variante="fantasma" onClick={() => setCreando(false)}>
            Cancelar
          </Boton>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setCreando(true)}
          className="inline-flex items-center gap-1 rounded-full border border-dashed border-borde-fuerte px-2.5 py-1 text-sm text-texto-suave hover:bg-borde/40 cursor-pointer"
        >
          <Plus className="size-3.5" aria-hidden="true" /> Guardar vista actual
        </button>
      )}
    </div>
  );
}
