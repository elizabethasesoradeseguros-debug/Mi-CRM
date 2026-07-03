import { Suspense } from "react";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { obtenerRecordatoriosDeHoy, contarNuevosSinContactar } from "@/lib/seguimiento";
import { Sidebar } from "@/components/layout/Sidebar";
import { Topbar } from "@/components/layout/Topbar";
import { BottomNav } from "@/components/layout/BottomNav";
import { LanzadorTour } from "@/components/tour/LanzadorTour";
import { AtajosTeclado } from "@/components/AtajosTeclado";
import { TransicionPagina } from "@/components/TransicionPagina";
import { COOKIE_TEMA, esTemaValido } from "@/lib/tema";
import type { Tema } from "@/lib/constantes";

// Envoltura de toda la parte privada del CRM: verifica sesión (defensa
// adicional, la protección real ya la hace proxy.ts), y arma el andamiaje de
// navegación (sidebar/topbar/barra inferior) que comparten todas las
// pantallas autenticadas.
export default async function LayoutApp({
  children,
}: {
  children: React.ReactNode;
}) {
  const sesion = await auth();
  if (!sesion?.user) {
    redirect("/login");
  }

  const [configuracion, almacenCookies, recordatorios, contadorNuevos, usuarioOnboarding] = await Promise.all([
    obtenerConfiguracion(),
    cookies(),
    obtenerRecordatoriosDeHoy(sesion.user.id),
    contarNuevosSinContactar(sesion.user),
    prisma.usuario.findUnique({
      where: { id: sesion.user.id },
      select: { onboardingCompletado: true, onboardingOmitido: true },
    }),
  ]);
  const temaCookie = almacenCookies.get(COOKIE_TEMA)?.value;
  const tema: Tema = esTemaValido(temaCookie) ? temaCookie : "automatico";
  const recordatoriosSerializados = recordatorios.map((r) => ({
    id: r.id,
    texto: r.texto,
    fechaHora: r.fechaHora.toISOString(),
    cliente: r.cliente ? { id: r.cliente.id, nombreCompleto: r.cliente.nombreCompleto } : null,
  }));

  return (
    <div className="flex min-h-dvh">
      <Sidebar rol={sesion.user.rol} nombreNegocio={configuracion.nombreNegocio} contadorNuevos={contadorNuevos} />
      <div className="flex min-h-dvh flex-1 flex-col">
        <Topbar
          nombreUsuario={sesion.user.name ?? "Cuenta"}
          temaInicial={tema}
          recordatorios={recordatoriosSerializados}
        />
        <main className="flex-1 px-4 pb-24 pt-4 sm:px-6 sm:pb-6 lg:pb-6">
          <TransicionPagina>{children}</TransicionPagina>
        </main>
      </div>
      <BottomNav rol={sesion.user.rol} contadorNuevos={contadorNuevos} />
      <AtajosTeclado />
      <Suspense fallback={null}>
        <LanzadorTour
          rol={sesion.user.rol}
          onboardingCompletado={usuarioOnboarding?.onboardingCompletado ?? false}
          onboardingOmitido={usuarioOnboarding?.onboardingOmitido ?? false}
        />
      </Suspense>
    </div>
  );
}
