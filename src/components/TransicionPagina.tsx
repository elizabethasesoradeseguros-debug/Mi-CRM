"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";

// Transición suave entre pantallas (sección 3.19): nunca un salto brusco,
// respeta prefers-reduced-motion.
export function TransicionPagina({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const prefiereMenosMovimiento = useReducedMotion();

  return (
    <motion.div
      key={pathname}
      initial={prefiereMenosMovimiento ? { opacity: 0 } : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
