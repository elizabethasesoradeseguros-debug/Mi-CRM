"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede } from "@/lib/permisos";
import { registrarAuditoria } from "@/lib/auditoria";

// Papelera (4.bis-E): lo borrado de los últimos 30 días, restaurable por
// elemento; "Vaciar papelera" es solo del admin y requiere doble
// confirmación en la interfaz (ver PaginaPapelera). El número de días vive
// en src/lib/papelera.ts porque un archivo "use server" solo puede exportar
// funciones async.

export async function restaurarClienteDePapelera(clienteId: string) {
  const sesion = await auth();
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!cliente) throw new Error("Ese cliente ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "eliminar", { vendedorId: cliente.vendedorId })) {
    throw new Error("No tienes permiso para restaurar este cliente.");
  }

  await prisma.cliente.update({ where: { id: clienteId }, data: { eliminadoEn: null } });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "restauro",
    entidadTipo: "Cliente",
    entidadId: clienteId,
    detalle: `Restauró de la papelera a ${cliente.nombreCompleto}`,
  });

  revalidatePath("/papelera");
  revalidatePath("/clientes");
}

export async function restaurarPagoDePapelera(pagoId: string) {
  const sesion = await auth();
  const pago = await prisma.pago.findUnique({ where: { id: pagoId }, include: { cliente: true } });
  if (!pago) throw new Error("Ese pago ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "eliminar", { vendedorId: pago.cliente.vendedorId })) {
    throw new Error("No tienes permiso para restaurar este pago.");
  }

  await prisma.pago.update({ where: { id: pagoId }, data: { eliminadoEn: null } });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "restauro",
    entidadTipo: "Pago",
    entidadId: pagoId,
    detalle: `Restauró de la papelera el pago de ${pago.cliente.nombreCompleto}`,
  });

  revalidatePath("/papelera");
  revalidatePath("/pagos");
}

export async function restaurarArchivoDePapelera(archivoId: string) {
  const sesion = await auth();
  const archivo = await prisma.archivo.findUnique({ where: { id: archivoId }, include: { cliente: true } });
  if (!archivo) throw new Error("Ese archivo ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "eliminar", { vendedorId: archivo.cliente.vendedorId })) {
    throw new Error("No tienes permiso para restaurar este archivo.");
  }

  await prisma.archivo.update({ where: { id: archivoId }, data: { eliminadoEn: null } });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "restauro",
    entidadTipo: "Archivo",
    entidadId: archivoId,
    detalle: `Restauró de la papelera el archivo "${archivo.nombreArchivo}"`,
  });

  revalidatePath("/papelera");
  revalidatePath(`/clientes/${archivo.clienteId}`);
}

// Vacía TODO lo que hay en la papelera ahora mismo (borrado permanente,
// irreversible) — solo admin, con doble confirmación en la interfaz. Al
// purgar un cliente se limpian también sus registros dependientes (pagos,
// archivos, línea de tiempo, recordatorios) para no dejar nada huérfano; sus
// citas se conservan pero se desligan del cliente.
export async function vaciarPapelera(): Promise<{ borrados: number }> {
  const sesion = await auth();
  if (!sesion?.user || sesion.user.rol !== "ADMIN") {
    throw new Error("Solo el administrador puede vaciar la papelera.");
  }

  const clientes = await prisma.cliente.findMany({
    where: { eliminadoEn: { not: null } },
    select: { id: true },
  });
  const clienteIds = clientes.map((c) => c.id);

  const [pagosSueltos, archivosSueltos] = await Promise.all([
    prisma.pago.findMany({
      where: { eliminadoEn: { not: null }, clienteId: { notIn: clienteIds } },
      select: { id: true },
    }),
    prisma.archivo.findMany({
      where: { eliminadoEn: { not: null }, clienteId: { notIn: clienteIds } },
      select: { id: true },
    }),
  ]);

  await prisma.$transaction([
    prisma.archivo.deleteMany({ where: { id: { in: archivosSueltos.map((a) => a.id) } } }),
    prisma.pago.deleteMany({ where: { id: { in: pagosSueltos.map((p) => p.id) } } }),
    prisma.clienteEtiqueta.deleteMany({ where: { clienteId: { in: clienteIds } } }),
    prisma.clienteFavorito.deleteMany({ where: { clienteId: { in: clienteIds } } }),
    prisma.recordatorio.deleteMany({ where: { clienteId: { in: clienteIds } } }),
    prisma.reasignacionCliente.deleteMany({ where: { clienteId: { in: clienteIds } } }),
    prisma.interaccionTimeline.deleteMany({ where: { clienteId: { in: clienteIds } } }),
    prisma.cita.updateMany({ where: { clienteId: { in: clienteIds } }, data: { clienteId: null } }),
    prisma.pago.deleteMany({ where: { clienteId: { in: clienteIds } } }),
    prisma.archivo.deleteMany({ where: { clienteId: { in: clienteIds } } }),
    prisma.cliente.deleteMany({ where: { id: { in: clienteIds } } }),
  ]);

  const total = clienteIds.length + pagosSueltos.length + archivosSueltos.length;

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "borro",
    entidadTipo: "Papelera",
    detalle: `Vació la papelera: ${total} elemento(s) borrados para siempre`,
  });

  revalidatePath("/papelera");
  return { borrados: total };
}
