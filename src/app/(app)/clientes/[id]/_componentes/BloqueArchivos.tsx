"use client";

import { useActionState, useEffect, useRef } from "react";
import { FileText, Image as ImagenIcono, Trash2, Upload, Download } from "lucide-react";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Boton } from "@/components/ui/Boton";
import { Seleccion } from "@/components/ui/Campo";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { useToast } from "@/components/ui/ToastProvider";
import { subirArchivo, eliminarArchivo } from "@/app/acciones/archivos";
import { ETIQUETAS_ARCHIVO, NOMBRES_ETIQUETA_ARCHIVO, type EtiquetaArchivo } from "@/lib/constantes";
import { formatoHumano } from "@/lib/fechas";

interface ArchivoItem {
  id: string;
  nombreArchivo: string;
  etiqueta: string;
  tipoMime: string;
  tamanoBytes: number;
  creadoEn: Date;
  subidoPor: { nombre: string };
}

export function BloqueArchivos({
  clienteId,
  archivos,
  puedeEditar,
}: {
  clienteId: string;
  archivos: ArchivoItem[];
  puedeEditar: boolean;
}) {
  const subirConCliente = subirArchivo.bind(null, clienteId);
  const [estado, ejecutarAccion, pendiente] = useActionState(subirConCliente, {});
  const formRef = useRef<HTMLFormElement>(null);
  const estabaPendiente = useRef(false);
  const toast = useToast();

  useEffect(() => {
    if (estabaPendiente.current && !pendiente) {
      if (!estado.error) {
        toast.exito("Archivo guardado ✓");
        formRef.current?.reset();
      } else {
        toast.error(estado.error);
      }
    }
    estabaPendiente.current = pendiente;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendiente]);

  return (
    <Tarjeta>
      <h2 className="mb-4 text-lg font-semibold text-texto">Archivos / Documentos</h2>

      {puedeEditar && (
        <form
          ref={formRef}
          action={ejecutarAccion}
          className="mb-4 flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-borde-fuerte p-4"
        >
          <div className="flex-1 min-w-40">
            <label htmlFor="archivo" className="mb-1 block text-sm font-medium text-texto">
              Subir archivo
            </label>
            <input
              id="archivo"
              name="archivo"
              type="file"
              accept="application/pdf,image/png,image/jpeg"
              required
              className="area-toque w-full rounded-xl border border-borde-fuerte bg-superficie text-sm text-texto file:mr-3 file:rounded-lg file:border-0 file:bg-marca file:px-3 file:py-2 file:font-medium file:text-stone-900"
            />
          </div>
          <div>
            <label htmlFor="etiqueta" className="mb-1 block text-sm font-medium text-texto">
              Tipo
            </label>
            <Seleccion id="etiqueta" name="etiqueta" defaultValue="OTRO">
              {ETIQUETAS_ARCHIVO.map((etiqueta) => (
                <option key={etiqueta} value={etiqueta}>
                  {NOMBRES_ETIQUETA_ARCHIVO[etiqueta as EtiquetaArchivo]}
                </option>
              ))}
            </Seleccion>
          </div>
          <Boton type="submit" cargando={pendiente} iconoIzquierda={<Upload className="size-4" />}>
            Subir archivo
          </Boton>
        </form>
      )}
      {estado.error && <p className="mb-4 text-sm text-peligro">{estado.error}</p>}

      {archivos.length === 0 ? (
        <EstadoVacio icono={<FileText />} titulo="Sin archivos todavía" descripcion="Comprobantes, contratos, identificaciones y cotizaciones aparecerán aquí." />
      ) : (
        <ul className="divide-y divide-borde">
          {archivos.map((archivo) => (
            <li key={archivo.id} className="flex items-center gap-3 py-3">
              {archivo.tipoMime.startsWith("image/") ? (
                <ImagenIcono className="size-5 shrink-0 text-acento-clientes" aria-hidden="true" />
              ) : (
                <FileText className="size-5 shrink-0 text-acento-clientes" aria-hidden="true" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-texto">{archivo.nombreArchivo}</p>
                <p className="truncate text-sm text-texto-suave">
                  {NOMBRES_ETIQUETA_ARCHIVO[archivo.etiqueta as EtiquetaArchivo]} · Subido por{" "}
                  {archivo.subidoPor.nombre} · {formatoHumano(archivo.creadoEn)}
                </p>
              </div>
              <a
                href={`/api/archivos/${archivo.id}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Descargar ${archivo.nombreArchivo}`}
                className="area-toque flex items-center justify-center rounded-lg text-texto-suave hover:bg-borde/40 hover:text-texto"
              >
                <Download className="size-4" aria-hidden="true" />
              </a>
              {puedeEditar && (
                <form
                  action={async () => {
                    if (!confirm(`¿Eliminar "${archivo.nombreArchivo}"?`)) return;
                    await eliminarArchivo(archivo.id, clienteId);
                  }}
                >
                  <button
                    type="submit"
                    aria-label={`Eliminar ${archivo.nombreArchivo}`}
                    className="area-toque flex items-center justify-center rounded-lg text-texto-suave hover:bg-peligro/10 hover:text-peligro cursor-pointer"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                </form>
              )}
            </li>
          ))}
        </ul>
      )}
    </Tarjeta>
  );
}
