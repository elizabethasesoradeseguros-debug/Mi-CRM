import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Palette, Rows3, Building2, ArrowRight } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { SelectorTema } from "@/components/ui/SelectorTema";
import { SelectorDensidad } from "@/components/ui/SelectorDensidad";
import type { Tema, Densidad } from "@/lib/constantes";

export const metadata: Metadata = { title: "Configuración" };

export default async function PaginaConfiguracion() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const usuario = await prisma.usuario.findUnique({
    where: { id: sesion.user.id },
    select: { temaPreferido: true, densidadVista: true },
  });

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-texto">Configuración</h1>
        <p className="text-texto-suave">Cómo se ve el CRM para ti</p>
      </div>

      <Tarjeta padding="lg" className="space-y-3">
        <div className="flex items-center gap-1.5">
          <Palette className="size-5 text-marca" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-texto">Apariencia</h2>
        </div>
        <p className="text-sm text-texto-suave">Elige cómo se ve el CRM en esta cuenta. Se guarda contigo, sin importar desde qué dispositivo entres.</p>
        <SelectorTema temaInicial={(usuario?.temaPreferido as Tema) ?? "automatico"} variante="completa" />
      </Tarjeta>

      <Tarjeta padding="lg" className="space-y-3">
        <div className="flex items-center gap-1.5">
          <Rows3 className="size-5 text-marca" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-texto">Densidad</h2>
        </div>
        <p className="text-sm text-texto-suave">Qué tan pegadas se ven las listas y tarjetas.</p>
        <SelectorDensidad densidadInicial={(usuario?.densidadVista as Densidad) ?? "comoda"} />
      </Tarjeta>

      {sesion.user.rol === "ADMIN" && (
        <Link href="/admin/negocio">
          <Tarjeta padding="lg" elevaAlPasar className="flex items-center gap-3">
            <div className="flex size-11 items-center justify-center rounded-xl bg-marca/15 text-stone-700 dark:text-marca">
              <Building2 className="size-5" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-texto">Configuración del negocio</p>
              <p className="text-sm text-texto-suave">Moneda, horario, etapas, motivos, métodos de pago y metas</p>
            </div>
            <ArrowRight className="size-5 text-texto-suave" aria-hidden="true" />
          </Tarjeta>
        </Link>
      )}
    </div>
  );
}
