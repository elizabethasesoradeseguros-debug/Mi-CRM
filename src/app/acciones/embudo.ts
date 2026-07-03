"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede } from "@/lib/permisos";
import { registrarAuditoria } from "@/lib/auditoria";
import { registrarInteraccion } from "@/lib/interacciones";

async function obtenerClienteOFallar(clienteId: string) {
  const sesion = await auth();
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!cliente || cliente.eliminadoEn) throw new Error("Ese cliente ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "editar", { vendedorId: cliente.vendedorId })) {
    throw new Error("No tienes permiso para modificar este cliente.");
  }
  return { sesion: sesion!, cliente };
}

function revalidarTodo(clienteId: string) {
  revalidatePath("/embudo");
  revalidatePath("/clientes");
  revalidatePath(`/clientes/${clienteId}`);
  revalidatePath("/completados");
  revalidatePath("/perdidos");
  revalidatePath("/archivados");
  revalidatePath("/tablero");
}

// Mueve un cliente a otra etapa (arrastrar y soltar en el embudo, función 4).
export async function moverClienteEtapa(clienteId: string, nuevaEtapaId: string) {
  const { sesion, cliente } = await obtenerClienteOFallar(clienteId);
  if (cliente.etapaId === nuevaEtapaId) return;

  const etapaNueva = await prisma.etapaEmbudo.findUnique({ where: { id: nuevaEtapaId } });
  if (!etapaNueva) throw new Error("Esa etapa no existe.");

  await prisma.cliente.update({
    where: { id: clienteId },
    data: { etapaId: nuevaEtapaId, etapaCambiadaEn: new Date() },
  });

  await registrarInteraccion({
    clienteId,
    tipo: "CAMBIO_ETAPA",
    descripcion: `Movido a la etapa "${etapaNueva.nombre}"`,
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Cliente",
    entidadId: clienteId,
    detalle: `Movió a ${cliente.nombreCompleto} a la etapa ${etapaNueva.nombre}`,
  });

  revalidarTodo(clienteId);
}

// Marcar como Ganado 🎉 (función 13): dispara celebración en el cliente y
// mueve la tarjeta a "Completados".
export async function marcarGanado(clienteId: string) {
  const { sesion, cliente } = await obtenerClienteOFallar(clienteId);

  await prisma.cliente.update({
    where: { id: clienteId },
    data: {
      estadoCartera: "GANADO",
      estadoAnterior: JSON.stringify({ estadoCartera: cliente.estadoCartera, etapaId: cliente.etapaId }),
    },
  });

  await registrarInteraccion({
    clienteId,
    tipo: "CAMBIO_ESTADO",
    descripcion: `Marcado como Ganado el ${new Date().toLocaleDateString("es-MX")}`,
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Cliente",
    entidadId: clienteId,
    detalle: `Marcó como Ganado a ${cliente.nombreCompleto} (+${cliente.valorEstimado})`,
  });

  revalidarTodo(clienteId);
}

// Marcar como Perdido, con motivo obligatorio (función 13).
export async function marcarPerdido(
  clienteId: string,
  motivoPerdidaId: string,
  motivoPerdidaTexto?: string
) {
  const { sesion, cliente } = await obtenerClienteOFallar(clienteId);
  if (!motivoPerdidaId) throw new Error("Elige el motivo de la pérdida.");

  const motivo = await prisma.motivoPerdida.findUnique({ where: { id: motivoPerdidaId } });

  await prisma.cliente.update({
    where: { id: clienteId },
    data: {
      estadoCartera: "PERDIDO",
      motivoPerdidaId,
      motivoPerdidaTexto: motivoPerdidaTexto || null,
      estadoAnterior: JSON.stringify({ estadoCartera: cliente.estadoCartera, etapaId: cliente.etapaId }),
    },
  });

  await registrarInteraccion({
    clienteId,
    tipo: "CAMBIO_ESTADO",
    descripcion: `Marcado como Perdido — motivo: ${motivo?.texto ?? "Otro"}${
      motivoPerdidaTexto ? ` (${motivoPerdidaTexto})` : ""
    }`,
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Cliente",
    entidadId: clienteId,
    detalle: `Marcó como Perdido a ${cliente.nombreCompleto}`,
  });

  revalidarTodo(clienteId);
}

