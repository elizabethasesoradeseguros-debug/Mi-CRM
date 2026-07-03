"use client";

import { useState } from "react";
import Link from "next/link";
import { HelpCircle, LogOut, User, Settings } from "lucide-react";
import { signOut } from "next-auth/react";
import { SelectorTema } from "@/components/ui/SelectorTema";
import { BotonNuevo } from "@/components/layout/BotonNuevo";
import { CampanaRecordatorios, type RecordatorioItem } from "@/components/layout/CampanaRecordatorios";
import { BuscadorGlobal } from "@/components/layout/BuscadorGlobal";
import type { Tema } from "@/lib/constantes";

interface TopbarProps {
  nombreUsuario: string;
  temaInicial: Tema;
  recordatorios: RecordatorioItem[];
}

// Barra superior: buscador (placeholder hasta la Parte 8), campana de
// recordatorios (Parte 5), Ayuda, tema y menú de avatar (sección 3.15).
export function Topbar({ nombreUsuario, temaInicial, recordatorios }: TopbarProps) {
  const [menuAbierto, setMenuAbierto] = useState(false);
  const inicial = nombreUsuario.charAt(0).toUpperCase();

  return (
    <header className="vidrio sticky top-0 z-20 flex items-center gap-3 border-b px-4 py-3 sm:px-6 print:hidden">
      <BuscadorGlobal />

      <div className="hidden sm:block">
        <BotonNuevo />
      </div>

      <CampanaRecordatorios recordatorios={recordatorios} />

      <Link
        href="/ayuda"
        data-tour="ayuda"
        aria-label="Ayuda"
        className="area-toque hidden items-center justify-center rounded-xl text-texto-suave hover:bg-borde/50 hover:text-texto sm:flex"
      >
        <HelpCircle className="size-5" aria-hidden="true" />
      </Link>

      <SelectorTema temaInicial={temaInicial} />

      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuAbierto((v) => !v)}
          aria-label="Menú de cuenta"
          aria-expanded={menuAbierto}
          className="area-toque flex items-center justify-center rounded-full bg-marca font-bold text-stone-900 cursor-pointer"
        >
          {inicial}
        </button>
        {menuAbierto && (
          <>
            <div
              className="fixed inset-0 z-30"
              onClick={() => setMenuAbierto(false)}
              aria-hidden="true"
            />
            <div className="vidrio absolute right-0 z-40 mt-2 w-56 rounded-xl p-2 shadow-elevada">
              <p className="truncate px-3 py-2 text-sm font-medium text-texto">
                {nombreUsuario}
              </p>
              <Link
                href="/perfil"
                onClick={() => setMenuAbierto(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-texto hover:bg-borde/40"
              >
                <User className="size-4" aria-hidden="true" /> Mi perfil
              </Link>
              <Link
                href="/configuracion"
                onClick={() => setMenuAbierto(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-texto hover:bg-borde/40"
              >
                <Settings className="size-4" aria-hidden="true" /> Configuración
              </Link>
              <Link
                href="/ayuda"
                onClick={() => setMenuAbierto(false)}
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-texto hover:bg-borde/40 sm:hidden"
              >
                <HelpCircle className="size-4" aria-hidden="true" /> Ayuda
              </Link>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/login" })}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-peligro hover:bg-peligro/10 cursor-pointer"
              >
                <LogOut className="size-4" aria-hidden="true" /> Cerrar sesión
              </button>
            </div>
          </>
        )}
      </div>
    </header>
  );
}
