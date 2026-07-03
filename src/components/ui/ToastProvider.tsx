"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";

type TipoToast = "exito" | "error" | "info";

interface ToastMostrado {
  id: number;
  tipo: TipoToast;
  mensaje: string;
  etiquetaAccion?: string;
  alPresionarAccion?: () => void;
}

interface OpcionesToast {
  etiquetaAccion?: string;
  alPresionarAccion?: () => void;
  duracionMs?: number;
}

interface ContextoToast {
  mostrar: (tipo: TipoToast, mensaje: string, opciones?: OpcionesToast) => void;
  exito: (mensaje: string, opciones?: OpcionesToast) => void;
  error: (mensaje: string, opciones?: OpcionesToast) => void;
  info: (mensaje: string, opciones?: OpcionesToast) => void;
}

const ContextoToastReact = createContext<ContextoToast | null>(null);

const ICONOS: Record<TipoToast, ReactNode> = {
  exito: <CheckCircle2 className="size-5 text-exito" aria-hidden="true" />,
  error: <AlertCircle className="size-5 text-peligro" aria-hidden="true" />,
  info: <Info className="size-5 text-info" aria-hidden="true" />,
};

let contadorId = 0;

// Toasts del sistema: éxito (verde), error/aviso (lenguaje humano) e info,
// con soporte para botón "Deshacer" (~6s, sección 3.19). Se anuncian a
// lectores de pantalla con aria-live.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMostrado[]>([]);
  const prefiereMenosMovimiento = useReducedMotion();

  const quitar = useCallback((id: number) => {
    setToasts((actuales) => actuales.filter((t) => t.id !== id));
  }, []);

  const mostrar = useCallback(
    (tipo: TipoToast, mensaje: string, opciones?: OpcionesToast) => {
      const id = ++contadorId;
      const duracion = opciones?.duracionMs ?? (opciones?.etiquetaAccion ? 6000 : 4000);
      setToasts((actuales) => [
        ...actuales,
        {
          id,
          tipo,
          mensaje,
          etiquetaAccion: opciones?.etiquetaAccion,
          alPresionarAccion: opciones?.alPresionarAccion,
        },
      ]);
      window.setTimeout(() => quitar(id), duracion);
    },
    [quitar]
  );

  const valor = useMemo<ContextoToast>(
    () => ({
      mostrar,
      exito: (mensaje, opciones) => mostrar("exito", mensaje, opciones),
      error: (mensaje, opciones) => mostrar("error", mensaje, opciones),
      info: (mensaje, opciones) => mostrar("info", mensaje, opciones),
    }),
    [mostrar]
  );

  return (
    <ContextoToastReact.Provider value={valor}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[100] flex flex-col items-center gap-2 px-4 sm:bottom-6"
        aria-live="polite"
        aria-atomic="true"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={prefiereMenosMovimiento ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={prefiereMenosMovimiento ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className={cn(
                "vidrio pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl px-4 py-3 shadow-elevada"
              )}
              role="status"
            >
              {ICONOS[toast.tipo]}
              <p className="flex-1 text-sm text-texto">{toast.mensaje}</p>
              {toast.etiquetaAccion && (
                <button
                  type="button"
                  onClick={() => {
                    toast.alPresionarAccion?.();
                    quitar(toast.id);
                  }}
                  className="shrink-0 rounded-lg px-2 py-1 text-sm font-semibold text-marca hover:underline cursor-pointer"
                >
                  {toast.etiquetaAccion}
                </button>
              )}
              <button
                type="button"
                aria-label="Cerrar aviso"
                onClick={() => quitar(toast.id)}
                className="shrink-0 rounded-lg p-1 text-texto-suave hover:text-texto cursor-pointer"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ContextoToastReact.Provider>
  );
}

export function useToast(): ContextoToast {
  const contexto = useContext(ContextoToastReact);
  if (!contexto) {
    throw new Error("useToast debe usarse dentro de <ToastProvider>");
  }
  return contexto;
}