// Reactiva a un cliente Perdido: vuelve al embudo como "Nuevo" con próxima
// acción de reenganche ya puesta.
export async function reactivarPerdido(clienteId: string) {
  const { sesion, cliente } = await obtenerClienteOFallar(clienteId);

  const primeraEtapa = await prisma.etapaEmbudo.findFirst({
    where: { archivada: false },
    orderBy: { orden: "asc" },
  });
  const manana = new Date();
  manana.setDate(manana.getDate() + 1);

  await prisma.cliente.update({
    where: { id: clienteId },
    data: {
      estadoCartera: "ACTIVO",
      etapaId: primeraEtapa?.id,
      etapaCambiadaEn: new Date(),
      motivoPerdidaId: null,
      motivoPerdidaTexto: null,
      proximaAccion: "Reenganchar: preguntar si ya es buen momento",
      proximaAccionFecha: manana,
    },
  });

  await registrarInteraccion({
    clienteId,
    tipo: "CAMBIO_ESTADO",
    descripcion: "Reactivado desde Perdidos",
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Cliente",
    entidadId: clienteId,
    detalle: `Reactivó a ${cliente.nombreCompleto}`,
  });

  revalidarTodo(clienteId);
}

// Reactiva a un cliente Ganado (recompra): regresa al embudo activo.
export async function reactivarGanado(clienteId: string) {
  const { sesion, cliente } = await obtenerClienteOFallar(clienteId);

  const primeraEtapa = await prisma.etapaEmbudo.findFirst({
    where: { archivada: false },
    orderBy: { orden: "asc" },
  });

  await prisma.cliente.update({
    where: { id: clienteId },
    data: {
      estadoCartera: "ACTIVO",
      etapaId: primeraEtapa?.id,
      etapaCambiadaEn: new Date(),
      proximaAccion: "Dar seguimiento a nueva compra",
      proximaAccionFecha: new Date(),
    },
  });

  await registrarInteraccion({
    clienteId,
    tipo: "CAMBIO_ESTADO",
    descripcion: "Reactivado desde Completados (recompra)",
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Cliente",
    entidadId: clienteId,
    detalle: `Reactivó (recompra) a ${cliente.nombreCompleto}`,
  });

  revalidarTodo(clienteId);
}

// Reactiva a un cliente ACTIVO que se enfrió (sin cambiar su etapa ni
// estado): solo le pone una próxima acción de reenganche (función 16,
// vista "Para reactivar").
export async function reactivarFrioActivo(clienteId: string) {
  const { sesion, cliente } = await obtenerClienteOFallar(clienteId);

  const manana = new Date();
  manana.setDate(manana.getDate() + 1);

  await prisma.cliente.update({
    where: { id: clienteId },
    data: {
      proximaAccion: "Reenganchar: preguntar si ya es buen momento",
      proximaAccionFecha: manana,
    },
  });

  await registrarInteraccion({
    clienteId,
    tipo: "NOTA",
    descripcion: "Reactivado desde 'Para reactivar' (estaba frío y sin movimiento)",
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Cliente",
    entidadId: clienteId,
    detalle: `Reactivó (frío) a ${cliente.nombreCompleto}`,
  });

  revalidarTodo(clienteId);
}

// Archivar: cualquier estado puede archivarse. Guarda el estado anterior
// para poder restaurarlo (función 13 / 4.bis-F).
export async function archivarCliente(clienteId: string) {
  const { sesion, cliente } = await obtenerClienteOFallar(clienteId);

  await prisma.cliente.update({
    where: { id: clienteId },
    data: {
      estadoAnterior: JSON.stringify({ estadoCartera: cliente.estadoCartera, etapaId: cliente.etapaId }),
      estadoCartera: "ARCHIVADO",
    },
  });

  await registrarInteraccion({
    clienteId,
    tipo: "CAMBIO_ESTADO",
    descripcion: "Archivado",
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "archivo",
    entidadTipo: "Cliente",
    entidadId: clienteId,
    detalle: `Archivó a ${cliente.nombreCompleto}`,
  });

  revalidarTodo(clienteId);
}

export async function restaurarCliente(clienteId: string) {
  const { sesion, cliente } = await obtenerClienteOFallar(clienteId);

  let anterior: { estadoCartera?: string; etapaId?: string | null } = {};
  try {
    anterior = cliente.estadoAnterior ? JSON.parse(cliente.estadoAnterior) : {};
  } catch {
    anterior = {};
  }

  await prisma.cliente.update({
    where: { id: clienteId },
    data: {
      estadoCartera: anterior.estadoCartera ?? "ACTIVO",
      etapaId: anterior.etapaId ?? cliente.etapaId,
      estadoAnterior: null,
    },
  });

  await registrarInteraccion({
    clienteId,
    tipo: "CAMBIO_ESTADO",
    descripcion: "Restaurado desde Archivados",
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "restauro",
    entidadTipo: "Cliente",
    entidadId: clienteId,
    detalle: `Restauró a ${cliente.nombreCompleto}`,
  });

  revalidarTodo(clienteId);
}
