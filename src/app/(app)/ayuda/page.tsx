import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PlayCircle, Keyboard, Sun, Flame, MessageCircle, ClipboardCheck } from "lucide-react";
import { auth } from "@/auth";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Boton } from "@/components/ui/Boton";

export const metadata: Metadata = { title: "Ayuda" };

const ATAJOS = [
  { tecla: "Ctrl/Cmd + K", accion: "Abre el buscador" },
  { tecla: "/", accion: "Abre el buscador" },
  { tecla: "N", accion: "Abre \"+ Nuevo\"" },
  { tecla: "G luego H", accion: "Va a \"Hoy te toca\"" },
  { tecla: "?", accion: "Muestra esta lista de atajos" },
  { tecla: "Esc", accion: "Cierra modales y el buscador" },
];

const RITUAL = [
  { icono: Sun, texto: "Abre \"Hoy te toca\" — es tu punto de partida cada mañana." },
  { icono: Flame, texto: "Contacta primero a los clientes calientes 🔥 y a las acciones vencidas." },
  { icono: MessageCircle, texto: "Usa los botones de WhatsApp/correo de un clic para escribirles ya." },
  { icono: ClipboardCheck, texto: "Después de cada contacto, registra qué pasó y deja siempre la próxima acción con fecha." },
];

export default async function PaginaAyuda() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-texto">Ayuda</h1>
        <p className="text-texto-suave">Todo lo que necesitas para sacarle jugo al CRM</p>
      </div>

      <Tarjeta padding="lg" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <PlayCircle className="size-5 text-marca" aria-hidden="true" />
          <div>
            <p className="font-medium text-texto">Ver el tutorial de nuevo</p>
            <p className="text-sm text-texto-suave">El recorrido guiado desde el paso 1.</p>
          </div>
        </div>
        <Link href="/tablero?tour=1">
          <Boton variante="secundario">Relanzar tutorial</Boton>
        </Link>
      </Tarjeta>

      <Tarjeta padding="lg" className="space-y-3">
        <div className="flex items-center gap-1.5">
          <Keyboard className="size-5 text-marca" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-texto">Atajos de teclado</h2>
        </div>
        <ul className="divide-y divide-borde">
          {ATAJOS.map((a) => (
            <li key={a.tecla} className="flex items-center justify-between gap-3 py-2 text-sm">
              <span className="text-texto-suave">{a.accion}</span>
              <kbd className="rounded-md border border-borde-fuerte bg-borde/40 px-2 py-0.5 font-mono text-xs text-texto">{a.tecla}</kbd>
            </li>
          ))}
        </ul>
      </Tarjeta>

      <Tarjeta padding="lg" className="space-y-3">
        <h2 className="text-lg font-semibold text-texto">¿Cómo uso esto cada mañana?</h2>
        <ol className="space-y-3">
          {RITUAL.map((r, i) => (
            <li key={i} className="flex items-start gap-3 text-sm">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-marca/15 text-stone-700 dark:text-marca">
                <r.icono className="size-4" aria-hidden="true" />
              </span>
              <span className="pt-0.5 text-texto">{r.texto}</span>
            </li>
          ))}
        </ol>
      </Tarjeta>
    </div>
  );
}
