"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Tag, Plus, X } from "lucide-react";
import { useToast } from "@/components/ui/ToastProvider";
import { ponerEtiquetasCliente, crearEtiqueta } from "@/app/acciones/etiquetas";
import { cn } from "@/lib/cn";

export interface EtiquetaOpcion {
  id: string;
  nombre: string;
  color: string;
}

export function BloqueEtiquetas({
  clienteId,
  etiquetasCliente,
  todasLasEtiquetas,
  esAdmin,
}: {
  clienteId: string;
  etiquetasCliente: EtiquetaOpcion[];
  todasLasEtiquetas: EtiquetaOpcion[];
  esAdmin: boolean;
}) {
  const [seleccionadas, setSeleccionadas] = useState(new Set(etiquetasCliente.map((e) => e.id)));
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [creandoNueva, setCreandoNueva] = useState(false);
  const [nombreNueva, setNombreNueva] = useState("");
  const [pendiente, iniciarTransicion] = useTransition();
  const toast = useToast();
  const router = useRouter();

  function guardar(nuevasIds: Set<string>) {
    setSeleccionadas(nuevasIds);
    iniciarTransicion(() => ponerEtiquetasCliente(clienteId, Array.from(nuevasIds)));
  }

  function alternar(etiquetaId: string) {
    const nuevas = new Set(seleccionadas);
    if (nuevas.has(etiquetaId)) nuevas.delete(etiquetaId);
    else nuevas.add(etiquetaId);
    guardar(nuevas);
  }

  async function crear() {
    if (!nombreNueva.trim()) return;
    const formData = new FormData();
    formData.set("nombre", nombreNueva.trim());
    formData.set("color", "#e8b763");
    const resultado = await crearEtiqueta({}, formData);
    if (resultado.error) {
      toast.error(resultado.error);
    } else {
      toast.exito("Etiqueta creada ✓");
      setNombreNueva("");
      setCreandoNueva(false);
      setMenuAbierto(false);
      router.refresh();
    }
  }

  const etiquetasActivas = todasLasEtiquetas.filter((e) => seleccionadas.has(e.id));

  return (
    <div className="flex flex-wrap items-center gap-2">
      {etiquetasActivas.map((etiqueta) => (
        <span
          key={etiqueta.id}
          className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium"
          style={{ backgroundColor: `${etiqueta.color}30`, color: etiqueta.color }}
        >
          <Tag className="size-3" aria-hidden="true" />
          {etiqueta.nombre}
          <button
            type="button"
            onClick={() => alternar(etiqueta.id)}
            disabled={pendiente}
            aria-label={`Quitar etiqueta ${etiqueta.nombre}`}
            className="cursor-pointer"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </span>
      ))}

      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuAbierto((v) => !v)}
          className="area-toque inline-flex items-center gap-1 rounded-full border border-dashed border-borde-fuerte px-2.5 py-1 text-xs font-medium text-texto-suave hover:bg-borde/40 cursor-pointer"
        >
          <Plus className="size-3.5" aria-hidden="true" /> Etiqueta
        </button>
        {menuAbierto && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setMenuAbierto(false)} aria-hidden="true" />
            <div className="vidrio absolute left-0 z-40 mt-2 w-56 rounded-xl p-2 shadow-elevada">
              {todasLasEtiquetas.map((etiqueta) => (
                <button
                  key={etiqueta.id}
                  type="button"
                  onClick={() => alternar(etiqueta.id)}
                  className={cn(
                    "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm hover:bg-borde/40 cursor-pointer",
                    seleccionadas.has(etiqueta.id) && "font-semibold"
                  )}
                >
                  <span className="size-2.5 rounded-full" style={{ backgroundColor: etiqueta.color }} />
                  {etiqueta.nombre}
                  {seleccionadas.has(etiqueta.id) && <span className="ml-auto text-marca">✓</span>}
                </button>
              ))}
              {esAdmin && (
                <div className="mt-1 border-t border-borde pt-1">
                  {creandoNueva ? (
                    <div className="flex gap-1 p-1">
                      <input
                        autoFocus
                        value={nombreNueva}
                        onChange={(e) => setNombreNueva(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && crear()}
                        placeholder="Nombre…"
                        className="w-full rounded-lg border border-borde-fuerte px-2 py-1 text-sm"
                      />
                      <button type="button" onClick={crear} className="text-marca cursor-pointer">
                        ✓
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCreandoNueva(true)}
                      className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm text-marca hover:bg-borde/40 cursor-pointer"
                    >
                      <Plus className="size-3.5" aria-hidden="true" /> Crear nueva etiqueta
                    </button>
                  )}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
