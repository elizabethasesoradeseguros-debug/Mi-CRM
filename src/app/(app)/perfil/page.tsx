import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { User, CheckCircle2, Circle, PlayCircle } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Insignia } from "@/components/ui/Insignia";
import { Boton } from "@/components/ui/Boton";
import { FormularioCambiarContrasena } from "@/components/FormularioCambiarContrasena";
import { NOMBRES_ROL, type Rol } from "@/lib/constantes";

export const metadata: Metadata = { title: "Mi perfil" };

export default async function PaginaPerfil() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const usuario = await prisma.usuario.findUnique({
    where: { id: sesion.user.id },
    select: { nombre: true, correo: true, rol: true, avatarColor: true, onboardingCompletado: true, onboardingOmitido: true },
  });
  if (!usuario) redirect("/login");

  const tutorialVisto = usuario.onboardingCompletado || usuario.onboardingOmitido;

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-texto">Mi perfil</h1>
        <p className="text-texto-suave">Tus datos y tu cuenta</p>
      </div>

      <Tarjeta padding="lg" className="flex items-center gap-4">
        <div
          className="flex size-16 shrink-0 items-center justify-center rounded-full text-2xl font-semibold text-stone-900"
          style={{ backgroundColor: usuario.avatarColor }}
          aria-hidden="true"
        >
          {usuario.nombre.charAt(0).toUpperCase()}
        </div>
        <div>
          <p className="text-lg font-semibold text-texto">{usuario.nombre}</p>
          <p className="text-sm text-texto-suave">{usuario.correo}</p>
          <Insignia tone={usuario.rol === "ADMIN" ? "marca" : "neutral"} className="mt-1">
            {NOMBRES_ROL[usuario.rol as Rol] ?? usuario.rol}
          </Insignia>
        </div>
      </Tarjeta>

      <Tarjeta padding="lg" className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {tutorialVisto ? (
            <CheckCircle2 className="size-5 text-exito" aria-hidden="true" />
          ) : (
            <Circle className="size-5 text-texto-suave" aria-hidden="true" />
          )}
          <div>
            <p className="font-medium text-texto">Tu tutorial: {tutorialVisto ? "completado" : "pendiente"}</p>
            <p className="text-sm text-texto-suave">El recorrido guiado por el CRM.</p>
          </div>
        </div>
        <Link href="/tablero?tour=1">
          <Boton variante="secundario" iconoIzquierda={<PlayCircle className="size-4" />}>
            Ver el tutorial de nuevo
          </Boton>
        </Link>
      </Tarjeta>

      <Tarjeta padding="lg" className="space-y-3">
        <div className="flex items-center gap-1.5">
          <User className="size-5 text-marca" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-texto">Cambiar mi contraseña</h2>
        </div>
        <FormularioCambiarContrasena redirigirAlExito={false} />
      </Tarjeta>
    </div>
  );
}
