"use client";

import { useState, useTransition } from "react";
import Papa from "papaparse";
import { Upload, CheckCircle2, AlertTriangle } from "lucide-react";
import { Boton } from "@/components/ui/Boton";
import { Seleccion } from "@/components/ui/Campo";
import { importarClientesCSV, type ResultadoImportacion } from "@/app/acciones/importar";

const CAMPOS_REQUERIDOS = [
  { clave: "nombreCompleto", etiqueta: "Nombre completo", requerido: true },
  { clave: "telefono", etiqueta: "Teléfono / WhatsApp", requerido: true },
  { clave: "correo", etiqueta: "Correo", requerido: false },
  { clave: "valorEstimado", etiqueta: "Valor estimado", requerido: false },
  { clave: "origenCanal", etiqueta: "Origen", requerido: false },
] as const;

function adivinarColumna(columnas: string[], clave: string): string {
  const pistas: Record<string, string[]> = {
    nombreCompleto: ["nombre", "name", "cliente"],
    telefono: ["telefono", "teléfono", "whatsapp", "phone", "celular"],
    correo: ["correo", "email", "mail"],
    valorEstimado: ["valor", "monto", "value"],
    origenCanal: ["origen", "canal", "source"],
  };
  const candidatas = pistas[clave] ?? [];
  const encontrada = columnas.find((col) =>
    candidatas.some((pista) => col.toLowerCase().includes(pista))
  );
  return encontrada ?? "";
}

export function ImportadorCSV() {
  const [columnas, setColumnas] = useState<string[]>([]);
  const [filas, setFilas] = useState<Record<string, string>[]>([]);
  const [mapeo, setMapeo] = useState<Record<string, string>>({});
  const [pendiente, iniciarTransicion] = useTransition();
  const [resultado, setResultado] = useState<ResultadoImportacion | null>(null);

  function alElegirArchivo(evento: React.ChangeEvent<HTMLInputElement>) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;

    Papa.parse<Record<string, string>>(archivo, {
      header: true,
      skipEmptyLines: true,
      complete: (resultadoParseo) => {
        const cols = resultadoParseo.meta.fields ?? [];
        setColumnas(cols);
        setFilas(resultadoParseo.data);
        const mapeoInicial: Record<string, string> = {};
        for (const campo of CAMPOS_REQUERIDOS) {
          mapeoInicial[campo.clave] = adivinarColumna(cols, campo.clave);
        }
        setMapeo(mapeoInicial);
        setResultado(null);
      },
    });
  }

  function enviar() {
    const filasMapeadas = filas.map((fila) => ({
      nombreCompleto: mapeo.nombreCompleto ? fila[mapeo.nombreCompleto] ?? "" : "",
      telefono: mapeo.telefono ? fila[mapeo.telefono] ?? "" : "",
      correo: mapeo.correo ? fila[mapeo.correo] : undefined,
      valorEstimado: mapeo.valorEstimado ? fila[mapeo.valorEstimado] : undefined,
      origenCanal: mapeo.origenCanal ? fila[mapeo.origenCanal] : undefined,
    }));
    iniciarTransicion(async () => {
      const respuesta = await importarClientesCSV(filasMapeadas);
      setResultado(respuesta);
    });
  }

  const listoParaImportar = filas.length > 0 && mapeo.nombreCompleto && mapeo.telefono;

  return (
    <div className="space-y-5">
      <div className="rounded-tarjeta border border-dashed border-borde-fuerte p-6 text-center">
        <Upload className="mx-auto mb-2 size-8 text-texto-suave" aria-hidden="true" />
        <label className="cursor-pointer">
          <span className="font-medium text-marca hover:underline">Elige tu archivo CSV</span>
          <input type="file" accept=".csv" onChange={alElegirArchivo} className="hidden" />
        </label>
        <p className="mt-1 text-sm text-texto-suave">Exporta tu lista desde Excel/Sheets como CSV primero.</p>
      </div>

      {columnas.length > 0 && (
        <div className="space-y-4 rounded-tarjeta border border-borde p-5">
          <h2 className="font-semibold text-texto">Empareja tus columnas</h2>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {CAMPOS_REQUERIDOS.map((campo) => (
              <div key={campo.clave}>
                <label className="mb-1 block text-sm font-medium text-texto">
                  {campo.etiqueta}
                  {campo.requerido && <span className="text-peligro"> *</span>}
                </label>
                <Seleccion
                  value={mapeo[campo.clave] ?? ""}
                  onChange={(e) => setMapeo((m) => ({ ...m, [campo.clave]: e.target.value }))}
                >
                  <option value="">— No importar —</option>
                  {columnas.map((col) => (
                    <option key={col} value={col}>
                      {col}
                    </option>
                  ))}
                </Seleccion>
              </div>
            ))}
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-texto-suave">
              Vista previa ({filas.length} fila{filas.length === 1 ? "" : "s"} en total)
            </p>
            <div className="overflow-x-auto rounded-xl border border-borde">
              <table className="w-full text-sm">
                <thead className="bg-borde/20 text-texto-suave">
                  <tr>
                    <th className="px-3 py-2 text-left">Nombre</th>
                    <th className="px-3 py-2 text-left">Teléfono</th>
                    <th className="px-3 py-2 text-left">Correo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borde">
                  {filas.slice(0, 5).map((fila, indice) => (
                    <tr key={indice}>
                      <td className="px-3 py-2 text-texto">{mapeo.nombreCompleto ? fila[mapeo.nombreCompleto] : "—"}</td>
                      <td className="px-3 py-2 text-texto">{mapeo.telefono ? fila[mapeo.telefono] : "—"}</td>
                      <td className="px-3 py-2 text-texto">{mapeo.correo ? fila[mapeo.correo] : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Boton onClick={enviar} disabled={!listoParaImportar} cargando={pendiente}>
            Importar {filas.length} cliente{filas.length === 1 ? "" : "s"}
          </Boton>
        </div>
      )}

      {resultado && (
        <div
          className={`flex items-start gap-2 rounded-xl p-4 text-sm ${
            resultado.error ? "bg-peligro/10 text-peligro" : "bg-exito/10 text-texto"
          }`}
        >
          {resultado.error ? (
            <>
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {resultado.error}
            </>
          ) : (
            <>
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-exito" aria-hidden="true" />
              Se importaron {resultado.importados}, se omitieron {resultado.omitidos} repetidos o incompletos.
            </>
          )}
        </div>
      )}
    </div>
  );
}
