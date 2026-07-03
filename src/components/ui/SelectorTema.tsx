"use client";

import { useState, useTransition } from "react";
import { Sun, Moon, Monitor } from "lucide-react";
import { guardarTema } from "@/app/acciones/preferencias";
import type { Tema } from "@/lib/constantes";
import { cn } from "@/lib/cn";

const OPCIONES: { valor: Tema; etiqueta: string; icono: typeof Sun }[] = [
  { valor: "claro", etiqueta: "Claro", icono: Sun },
  { valor: "oscuro", etiqueta: "Oscuro", icono: Moon },
  { valor: "automatico", etiqueta: "Automático", icono: Monitor },
];

function aplicarClaseTema(tema: Tema) {
  const raiz = document.documentElement;
  const prefiereSistemaOscuro = window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches;
  const debeSerOscuro = tema === "oscuro" || (tema === "automatico" && prefiereSistemaOscuro);
  raiz.classList.toggle("dark", debeSerOscuro);
}

interface SelectorTemaProps {
  temaInicial: Tema;
  variante?: "compacta" | "completa";
}

// Selector de tema con los TRES modos obligatorios (sección 3.9). En su
// variante "compacta" es el ícono de la barra superior; en "completa" son
// los tres botones grandes de Configuración → Apariencia.
export function SelectorTema({ temaInicial, variante = "compacta" }: SelectorTemaProps) {
  const [tema, setTema] = useState<Tema>(temaInicial);
  const [, iniciarTransicion] = useTransition();

  function elegir(nuevoTema: Tema) {
    setTema(nuevoTema);
    aplicarClaseTema(nuevoTema);
    iniciarTransicion(() => {
      guardarTema(nuevoTema);
    });
  }

  if (variante === "compacta") {
    const indiceActual = OPCIONES.findIndex((o) => o.valor === tema);
    return (
      <button
        type="button"
        data-tour="tema"
        aria-label={`Cambiar tema (actual: ${OPCIONES[indiceActual]?.etiqueta})`}
        onClick={() => elegir(OPCIONES[(indiceActual + 1) % OPCIONES.length].valor)}
        className="area-toque flex items-center justify-center rounded-xl text-texto-suave hover:bg-borde/50 hover:text-texto cursor-pointer"
        title={`Tema: ${OPCIONES[indiceActual]?.etiqueta}`}
      >
        {(() => {
          const Icono = OPCIONES[indiceActual]?.icono ?? Monitor;
          return <Icono className="size-5" aria-hidden="true" />;
        })()}
      </button>
    );
  }

  return (
    <div className="grid grid-cols-3 gap-3" role="radiogroup" aria-label="Tema">
      {OPCIONES.map(({ valor, etiqueta, icono: Icono }) => (
        <button
          key={valor}
          type="button"
          role="radio"
          aria-checked={tema === valor}
          onClick={() => elegir(valor)}
          className={cn(
            "area-toque flex flex-col items-center gap-2 rounded-xl border p-4 transition-colors cursor-pointer",
            tema === valor
              ? "border-marca bg-marca/10 text-texto"
              : "border-borde-fuerte text-texto-suave hover:bg-borde/40"
          )}
        >
          <Icono className="size-6" aria-hidden="true" />
          <span className="text-sm font-medium">{etiqueta}</span>
        </button>
      ))}
    </div>
  );
}
