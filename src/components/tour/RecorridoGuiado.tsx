"use client";

import { useEffect, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import { useReducedMotion } from "framer-motion";
import { X } from "lucide-react";
import { Boton } from "@/components/ui/Boton";
import { marcarTutorialCompletado, marcarTutorialOmitido } from "@/app/acciones/onboarding";
import type { PasoTour } from "@/lib/tour";

interface Rectangulo {
  top: number;
  left: number;
  width: number;
  height: number;
}

const ANCHO_TOOLTIP = 320;
const ALTO_ESTIMADO_TOOLTIP = 230;
const MARGEN = 16;

// Coloca el globo de texto cerca del elemento resaltado sin salirse nunca
// de la pantalla: primero intenta a la derecha (útil cuando el elemento
// ocupa toda la altura, como el menú lateral), luego abajo, luego arriba.
function calcularPosicionTooltip(rect: Rectangulo): { left: number; top: number; transformArriba: boolean } {
  const anchoVentana = window.innerWidth;
  const altoVentana = window.innerHeight;
  const espacioDerecha = anchoVentana - (rect.left + rect.width);
  const espacioAbajo = altoVentana - (rect.top + rect.height);
  const espacioArriba = rect.top;

  if (espacioDerecha >= ANCHO_TOOLTIP + MARGEN * 2) {
    const top = Math.min(
      Math.max(MARGEN, rect.top + rect.height / 2 - ALTO_ESTIMADO_TOOLTIP / 2),
      altoVentana - ALTO_ESTIMADO_TOOLTIP - MARGEN
    );
    return { left: rect.left + rect.width + 12, top, transformArriba: false };
  }

  const left = Math.min(Math.max(MARGEN, rect.left), anchoVentana - ANCHO_TOOLTIP - MARGEN);

  if (espacioAbajo >= ALTO_ESTIMADO_TOOLTIP + MARGEN || espacioAbajo >= espacioArriba) {
    return { left, top: rect.top + rect.height + 12, transformArriba: false };
  }

  return { left, top: Math.max(ALTO_ESTIMADO_TOOLTIP + MARGEN, rect.top - 12), transformArriba: true };
}

function medirElemento(selector: string): Rectangulo | null {
  const nodo = document.querySelector<HTMLElement>(`[data-tour="${selector}"]`);
  if (!nodo) return null;
  const rect = nodo.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return null;
  return { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
}

// Tour guiado de coach-marks (sección 3.10), construido sin librerías de
// paga: un solo div con box-shadow enorme crea el "agujero" de luz sobre el
// elemento señalado, y un globo de texto se posiciona junto a él.
export function RecorridoGuiado({ pasos }: { pasos: PasoTour[] }) {
  const [indice, setIndice] = useState(0);
  const [rect, setRect] = useState<Rectangulo | null>(null);
  const [montado, setMontado] = useState(false);
  const [terminado, setTerminado] = useState(false);
  const prefiereMenosMovimiento = useReducedMotion();

  const recalcular = useCallback(() => {
    if (terminado) return;
    const paso = pasos[indice];
    if (!paso) return;
    const medido = medirElemento(paso.selector);
    if (!medido) {
      // El elemento no está en esta pantalla (p. ej. celular sin sidebar):
      // se salta al siguiente paso en vez de mostrar un resaltado roto.
      if (indice < pasos.length - 1) setIndice((i) => i + 1);
      else terminar();
      return;
    }
    setRect(medido);
  }, [indice, pasos, terminado]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    setMontado(true);
  }, []);

  useEffect(() => {
    recalcular();
    window.addEventListener("resize", recalcular);
    window.addEventListener("scroll", recalcular, true);
    return () => {
      window.removeEventListener("resize", recalcular);
      window.removeEventListener("scroll", recalcular, true);
    };
  }, [recalcular]);

  useEffect(() => {
    function alTeclado(e: KeyboardEvent) {
      if (e.key === "Escape") saltar();
      if (e.key === "ArrowRight") siguiente();
      if (e.key === "ArrowLeft") atras();
    }
    document.addEventListener("keydown", alTeclado);
    return () => document.removeEventListener("keydown", alTeclado);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indice]);

  function siguiente() {
    if (indice < pasos.length - 1) setIndice((i) => i + 1);
    else terminar();
  }
  function atras() {
    if (indice > 0) setIndice((i) => i - 1);
  }
  function terminar() {
    setTerminado(true);
    setRect(null);
    marcarTutorialCompletado();
  }
  function saltar() {
    setTerminado(true);
    setRect(null);
    marcarTutorialOmitido();
  }

  if (!montado || terminado || typeof document === "undefined" || !rect) return null;

  const paso = pasos[indice];
  const posicion = calcularPosicionTooltip(rect);
  const esUltimo = indice === pasos.length - 1;

  return createPortal(
    <div className="fixed inset-0 z-[200]" role="dialog" aria-modal="true" aria-label={`Tutorial: ${paso.titulo}`}>
      {/* El "agujero de luz": un div exactamente sobre el elemento, con un
          box-shadow gigante que oscurece todo lo demás. */}
      <div
        className="pointer-events-none fixed rounded-xl"
        style={{
          top: rect.top - 6,
          left: rect.left - 6,
          width: rect.width + 12,
          height: rect.height + 12,
          boxShadow: "0 0 0 9999px rgb(28 25 23 / 0.72)",
          transition: prefiereMenosMovimiento ? undefined : "top 200ms ease, left 200ms ease, width 200ms ease, height 200ms ease",
          outline: "2px solid var(--marca-runtime)",
          outlineOffset: 2,
        }}
      />

      <div
        className="vidrio fixed z-10 w-[calc(100%-2rem)] max-w-xs rounded-tarjeta p-4 shadow-elevada"
        style={{
          left: posicion.left,
          top: posicion.top,
          transform: posicion.transformArriba ? "translateY(-100%)" : undefined,
        }}
      >
        <div className="mb-2 flex items-start justify-between gap-2">
          <p className="font-semibold text-texto">{paso.titulo}</p>
          <button
            type="button"
            onClick={saltar}
            aria-label="Saltar tour"
            className="area-toque -m-2 shrink-0 rounded-lg p-2 text-texto-suave hover:text-texto cursor-pointer"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>
        <p className="mb-4 text-sm text-texto-suave">{paso.texto}</p>
        <div className="mb-3 flex items-center gap-1" aria-hidden="true">
          {pasos.map((_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= indice ? "bg-marca" : "bg-borde"}`} />
          ))}
        </div>
        <div className="flex items-center justify-between gap-2">
          <Boton variante="fantasma" tamano="sm" onClick={saltar}>
            Saltar tour
          </Boton>
          <div className="flex gap-2">
            {indice > 0 && (
              <Boton variante="secundario" tamano="sm" onClick={atras}>
                Atrás
              </Boton>
            )}
            <Boton tamano="sm" onClick={siguiente}>
              {esUltimo ? "Entendido" : "Siguiente"}
            </Boton>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
