"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Modal } from "@/components/ui/Modal";

const ATAJOS = [
  { tecla: "Ctrl/Cmd + K", accion: "Abre el buscador" },
  { tecla: "N", accion: "Abre \"+ Nuevo\"" },
  { tecla: "G luego H", accion: "Va a \"Hoy te toca\"" },
  { tecla: "?", accion: "Muestra esta lista" },
  { tecla: "Esc", accion: "Cierra modales y el buscador" },
];

function escribiendoEnCampo(objetivo: EventTarget | null): boolean {
  if (!(objetivo instanceof HTMLElement)) return false;
  const etiqueta = objetivo.tagName;
  return etiqueta === "INPUT" || etiqueta === "TEXTAREA" || etiqueta === "SELECT" || objetivo.isContentEditable;
}

// Atajos de teclado globales (sección 3.17): nunca estorban a quien usa
// mouse/dedo, y se desactivan por completo mientras se escribe en un campo.
export function AtajosTeclado() {
  const [modalAbierto, setModalAbierto] = useState(false);
  const router = useRouter();
  const esperandoH = useRef(false);
  const tiempoEsperandoH = useRef<number | null>(null);

  useEffect(() => {
    function alPresionar(evento: KeyboardEvent) {
      if (evento.metaKey || evento.ctrlKey || evento.altKey) return;
      if (escribiendoEnCampo(evento.target)) return;

      if (esperandoH.current) {
        esperandoH.current = false;
        if (evento.key.toLowerCase() === "h") {
          evento.preventDefault();
          router.push("/seguimiento");
        }
        return;
      }

      if (evento.key.toLowerCase() === "g") {
        esperandoH.current = true;
        if (tiempoEsperandoH.current) window.clearTimeout(tiempoEsperandoH.current);
        tiempoEsperandoH.current = window.setTimeout(() => {
          esperandoH.current = false;
        }, 800);
        return;
      }

      if (evento.key.toLowerCase() === "n") {
        evento.preventDefault();
        document.querySelector<HTMLButtonElement>('[data-tour="boton-nuevo"]')?.click();
        return;
      }

      if (evento.key === "?") {
        evento.preventDefault();
        setModalAbierto(true);
      }
    }

    document.addEventListener("keydown", alPresionar);
    return () => document.removeEventListener("keydown", alPresionar);
  }, [router]);

  return (
    <Modal abierto={modalAbierto} onCerrar={() => setModalAbierto(false)} titulo="Atajos de teclado">
      <ul className="divide-y divide-borde">
        {ATAJOS.map((a) => (
          <li key={a.tecla} className="flex items-center justify-between gap-3 py-2 text-sm">
            <span className="text-texto-suave">{a.accion}</span>
            <kbd className="rounded-md border border-borde-fuerte bg-borde/40 px-2 py-0.5 font-mono text-xs text-texto">{a.tecla}</kbd>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
