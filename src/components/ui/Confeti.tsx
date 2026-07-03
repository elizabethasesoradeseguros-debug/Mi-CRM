"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const COLORES = ["#e8b763", "#16a34a", "#3b82f6", "#ef4444", "#8b5cf6"];

function piezasAleatorias(cantidad: number) {
  return Array.from({ length: cantidad }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    retraso: Math.random() * 0.4,
    duracion: 1.2 + Math.random() * 0.8,
    color: COLORES[i % COLORES.length],
    rotacion: Math.random() * 360,
  }));
}

// Animación de celebración breve (~1.5-2s) al marcar un cliente como Ganado
// (función 13). Respeta prefers-reduced-motion: si está activo, no anima
// nada (solo se muestra el toast de éxito).
export function Confeti({ activo, onFin }: { activo: boolean; onFin: () => void }) {
  const prefiereMenosMovimiento = useReducedMotion();
  const [piezas] = useState(() => piezasAleatorias(28));

  useEffect(() => {
    if (!activo) return;
    const tiempo = prefiereMenosMovimiento ? 100 : 2000;
    const temporizador = setTimeout(onFin, tiempo);
    return () => clearTimeout(temporizador);
  }, [activo, onFin, prefiereMenosMovimiento]);

  if (prefiereMenosMovimiento) return null;

  return (
    <AnimatePresence>
      {activo && (
        <div className="pointer-events-none fixed inset-0 z-[110] overflow-hidden" aria-hidden="true">
          {piezas.map((pieza) => (
            <motion.span
              key={pieza.id}
              initial={{ top: "-5%", left: `${pieza.x}%`, opacity: 1, rotate: 0 }}
              animate={{ top: "105%", opacity: 0, rotate: pieza.rotacion }}
              transition={{ duration: pieza.duracion, delay: pieza.retraso, ease: "easeIn" }}
              style={{ backgroundColor: pieza.color }}
              className="absolute size-2.5 rounded-sm"
            />
          ))}
        </div>
      )}
    </AnimatePresence>
  );
}
