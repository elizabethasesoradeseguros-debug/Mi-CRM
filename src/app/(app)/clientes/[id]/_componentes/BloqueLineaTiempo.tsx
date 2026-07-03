"use client";

import { useRef, useState, useTransition } from "react";
import {
  History,
  Phone,
  MessageSquare,
  CalendarDays,
  Wallet,
  ArrowRightLeft,
  AlertTriangle,
  FileText,
  UserCog,
  StickyNote,
} from "lucide-react";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Boton } from "@/components/ui/Boton";
import { AreaTexto, Entrada } from "@/components/ui/Campo";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { useToast } from "@/components/ui/ToastProvider";
import { agregarNota } from "@/app/acciones/clientes";
import { formatoHumano } from "@/lib/fechas";
import type { TipoInteraccion } from "@/lib/constantes";

const ICONOS: Record<TipoInteraccion, typeof Phone> = {
  LLAMADA: Phone,
  MENSAJE: MessageSquare,
  CITA: CalendarDays,
  PAGO: Wallet,
  CAMBIO_ETAPA: ArrowRightLeft,
  CAMBIO_ESTADO: ArrowRightLeft,
  OBJECION: AlertTriangle,
  ARCHIVO: FileText,
  REASIGNACION: UserCog,
  NOTA: StickyNote,
};

interface InteraccionItem {
  id: string;
  tipo: string;
  descripcion: string;
  fecha: Date;
  autor: { nombre: string };
}

export function BloqueLineaTiempo({
  clienteId,
  interacciones,
  puedeEditar,
}: {
  clienteId: string;
  interacciones: InteraccionItem[];
  puedeEditar: boolean;
}) {
  const [texto, setTexto] = useState("");
  const [fecha, setFecha] = useState("");
  const [pendiente, iniciarTransicion] = useTransition();
  const toast = useToast();
  const areaRef = useRef<HTMLTextAreaElement>(null);

  function guardarNota() {
    if (!texto.trim()) return;
    iniciarTransicion(async () => {
      try {
        await agregarNota(clienteId, texto, fecha || undefined);
        setTexto("");
        setFecha("");
        toast.exito("Nota guardada ✓");
      } catch {
        toast.error("No se pudo guardar la nota. Intenta de nuevo.");
      }
    });
  }

  return (
    <Tarjeta>
      <h2 className="mb-4 text-lg font-semibold text-texto">Historial de interacciones</h2>

      {puedeEditar && (
        <div className="mb-5 space-y-2 rounded-xl border border-borde-fuerte p-4">
          <AreaTexto
            ref={areaRef}
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            placeholder="Registra una llamada, mensaje o nota…"
            className="min-h-16"
          />
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-sm text-texto-suave" htmlFor="fecha-nota">
              Fecha (opcional, si fue en otro momento)
            </label>
            <Entrada
              id="fecha-nota"
              type="datetime-local"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              className="w-auto"
            />
            <Boton tamano="sm" cargando={pendiente} onClick={guardarNota} className="ml-auto">
              Guardar nota
            </Boton>
          </div>
        </div>
      )}

      {interacciones.length === 0 ? (
        <EstadoVacio icono={<History />} titulo="Sin historial todavía" descripcion="Cada llamada, mensaje, pago o cambio quedará registrado aquí." />
      ) : (
        <ol className="space-y-4">
          {interacciones.map((interaccion) => {
            const Icono = ICONOS[interaccion.tipo as TipoInteraccion] ?? StickyNote;
            return (
              <li key={interaccion.id} className="flex gap-3">
                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-borde/50 text-texto-suave">
                  <Icono className="size-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1 border-b border-borde pb-4">
                  <p className="text-texto">{interaccion.descripcion}</p>
                  <p className="mt-0.5 text-sm text-texto-suave">
                    {formatoHumano(interaccion.fecha)} · {interaccion.autor.nombre}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </Tarjeta>
  );
}
