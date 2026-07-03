import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Sparkles,
  MessageSquareText,
  Thermometer,
  ListChecks,
  FileText,
  ShieldQuestion,
  Search,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";
import { iaDisponible } from "@/lib/ia/cliente";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Insignia } from "@/components/ui/Insignia";
import { ClienteLink } from "@/components/ClienteLink";

export const metadata: Metadata = { title: "Asistente IA" };

const FUNCIONES = [
  { icono: MessageSquareText, titulo: "Redacta el mensaje que cierra", descripcion: "Un borrador de WhatsApp o correo, personalizado con la etapa, la última interacción y la objeción del cliente." },
  { icono: Thermometer, titulo: "Clasifica la temperatura", descripcion: "Lee el expediente y te dice qué tan caliente está: 🔥 🟡 🔵, con una frase de por qué." },
  { icono: ListChecks, titulo: "Sugiere la próxima acción", descripcion: "Una acción concreta con fecha sugerida. Si la apruebas, se guarda de una vez." },
  { icono: FileText, titulo: "Resume el expediente", descripcion: "3 a 5 líneas con toda la historia del cliente, para retomar la conversación sin perder el hilo." },
  { icono: ShieldQuestion, titulo: "Maneja la objeción", descripcion: "Dado lo que el cliente dijo, sugiere una respuesta concreta y el siguiente paso." },
];

export default async function PaginaAsistenteIA() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const activa = iaDisponible();
  const clientesRecientes = await prisma.cliente.findMany({
    where: { eliminadoEn: null, estadoCartera: "ACTIVO", ...filtroPorRol(sesion.user) },
    orderBy: { actualizadoEn: "desc" },
    take: 8,
    select: { id: true, nombreCompleto: true, etapa: { select: { nombre: true } } },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-texto">Asistente IA</h1>
        <p className="text-texto-suave">Tu copiloto para vender</p>
      </div>

      <Tarjeta padding="lg" vidrio className="flex items-start gap-3">
        <Sparkles className="mt-0.5 size-6 shrink-0 text-marca" aria-hidden="true" />
        <div>
          <div className="mb-1 flex items-center gap-2">
            <p className="font-semibold text-texto">
              {activa ? "El asistente de IA está activo" : "Estás usando plantillas locales"}
            </p>
            <Insignia tone={activa ? "exito" : "info"}>{activa ? "Con IA" : "Sin llave"}</Insignia>
          </div>
          <p className="text-sm text-texto-suave">
            {activa
              ? "Cada botón usa Claude para generar respuestas personalizadas al expediente de cada cliente."
              : "Todo sigue funcionando con plantillas inteligentes. Activa ANTHROPIC_API_KEY en tu .env para respuestas más personalizadas."}
          </p>
        </div>
      </Tarjeta>

      <div className="space-y-3">
        {FUNCIONES.map((f) => (
          <Tarjeta key={f.titulo} padding="md" className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-marca/15 text-stone-700 dark:text-marca">
              <f.icono className="size-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-medium text-texto">{f.titulo}</p>
              <p className="text-sm text-texto-suave">{f.descripcion}</p>
            </div>
          </Tarjeta>
        ))}
      </div>

      <Tarjeta padding="lg">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-texto">Úsalo en un cliente</h2>
          <Link href="/clientes" className="inline-flex items-center gap-1 text-sm font-medium text-marca hover:underline">
            <Search className="size-4" aria-hidden="true" /> Buscar cliente
          </Link>
        </div>
        {clientesRecientes.length === 0 ? (
          <p className="text-sm text-texto-suave">Todavía no tienes clientes activos. Agrega uno para empezar.</p>
        ) : (
          <ul className="divide-y divide-borde">
            {clientesRecientes.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <ClienteLink id={c.id} nombre={c.nombreCompleto} />
                <span className="text-texto-suave">{c.etapa?.nombre ?? "—"}</span>
              </li>
            ))}
          </ul>
        )}
      </Tarjeta>
    </div>
  );
}
