"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Bell, Check, Clock3 } from "lucide-react";
import { marcarRecordatorioHecho, posponerRecordatorio } from "@/app/acciones/recordatorios";
import { formatoHumano } from "@/lib/fechas";
import { cn } from "@/lib/cn";

export interface RecordatorioItem {
  id: string;
  texto: string;
  fechaHora: string;
  cliente: { id: string; nombreCompleto: string } | null;
}

export function CampanaRecordatorios({ recordatorios }: { recordatorios: RecordatorioItem[] }) {
  const [abierto, setAbierto] = useState(false);
  // Solo guardamos localmente los que el usuario ya atendió en esta misma
  // sesión (para que desaparezcan al instante sin esperar al servidor). La
  // lista completa siempre viene de "recordatorios" (la prop del layout),
  // así que se actualiza sola cuando el servidor manda datos nuevos —
  // guardarla en useState aparte la dejaría "congelada" con el valor de la
  // primera carga.
  const [ocultosLocalmente, setOcultosLocalmente] = useState<Set<string>>(new Set());
  const [, iniciarTransicion] = useTransition();

  const items = recordatorios.filter((r) => !ocultosLocalmente.has(r.id));

  function quitar(id: string) {
    setOcultosLocalmente((actuales) => new Set(actuales).add(id));
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        aria-label={`Recordatorios${items.length > 0 ? ` (${items.length} pendientes)` : ""}`}
        aria-expanded={abierto}
        className="area-toque relative flex items-center justify-center rounded-xl text-texto-suave hover:bg-borde/50 hover:text-texto cursor-pointer"
      >
        <Bell className="size-5" aria-hidden="true" />
        {items.length > 0 && (
          <span className="absolute right-1.5 top-1.5 flex size-4 items-center justify-center rounded-full bg-peligro text-[10px] font-bold text-white">
            {items.length > 9 ? "9+" : items.length}
          </span>
        )}
      </button>

      {abierto && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setAbierto(false)} aria-hidden="true" />
          <div className="vidrio absolute right-0 z-40 mt-2 w-80 rounded-xl p-2 shadow-elevada">
            <p className="px-2 py-2 text-sm font-semibold text-texto">Recordatorios</p>
            {items.length === 0 ? (
              <p className="px-2 py-4 text-center text-sm text-texto-suave">
                Hoy no tienes pendientes 🎉
              </p>
            ) : (
              <ul className="max-h-80 space-y-1 overflow-y-auto">
                {items.map((r) => {
                  const vencido = new Date(r.fechaHora).getTime() < Date.now();
                  return (
                    <li key={r.id} className="rounded-lg p-2 hover:bg-borde/30">
                      <p className={cn("text-sm", vencido ? "font-medium text-peligro" : "text-texto")}>
                        {r.texto}
                      </p>
                      <div className="mt-0.5 flex items-center justify-between">
                        <span className="text-xs text-texto-suave">
                          {formatoHumano(r.fechaHora)}
                          {r.cliente && (
                            <>
                              {" · "}
                              <Link href={`/clientes/${r.cliente.id}`} className="underline hover:text-marca">
                                {r.cliente.nombreCompleto}
                              </Link>
                            </>
                          )}
                        </span>
                        <div className="flex gap-1">
                          <button
                            type="button"
                            title="Hecho"
                            className="area-toque flex items-center justify-center rounded-md text-texto-suave hover:bg-exito/10 hover:text-exito cursor-pointer"
                            onClick={() => {
                              quitar(r.id);
                              iniciarTransicion(() => marcarRecordatorioHecho(r.id));
                            }}
                          >
                            <Check className="size-4" aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            title="Posponer 1 día"
                            className="area-toque flex items-center justify-center rounded-md text-texto-suave hover:bg-borde/40 cursor-pointer"
                            onClick={() => {
                              quitar(r.id);
                              iniciarTransicion(() => posponerRecordatorio(r.id));
                            }}
                          >
                            <Clock3 className="size-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}
