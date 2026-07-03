"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, Plus } from "lucide-react";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Boton } from "@/components/ui/Boton";
import { Entrada } from "@/components/ui/Campo";
import { useToast } from "@/components/ui/ToastProvider";

export interface FilaListaSimple {
  id: string;
  texto: string;
  archivado: boolean;
}

export function GestorListaSimple({
  titulo,
  descripcion,
  placeholder,
  items,
  crear,
  alternarArchivado,
}: {
  titulo: string;
  descripcion: string;
  placeholder: string;
  items: FilaListaSimple[];
  crear: (texto: string) => Promise<unknown>;
  alternarArchivado: (id: string) => Promise<unknown>;
}) {
  const [nuevoTexto, setNuevoTexto] = useState("");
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
      <h2 className="text-lg font-semibold text-texto">{titulo}</h2>
      <p className="text-sm text-texto-suave">{descripcion}</p>

      <ul className="divide-y divide-borde rounded-xl border border-borde">
        {items.map((item) => (
          <li key={item.id} className="flex items-center gap-3 px-3 py-2.5">
            <span className={`flex-1 ${item.archivado ? "text-texto-suave line-through" : "text-texto"}`}>
              {item.texto}
            </span>
            <button
              type="button"
              disabled={pendiente}
              onClick={() => conRefresco(alternarArchivado(item.id))}
              className="area-toque rounded-lg p-1.5 text-texto-suave hover:bg-borde/40 cursor-pointer"
              aria-label={item.archivado ? `Reactivar ${item.texto}` : `Archivar ${item.texto}`}
            >
              {item.archivado ? <ArchiveRestore className="size-4" aria-hidden="true" /> : <Archive className="size-4" aria-hidden="true" />}
            </button>
          </li>
        ))}
        {items.length === 0 && <li className="px-3 py-3 text-sm text-texto-suave">Todavía no hay ninguno.</li>}
      </ul>

      <form
        className="flex flex-wrap items-center gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!nuevoTexto.trim()) return;
          conRefresco(crear(nuevoTexto));
          setNuevoTexto("");
        }}
      >
        <Entrada
          value={nuevoTexto}
          onChange={(e) => setNuevoTexto(e.target.value)}
          placeholder={placeholder}
          className="max-w-64"
        />
        <Boton type="submit" tamano="sm" variante="secundario" iconoIzquierda={<Plus className="size-4" />} cargando={pendiente}>
          Agregar
        </Boton>
      </form>
    </Tarjeta>
  );
}
