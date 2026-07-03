"use client";

import { useState, useTransition } from "react";
import { X, ArrowRightLeft, UserCog, Tag, Archive, Download } from "lucide-react";
import { Boton } from "@/components/ui/Boton";
import { Seleccion } from "@/components/ui/Campo";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  cambiarEtapaLote,
  asignarVendedorLote,
  etiquetarLote,
  archivarLote,
} from "@/app/acciones/clientes";

export interface OpcionSimple {
  id: string;
  nombre: string;
}

export function BarraAccionesLote({
  seleccionados,
  etapas,
  vendedores,
  etiquetas,
  esAdmin,
  onTerminar,
}: {
  seleccionados: string[];
  etapas: OpcionSimple[];
  vendedores?: OpcionSimple[];
  etiquetas: OpcionSimple[];
  esAdmin: boolean;
  onTerminar: () => void;
}) {
  const [modal, setModal] = useState<"etapa" | "vendedor" | "etiqueta" | null>(null);
  const [valorElegido, setValorElegido] = useState("");
  const [pendiente, iniciarTransicion] = useTransition();
  const toast = useToast();

  function ejecutar(accion: () => Promise<{ actualizados: number }>, mensaje: (n: number) => string) {
    iniciarTransicion(async () => {
      try {
        const resultado = await accion();
        toast.exito(mensaje(resultado.actualizados));
        setModal(null);
        onTerminar();
      } catch {
        toast.error("No se pudo completar la acción.");
      }
    });
  }

  function exportarCSV() {
    const parametros = new URLSearchParams({ ids: seleccionados.join(",") });
    window.open(`/api/exportar/clientes?${parametros.toString()}`, "_blank");
  }

  if (seleccionados.length === 0) return null;

  return (
    <>
      <div className="fixed inset-x-0 bottom-20 z-40 flex justify-center px-4 lg:bottom-6">
        <div className="vidrio flex flex-wrap items-center gap-2 rounded-xl p-3 shadow-elevada">
          <span className="px-2 text-sm font-semibold text-texto">
            {seleccionados.length} seleccionado{seleccionados.length === 1 ? "" : "s"}
          </span>
          <Boton tamano="sm" variante="secundario" iconoIzquierda={<ArrowRightLeft className="size-4" />} onClick={() => setModal("etapa")}>
            Etapa
          </Boton>
          {esAdmin && vendedores && (
            <Boton tamano="sm" variante="secundario" iconoIzquierda={<UserCog className="size-4" />} onClick={() => setModal("vendedor")}>
              Asignar
            </Boton>
          )}
          <Boton tamano="sm" variante="secundario" iconoIzquierda={<Tag className="size-4" />} onClick={() => setModal("etiqueta")}>
            Etiquetar
          </Boton>
          <Boton tamano="sm" variante="secundario" iconoIzquierda={<Download className="size-4" />} onClick={exportarCSV}>
            Exportar
          </Boton>
          <Boton
            tamano="sm"
            variante="peligro"
            iconoIzquierda={<Archive className="size-4" />}
            onClick={() => {
              if (!confirm(`¿Archivar a ${seleccionados.length} cliente(s)? Podrás restaurarlos cuando quieras.`)) return;
              ejecutar(() => archivarLote(seleccionados), (n) => `${n} cliente(s) archivado(s).`);
            }}
          >
            Archivar
          </Boton>
          <button
            type="button"
            onClick={onTerminar}
            aria-label="Cancelar selección"
            className="area-toque flex items-center justify-center rounded-lg text-texto-suave hover:bg-borde/40 cursor-pointer"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Modal
        abierto={modal === "etapa"}
        onCerrar={() => setModal(null)}
        titulo="Cambiar etapa en lote"
        pie={
          <Boton
            cargando={pendiente}
            disabled={!valorElegido}
            onClick={() => ejecutar(() => cambiarEtapaLote(seleccionados, valorElegido), (n) => `${n} cliente(s) movido(s) de etapa.`)}
          >
            Aplicar
          </Boton>
        }
      >
        <Seleccion value={valorElegido} onChange={(e) => setValorElegido(e.target.value)}>
          <option value="">Elige una etapa…</option>
          {etapas.map((e) => (
            <option key={e.id} value={e.id}>{e.nombre}</option>
          ))}
        </Seleccion>
      </Modal>

      {esAdmin && vendedores && (
        <Modal
          abierto={modal === "vendedor"}
          onCerrar={() => setModal(null)}
          titulo="Reasignar a otro vendedor"
          pie={
            <Boton
              cargando={pendiente}
              disabled={!valorElegido}
              onClick={() => ejecutar(() => asignarVendedorLote(seleccionados, valorElegido), (n) => `${n} cliente(s) reasignado(s).`)}
            >
              Aplicar
            </Boton>
          }
        >
          <Seleccion value={valorElegido} onChange={(e) => setValorElegido(e.target.value)}>
            <option value="">Elige un vendedor…</option>
            {vendedores.map((v) => (
              <option key={v.id} value={v.id}>{v.nombre}</option>
            ))}
          </Seleccion>
        </Modal>
      )}

      <Modal
        abierto={modal === "etiqueta"}
        onCerrar={() => setModal(null)}
        titulo="Etiquetar en lote"
        pie={
          <Boton
            cargando={pendiente}
            disabled={!valorElegido}
            onClick={() => ejecutar(() => etiquetarLote(seleccionados, valorElegido), (n) => `Etiqueta agregada a ${n} cliente(s).`)}
          >
            Aplicar
          </Boton>
        }
      >
        <Seleccion value={valorElegido} onChange={(e) => setValorElegido(e.target.value)}>
          <option value="">Elige una etiqueta…</option>
          {etiquetas.map((e) => (
            <option key={e.id} value={e.id}>{e.nombre}</option>
          ))}
        </Seleccion>
      </Modal>
    </>
  );
}
