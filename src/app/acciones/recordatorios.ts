"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export interface EstadoRecordatorio {
  error?: string;
  valoresEnviados?: Record<string, string>;
}

export async function crearRecordatorio(
  _estadoAnterior: EstadoRecordatorio,
  formData: FormData
): Promise<EstadoRecordatorio> {
  const sesion = await auth();
  if (!sesion?.user) return { error: "Debes iniciar sesión." };

  const texto = String(formData.get("texto") ?? "").trim();
  const fecha = String(formData.get("fecha") ?? "");
  const hora = String(formData.get("hora") ?? "09:00");
  const clienteId = String(formData.get("clienteId") ?? "") || undefined;
  const valoresEnviados = { texto, fecha, hora };

  if (!texto) return { error: "Escribe qué quieres recordar.", valoresEnviados };
  if (!fecha) return { error: "Elige una fecha.", valoresEnviados };

  await prisma.recordatorio.create({
    data: {
      usuarioId: sesion.user.id,
      clienteId,
      texto,
      fechaHora: new Date(`${fecha}T${hora}:00`),
    },
  });

  // "layout" además de "page": la campanita de recordatorios vive en
  // (app)/layout.tsx (se comparte en toda la app), así que hay que avisarle
  // a ese layout que sus datos cambiaron — si no, se queda con el contador
  // viejo hasta que se recargue la página por otro lado.
  revalidatePath("/seguimiento", "layout");
  return {};
}

export async function marcarRecordatorioHecho(recordatorioId: string) {
  const sesion = await auth();
  const recordatorio = await prisma.recordatorio.findUnique({ where: { id: recordatorioId } });
  if (!sesion?.user || !recordatorio || recordatorio.usuarioId !== sesion.user.id) {
    throw new Error("No tienes permiso para modificar este recordatorio.");
  }
  await prisma.recordatorio.update({ where: { id: recordatorioId }, data: { completado: true } });
  // "layout" además de "page": la campanita de recordatorios vive en
  // (app)/layout.tsx (se comparte en toda la app), así que hay que avisarle
  // a ese layout que sus datos cambiaron — si no, se queda con el contador
  // viejo hasta que se recargue la página por otro lado.
  revalidatePath("/seguimiento", "layout");
}

export async function posponerRecordatorio(recordatorioId: string) {
  const sesion = await auth();
  const recordatorio = await prisma.recordatorio.findUnique({ where: { id: recordatorioId } });
  if (!sesion?.user || !recordatorio || recordatorio.usuarioId !== sesion.user.id) {
    throw new Error("No tienes permiso para modificar este recordatorio.");
  }
  const nuevaFecha = new Date(recordatorio.fechaHora);
  nuevaFecha.setDate(nuevaFecha.getDate() + 1);
  await prisma.recordatorio.update({
    where: { id: recordatorioId },
    data: { fechaHora: nuevaFecha, pospuestoHasta: nuevaFecha },
  });
  // "layout" además de "page": la campanita de recordatorios vive en
  // (app)/layout.tsx (se comparte en toda la app), así que hay que avisarle
  // a ese layout que sus datos cambiaron — si no, se queda con el contador
  // viejo hasta que se recargue la página por otro lado.
  revalidatePath("/seguimiento", "layout");
}
