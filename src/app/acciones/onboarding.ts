"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

// Marca el tour de primer uso como visto (función 3.10): "se marca como
// completado por usuario en la base, para que no se repita".
export async function marcarTutorialCompletado() {
  const sesion = await auth();
  if (!sesion?.user) return;
  await prisma.usuario.update({ where: { id: sesion.user.id }, data: { onboardingCompletado: true } });
  revalidatePath("/", "layout");
}

export async function marcarTutorialOmitido() {
  const sesion = await auth();
  if (!sesion?.user) return;
  await prisma.usuario.update({ where: { id: sesion.user.id }, data: { onboardingOmitido: true } });
  revalidatePath("/", "layout");
}
