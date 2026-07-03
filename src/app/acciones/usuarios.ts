"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { registrarAuditoria } from "@/lib/auditoria";

// Activa/desactiva la liga pública de agenda de un vendedor (función 14).
// Cada quien puede prender/apagar la suya; el admin puede la de cualquiera.
export async function alternarLigaAgenda(usuarioId: string) {
  const sesion = await auth();
  if (!sesion?.user) throw new Error("Debes iniciar sesión.");
  if (sesion.user.id !== usuarioId && sesion.user.rol !== "ADMIN") {
    throw new Error("No tienes permiso para cambiar esa liga.");
  }

  const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId } });
  if (!usuario) throw new Error("Ese usuario ya no existe.");

  await prisma.usuario.update({
    where: { id: usuarioId },
    data: { ligaAgendaActiva: !usuario.ligaAgendaActiva },
  });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Usuario",
    entidadId: usuarioId,
    detalle: `${usuario.ligaAgendaActiva ? "Desactivó" : "Activó"} la liga de agenda de ${usuario.nombre}`,
  });

  revalidatePath("/paginas-agenda");
}
