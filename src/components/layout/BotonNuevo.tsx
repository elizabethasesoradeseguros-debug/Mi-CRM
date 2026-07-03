"use client";

import { useState } from "react";
import Link from "next/link";
import { Plus, UserPlus, CalendarPlus, BadgeDollarSign } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/cn";

const OPCIONES = [
  { href: "/clientes/nuevo", etiqueta: "Agregar cliente", icono: UserPlus },
  { href: "/agenda/nueva", etiqueta: "Agendar cita", icono: CalendarPlus },
  { href: "/pagos/nuevo", etiqueta: "Registrar pago", icono: BadgeDollarSign },
];

// Botón "+ Nuevo" siempre a la mano (sección 3.5): abre un menú corto para
// agregar cliente, cita o pago sin tener que buscar dónde.
export function BotonNuevo({ className }: { className?: string }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <>
      <button
        type="button"
        data-tour="boton-nuevo"
        onClick={() => setAbierto(true)}
        className={cn(
          "area-toque inline-flex items-center justify-center gap-2 rounded-xl bg-marca px-4 py-2.5 font-semibold text-stone-900 shadow-suave transition-transform hover:brightness-95 active:scale-95 cursor-pointer",
          className
        )}
      >
        <Plus className="size-5" aria-hidden="true" />
        <span>Nuevo</span>
      </button>

      <Modal abierto={abierto} onCerrar={() => setAbierto(false)} titulo="¿Qué quieres agregar?">
        <div className="space-y-2">
          {OPCIONES.map(({ href, etiqueta, icono: Icono }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setAbierto(false)}
              className="area-toque flex items-center gap-3 rounded-xl border border-borde-fuerte px-4 py-3 text-texto transition-colors hover:bg-borde/40"
            >
              <Icono className="size-5 text-marca" aria-hidden="true" />
              <span className="font-medium">{etiqueta}</span>
            </Link>
          ))}
        </div>
      </Modal>
    </>
  );
}
