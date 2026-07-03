"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Search, X, Clock, Users, CalendarDays, Wallet, StickyNote } from "lucide-react";
import { buscarGlobal, type GrupoResultados, type ResultadoBusqueda } from "@/app/acciones/busqueda";
import { cn } from "@/lib/cn";

const LLAVE_RECIENTES = "crm_busquedas_recientes";
const MAXIMO_RECIENTES = 5;

const ICONOS_GRUPO: Record<GrupoResultados["tipo"], typeof Users> = {
  clientes: Users,
  citas: CalendarDays,
  pagos: Wallet,
  notas: StickyNote,
};

function resaltar(texto: string, termino: string) {
  if (!termino.trim()) return texto;
  const indice = texto.toLowerCase().indexOf(termino.toLowerCase());
  if (indice === -1) return texto;
  return (
    <>
      {texto.slice(0, indice)}
      <mark className="rounded bg-marca/40 text-inherit">{texto.slice(indice, indice + termino.length)}</mark>
      {texto.slice(indice + termino.length)}
    </>
  );
}

export function BuscadorGlobal() {
  const [abierto, setAbierto] = useState(false);
  const [consulta, setConsulta] = useState("");
  const [grupos, setGrupos] = useState<GrupoResultados[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [indiceActivo, setIndiceActivo] = useState(0);
  const [recientes, setRecientes] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const todosLosResultados = grupos.flatMap((g) => g.resultados);

  const cerrar = useCallback(() => {
    setAbierto(false);
    setConsulta("");
    setGrupos([]);
    setIndiceActivo(0);
  }, []);

  useEffect(() => {
    function alPresionarTecla(evento: KeyboardEvent) {
      const enCampoDeTexto =
        document.activeElement instanceof HTMLInputElement ||
        document.activeElement instanceof HTMLTextAreaElement;

      if ((evento.metaKey || evento.ctrlKey) && evento.key.toLowerCase() === "k") {
        evento.preventDefault();
        setAbierto(true);
        return;
      }
      if (evento.key === "/" && !enCampoDeTexto) {
        evento.preventDefault();
        setAbierto(true);
      }
    }
    window.addEventListener("keydown", alPresionarTecla);
    return () => window.removeEventListener("keydown", alPresionarTecla);
  }, []);

  useEffect(() => {
    if (abierto) {
      // Se enfoca de inmediato (sin retraso artificial) para que, si el
      // usuario empieza a escribir apenas abre el buscador, nunca se pierda
      // ninguna tecla.
      inputRef.current?.focus();
      try {
        setRecientes(JSON.parse(window.localStorage.getItem(LLAVE_RECIENTES) ?? "[]"));
      } catch {
        setRecientes([]);
      }
    }
  }, [abierto]);

  useEffect(() => {
    if (consulta.trim().length < 2) {
      setGrupos([]);
      return;
    }
    setBuscando(true);
    const temporizador = setTimeout(() => {
      buscarGlobal(consulta).then((resultado) => {
        setGrupos(resultado);
        setIndiceActivo(0);
        setBuscando(false);
      });
    }, 250);
    return () => clearTimeout(temporizador);
  }, [consulta]);

  function guardarReciente(texto: string) {
    const actualizadas = [texto, ...recientes.filter((r) => r !== texto)].slice(0, MAXIMO_RECIENTES);
    window.localStorage.setItem(LLAVE_RECIENTES, JSON.stringify(actualizadas));
  }

  function irA(resultado: ResultadoBusqueda) {
    guardarReciente(consulta);
    router.push(resultado.href);
    cerrar();
  }

  function alPresionarTeclaEnInput(evento: React.KeyboardEvent) {
    if (evento.key === "Escape") {
      cerrar();
    } else if (evento.key === "ArrowDown") {
      evento.preventDefault();
      setIndiceActivo((i) => Math.min(i + 1, todosLosResultados.length - 1));
    } else if (evento.key === "ArrowUp") {
      evento.preventDefault();
      setIndiceActivo((i) => Math.max(i - 1, 0));
    } else if (evento.key === "Enter") {
      evento.preventDefault();
      const resultado = todosLosResultados[indiceActivo];
      if (resultado) irA(resultado);
    }
  }

  return (
    <>
      <button
        type="button"
        data-tour="buscador"
        onClick={() => setAbierto(true)}
        aria-label="Buscar"
        className="area-toque flex items-center justify-center gap-2 rounded-xl border border-borde-fuerte bg-superficie px-3.5 py-2 text-texto-suave hover:border-marca sm:flex-1 sm:justify-start sm:max-w-md"
      >
        <Search className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden truncate text-sm sm:inline">Busca clientes, teléfonos, notas…</span>
        <kbd className="ml-auto hidden rounded-md border border-borde-fuerte px-1.5 py-0.5 text-xs sm:inline">
          Ctrl K
        </kbd>
      </button>

      {abierto && (
        <div className="fixed inset-0 z-[100] flex justify-center bg-stone-950/50 p-0 sm:p-6 sm:pt-20">
          <div
            className="absolute inset-0"
            onClick={cerrar}
            aria-hidden="true"
          />
          <div className="vidrio relative flex h-dvh w-full flex-col overflow-hidden rounded-none shadow-elevada sm:h-fit sm:max-h-[70vh] sm:max-w-2xl sm:rounded-tarjeta">
            <div className="flex items-center gap-2 border-b border-borde p-3">
              <Search className="size-5 shrink-0 text-texto-suave" aria-hidden="true" />
              <input
                ref={inputRef}
                autoFocus
                value={consulta}
                onChange={(e) => setConsulta(e.target.value)}
                onKeyDown={alPresionarTeclaEnInput}
                placeholder="Busca clientes, empresas, teléfonos, notas, citas, pagos…"
                className="flex-1 bg-transparent text-base text-texto outline-none placeholder:text-texto-suave"
                aria-label="Buscar"
              />
              <button
                type="button"
                onClick={cerrar}
                aria-label="Cerrar buscador"
                className="area-toque flex items-center justify-center rounded-lg text-texto-suave hover:bg-borde/40 cursor-pointer"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {consulta.trim().length < 2 ? (
                <div className="p-3">
                  {recientes.length > 0 ? (
                    <>
                      <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-texto-suave">
                        Búsquedas recientes
                      </p>
                      <ul className="space-y-1">
                        {recientes.map((texto) => (
                          <li key={texto}>
                            <button
                              type="button"
                              onClick={() => setConsulta(texto)}
                              className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-texto hover:bg-borde/40 cursor-pointer"
                            >
                              <Clock className="size-4 text-texto-suave" aria-hidden="true" />
                              {texto}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </>
                  ) : (
                    <p className="p-3 text-center text-sm text-texto-suave">
                      Escribe al menos 2 letras para buscar en todo tu CRM.
                    </p>
                  )}
                </div>
              ) : buscando ? (
                <p className="p-6 text-center text-sm text-texto-suave">Buscando…</p>
              ) : todosLosResultados.length === 0 ? (
                <div className="flex flex-col items-center gap-3 p-8 text-center">
                  <p className="text-texto">
                    No encontré nada con &ldquo;{consulta}&rdquo;. Revisa cómo lo escribiste o crea un
                    cliente nuevo.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      router.push("/clientes/nuevo");
                      cerrar();
                    }}
                    className="rounded-xl bg-marca px-4 py-2 font-semibold text-stone-900 hover:brightness-95 cursor-pointer"
                  >
                    + Nuevo cliente
                  </button>
                </div>
              ) : (
                grupos.map((grupo) => {
                  const Icono = ICONOS_GRUPO[grupo.tipo];
                  return (
                    <div key={grupo.tipo} className="mb-2">
                      <p className="mb-1 px-3 text-xs font-semibold uppercase tracking-wide text-texto-suave">
                        {grupo.etiqueta}
                      </p>
                      <ul>
                        {grupo.resultados.map((resultado) => {
                          const indiceGlobal = todosLosResultados.indexOf(resultado);
                          return (
                            <li key={`${grupo.tipo}-${resultado.id}`}>
                              <button
                                type="button"
                                onClick={() => irA(resultado)}
                                onMouseEnter={() => setIndiceActivo(indiceGlobal)}
                                className={cn(
                                  "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left cursor-pointer",
                                  indiceGlobal === indiceActivo ? "bg-marca/15" : "hover:bg-borde/40"
                                )}
                              >
                                <Icono className="size-4 shrink-0 text-texto-suave" aria-hidden="true" />
                                <span className="min-w-0 flex-1">
                                  <span className="block truncate text-sm font-medium text-texto">
                                    {resaltar(resultado.titulo, consulta)}
                                  </span>
                                  {resultado.subtitulo && (
                                    <span className="block truncate text-xs text-texto-suave">
                                      {resultado.subtitulo}
                                    </span>
                                  )}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
