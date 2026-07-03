"use client";

import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";

interface ModalProps {
  abierto: boolean;
  onCerrar: () => void;
  titulo: string;
  descripcion?: string;
  children: ReactNode;
  pie?: ReactNode;
  ancho?: "sm" | "md" | "lg";
}

const ANCHOS = { sm: "max-w-sm", md: "max-w-lg", lg: "max-w-2xl" };

// Modal accesible: Esc cierra, el foco queda atrapado dentro (no se escapa
// con Tab), y el foco vuelve al elemento que lo abrió al cerrar (sección
// 3.17). Usa vidrio translúcido en el fondo del overlay.
export function Modal({
  abierto,
  onCerrar,
  titulo,
  descripcion,
  children,
  pie,
  ancho = "md",
}: ModalProps) {
  const referenciaModal = useRef<HTMLDivElement>(null);
  const elementoPrevioConFoco = useRef<HTMLElement | null>(null);
  const prefiereMenosMovimiento = useReducedMotion();

  useEffect(() => {
    if (!abierto) return;
    elementoPrevioConFoco.current = document.activeElement as HTMLElement;
    referenciaModal.current?.focus();

    function alPresionarTecla(evento: KeyboardEvent) {
      if (evento.key === "Escape") {
        onCerrar();
        return;
      }
      if (evento.key !== "Tab") return;

      const nodo = referenciaModal.current;
      if (!nodo) return;
      const focables = nodo.querySelectorAll<HTMLElement>(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focables.length === 0) return;
      const primero = focables[0];
      const ultimo = focables[focables.length - 1];

      if (evento.shiftKey && document.activeElement === primero) {
        evento.preventDefault();
        ultimo.focus();
      } else if (!evento.shiftKey && document.activeElement === ultimo) {
        evento.preventDefault();
        primero.focus();
      }
    }

    document.addEventListener("keydown", alPresionarTecla);
    return () => {
      document.removeEventListener("keydown", alPresionarTecla);
      elementoPrevioConFoco.current?.focus();
    };
  }, [abierto, onCerrar]);

  if (typeof document === "undefined") return null;

  return createPortal(
    <AnimatePresence>
      {abierto && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 bg-stone-950/40 backdrop-blur-sm"
            onClick={onCerrar}
            aria-hidden="true"
          />
          <motion.div
            ref={referenciaModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-titulo"
            tabIndex={-1}
            initial={
              prefiereMenosMovimiento
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={
              prefiereMenosMovimiento
                ? { opacity: 0 }
                : { opacity: 0, scale: 0.96, y: 12 }
            }
            transition={{ duration: 0.2 }}
            className={cn(
              "vidrio relative w-full rounded-tarjeta p-6 shadow-elevada",
              ANCHOS[ancho]
            )}
          >
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 id="modal-titulo" className="text-xl font-semibold text-texto">
                  {titulo}
                </h2>
                {descripcion && (
                  <p className="mt-1 text-sm text-texto-suave">{descripcion}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onCerrar}
                aria-label="Cerrar"
                className="area-toque -m-2 shrink-0 rounded-lg p-2 text-texto-suave hover:text-texto cursor-pointer"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
            {children}
            {pie && <div className="mt-6 flex justify-end gap-3">{pie}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
