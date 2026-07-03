"use server";

import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { signIn } from "@/auth";
import { prisma } from "@/lib/prisma";
import { COOKIE_TEMA, COOKIE_DENSIDAD } from "@/lib/tema";

export interface EstadoLogin {
  error?: string;
}

// Inicia sesión con correo y contraseña. El mensaje de error es siempre el
// mismo aviso genérico (no revelamos si el correo existe o si el bloqueo es
// por intentos fallidos, ver 4.bis-J).
export async function iniciarSesion(
  _estadoAnterior: EstadoLogin,
  formData: FormData
): Promise<EstadoLogin> {
  const correo = String(formData.get("correo") ?? "").trim().toLowerCase();
  const contrasena = String(formData.get("contrasena") ?? "");
  const destino = String(formData.get("destino") ?? "/tablero");

  try {
    await signIn("credentials", {
      correo,
      contrasena,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        error:
          "No pudimos iniciar tu sesión. Revisa tu correo y contraseña, o espera unos minutos si intentaste varias veces seguidas.",
      };
    }
    throw error;
  }

  // Sincroniza el tema y la densidad guardados del usuario a la cookie local
  // (para que se vean correctos desde la primera pantalla, sin parpadeo).
  const usuario = await prisma.usuario.findUnique({ where: { correo } });
  if (usuario) {
    const almacenCookies = await cookies();
    almacenCookies.set(COOKIE_TEMA, usuario.temaPreferido, {
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      path: "/",
    });
    almacenCookies.set(COOKIE_DENSIDAD, usuario.densidadVista, {
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
      path: "/",
    });
  }

  // Si tiene contraseña temporal, manda directo a cambiarla — no confíes
  // solo en el proxy para este primer salto justo después de iniciar sesión
  // (la navegación que dispara este redirect() es del propio cliente y no
  // siempre vuelve a pasar por proxy.ts antes de pintar la página).
  if (usuario?.debeCambiarContrasena) {
    redirect("/cambiar-contrasena");
  }

  redirect(destino.startsWith("/") ? destino : "/tablero");
}
