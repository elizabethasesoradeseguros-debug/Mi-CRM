"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { registrarAuditoria } from "@/lib/auditoria";

// Etiquetas libres de colores (función 16): las administra el admin; al
// borrar una etiqueta solo se quita de los clientes, nada más se pierde.

export interface EstadoEtiqueta {
  error?: string;
  ok?: boolean;
}

export async function crearEtiqueta(
  _estadoAnterior: EstadoEtiqueta,
  formData: FormData
): Promise<EstadoEtiqueta> {
  const sesion = await auth();
  if (!sesion?.user || sesion.user.rol !== "ADMIN") {
    return { error: "Solo el administrador puede crear etiquetas." };
  }
  const nombre = String(formData.get("nombre") ?? "").trim();
  const color = String(formData.get("color") ?? "#e8b763");
  if (!nombre) return { error: "Ponle un nombre a la etiqueta." };

  const existente = await prisma.etiqueta.findUnique({ where: { nombre } });
  if (existente) return { error: "Ya existe una etiqueta con ese nombre." };

  await prisma.etiqueta.create({ data: { nombre, color } });
  revalidatePath("/clientes");
  revalidatePath("/clientes/[id]", "page");
  revalidatePath("/embudo");
  return { ok: true };
}

export async function eliminarEtiqueta(etiquetaId: string) {
  const sesion = await auth();
  if (!sesion?.user || sesion.user.rol !== "ADMIN") {
    throw new Error("Solo el administrador puede borrar etiquetas.");
  }
  const etiqueta = await prisma.etiqueta.findUnique({ where: { id: etiquetaId } });
  if (!etiqueta) return;

  // Al borrar la etiqueta, solo se quita de los clientes (la relación se
  // borra en cascada) — nunca se toca al cliente.
  await prisma.etiqueta.delete({ where: { id: etiquetaId } });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "borro",
    entidadTipo: "Etiqueta",
    entidadId: etiquetaId,
    detalle: `Borró la etiqueta "${etiqueta.nombre}"`,
  });

  revalidatePath("/clientes");
  revalidatePath("/embudo");
}

export async function ponerEtiquetasCliente(clienteId: string, etiquetaIds: string[]) {
  const sesion = await auth();
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!sesion?.user || !cliente) throw new Error("No se pudo actualizar el cliente.");

  // Se quita duplicados del arreglo de entrada porque SQLite no soporta
  // "skipDuplicates" en createMany (a diferencia de Postgres).
  const idsUnicos = Array.from(new Set(etiquetaIds));

  await prisma.$transaction([
    prisma.clienteEtiqueta.deleteMany({ where: { clienteId } }),
    prisma.clienteEtiqueta.createMany({
      data: idsUnicos.map((etiquetaId) => ({ clienteId, etiquetaId })),
    }),
  ]);

  revalidatePath(`/clientes/${clienteId}`);
  revalidatePath("/clientes");
}
