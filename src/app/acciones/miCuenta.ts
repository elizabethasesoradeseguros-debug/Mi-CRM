"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { registrarAuditoria } from "@/lib/auditoria";
import { esquemaCambiarContrasena } from "@/lib/validaciones/usuario";
import { valoresDeFormData } from "@/lib/formularios";

const COSTO_HASH = 12;

export interface EstadoCambiarContrasena {
  error?: string;
  camposError?: Record<string, string>;
  valoresEnviados?: Record<string, string>;
  ok?: boolean;
}

// Cambiar mi propia contraseña (sección 3.15 "Mi perfil" y 4.bis-K
// "resetear contraseña... obliga a cambiarla"): siempre pide la actual,
// siempre hashea la nueva, nunca queda en texto plano.
export async function cambiarMiContrasena(
  _estadoAnterior: EstadoCambiarContrasena,
  formData: FormData
): Promise<EstadoCambiarContrasena> {
  const valoresEnviados = valoresDeFormData(formData);
  const sesion = await auth();
  if (!sesion?.user) return { error: "Debes iniciar sesión.", valoresEnviados };

  const analizado = esquemaCambiarContrasena.safeParse(Object.fromEntries(formData));
  if (!analizado.success) {
    const camposError: Record<string, string> = {};
    for (const problema of analizado.error.issues) {
      camposError[String(problema.path[0])] = problema.message;
    }
    return { error: "Revisa los campos marcados en rojo.", camposError, valoresEnviados };
  }
  const datos = analizado.data;

  const usuario = await prisma.usuario.findUnique({ where: { id: sesion.user.id } });
  if (!usuario) return { error: "Tu cuenta ya no existe.", valoresEnviados };

  const actualValida = await bcrypt.compare(datos.contrasenaActual, usuario.contrasenaHash);
  if (!actualValida) {
    return {
      error: "Tu contraseña actual no es correcta.",
      camposError: { contrasenaActual: "No es correcta." },
      valoresEnviados,
    };
  }

  const hash = await bcrypt.hash(datos.contrasenaNueva, COSTO_HASH);
  await prisma.usuario.update({
    where: { id: usuario.id },
    data: { contrasenaHash: hash, debeCambiarContrasena: false },
  });

  await registrarAuditoria({
    usuarioId: usuario.id,
    accion: "edito",
    entidadTipo: "Usuario",
    entidadId: usuario.id,
    detalle: "Cambió su propia contraseña",
  });

  revalidatePath("/perfil");
  return { ok: true };
}
