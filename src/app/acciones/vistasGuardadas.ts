"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// Vistas guardadas (sección 3.14): guarda la combinación de filtros actual
// con un nombre, para volver a aplicarla con un clic.
export async function guardarVistaGuardada(pantalla: string, nombre: string, querystring: string) {
  const sesion = await auth();
  if (!sesion?.user) throw new Error("Debes iniciar sesión.");
  if (!nombre.trim()) throw new Error("Ponle un nombre a la vista.");

  await prisma.vistaGuardada.create({
    data: {
      usuarioId: sesion.user.id,
      pantalla,
      nombre: nombre.trim(),
      filtrosJson: JSON.stringify({ query: querystring }),
    },
  });

  revalidatePath(`/${pantalla}`);
}

export async function eliminarVistaGuardada(vistaId: string) {
  const sesion = await auth();
  if (!sesion?.user) throw new Error("Debes iniciar sesión.");

  const vista = await prisma.vistaGuardada.findUnique({ where: { id: vistaId } });
  if (!vista || vista.usuarioId !== sesion.user.id) throw new Error("Esa vista ya no existe.");

  await prisma.vistaGuardada.delete({ where: { id: vistaId } });
  revalidatePath(`/${vista.pantalla}`);
}
