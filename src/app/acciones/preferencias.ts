"use server";

import { cookies } from "next/headers";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { COOKIE_TEMA, COOKIE_DENSIDAD } from "@/lib/tema";
import type { Tema, Densidad } from "@/lib/constantes";

const UN_ANIO_SEGUNDOS = 60 * 60 * 24 * 365;

// Guarda el tema elegido (claro/oscuro/automático). Se guarda en una cookie
// (para que no haya parpadeo en la próxima carga) y, si hay sesión, también
// en la base de datos ligado al usuario (sección 3.9: "memoria POR USUARIO").
export async function guardarTema(tema: Tema) {
  const almacenCookies = await cookies();
  almacenCookies.set(COOKIE_TEMA, tema, {
    maxAge: UN_ANIO_SEGUNDOS,
    sameSite: "lax",
    path: "/",
  });

  const sesion = await auth();
  if (sesion?.user?.id) {
    await prisma.usuario.update({
      where: { id: sesion.user.id },
      data: { temaPreferido: tema },
    });
  }
}

export async function guardarDensidad(densidad: Densidad) {
  const almacenCookies = await cookies();
  almacenCookies.set(COOKIE_DENSIDAD, densidad, {
    maxAge: UN_ANIO_SEGUNDOS,
    sameSite: "lax",
    path: "/",
  });

  const sesion = await auth();
  if (sesion?.user?.id) {
    await prisma.usuario.update({
      where: { id: sesion.user.id },
      data: { densidadVista: densidad },
    });
  }
}
