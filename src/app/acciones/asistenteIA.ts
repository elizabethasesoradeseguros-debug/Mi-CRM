"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede } from "@/lib/permisos";
import { registrarAuditoria } from "@/lib/auditoria";
import { registrarInteraccion } from "@/lib/interacciones";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { iaDisponible } from "@/lib/ia/cliente";
import {
  redactarMensaje,
  clasificarTemperatura,
  sugerirProximaAccion,
  resumirExpediente,
  manejarObjecion,
  type ClienteParaIA,
  type ResultadoMensaje,
  type ResultadoTemperatura,
  type ResultadoProximaAccion,
  type ResultadoResumen,
  type ResultadoObjecion,
} from "@/lib/ia/asistente";
import type { Temperatura } from "@/lib/constantes";

// "use server" solo permite exportar funciones async — por eso envolvemos
// la función síncrona iaDisponible() en esta.
export async function obtenerEstadoIA(): Promise<{ activa: boolean }> {
  return { activa: iaDisponible() };
}

async function cargarClienteParaIA(clienteId: string): Promise<ClienteParaIA> {
  const sesion = await auth();
  const [cliente, configuracion] = await Promise.all([
    prisma.cliente.findUnique({
      where: { id: clienteId },
      include: {
        etapa: { select: { nombre: true } },
        empresa: { select: { nombre: true } },
        vendedor: { select: { nombre: true } },
        interacciones: { orderBy: { fecha: "desc" }, take: 5, select: { tipo: true, descripcion: true, fecha: true } },
      },
    }),
    obtenerConfiguracion(),
  ]);
  if (!cliente || cliente.eliminadoEn) throw new Error("Ese cliente ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "ver", { vendedorId: cliente.vendedorId })) {
    throw new Error("No tienes permiso para ver a este cliente.");
  }

  return {
    id: cliente.id,
    nombreCompleto: cliente.nombreCompleto,
    telefono: cliente.telefono,
    correo: cliente.correo,
    etapaNombre: cliente.etapa?.nombre ?? null,
    temperatura: cliente.temperatura as Temperatura,
    objecionPrincipal: cliente.objecionPrincipal,
    valorEstimado: cliente.valorEstimado,
    proximaAccion: cliente.proximaAccion,
    proximaAccionFecha: cliente.proximaAccionFecha,
    fechaUltimoContacto: cliente.fechaUltimoContacto,
    notasGenerales: cliente.notasGenerales,
    empresaNombre: cliente.empresa?.nombre ?? null,
    vendedorNombre: cliente.vendedor.nombre,
    moneda: configuracion.moneda,
    interaccionesRecientes: cliente.interacciones,
  };
}

async function registrarUsoIA(clienteId: string, funcion: string) {
  const sesion = await auth();
  if (!sesion?.user) return;
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "AsistenteIA",
    entidadId: clienteId,
    detalle: `Usó el asistente de IA: ${funcion}`,
  });
}

export async function iaRedactarMensaje(
  clienteId: string,
  canal: "WHATSAPP" | "CORREO"
): Promise<ResultadoMensaje | { error: string }> {
  try {
    const cliente = await cargarClienteParaIA(clienteId);
    const resultado = await redactarMensaje(cliente, canal);
    await registrarUsoIA(clienteId, "redactó un mensaje");
    return resultado;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "No se pudo generar el mensaje." };
  }
}

export async function iaClasificarTemperatura(
  clienteId: string
): Promise<ResultadoTemperatura | { error: string }> {
  try {
    const cliente = await cargarClienteParaIA(clienteId);
    const resultado = await clasificarTemperatura(cliente);
    await registrarUsoIA(clienteId, "clasificó la temperatura");
    return resultado;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "No se pudo clasificar la temperatura." };
  }
}

export async function iaAplicarTemperatura(clienteId: string, temperatura: Temperatura) {
  const sesion = await auth();
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!cliente) throw new Error("Ese cliente ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "editar", { vendedorId: cliente.vendedorId })) {
    throw new Error("No tienes permiso para editar este cliente.");
  }
  await prisma.cliente.update({ where: { id: clienteId }, data: { temperatura } });
  await registrarInteraccion({
    clienteId,
    tipo: "NOTA",
    descripcion: `Temperatura actualizada a ${temperatura} (sugerencia del asistente de IA)`,
    autorId: sesion.user.id,
  });
  revalidatePath(`/clientes/${clienteId}`);
  revalidatePath("/clientes");
}

export async function iaSugerirProximaAccion(
  clienteId: string
): Promise<ResultadoProximaAccion | { error: string }> {
  try {
    const cliente = await cargarClienteParaIA(clienteId);
    const resultado = await sugerirProximaAccion(cliente);
    await registrarUsoIA(clienteId, "sugirió la próxima acción");
    return resultado;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "No se pudo sugerir la próxima acción." };
  }
}

// Si el vendedor aprueba la sugerencia, se guarda como próxima acción del
// cliente (función 12-c: "si la apruebo, la guarda como la próxima acción").
export async function iaAprobarProximaAccion(clienteId: string, accion: string, fechaISO: string) {
  const sesion = await auth();
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!cliente) throw new Error("Ese cliente ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "editar", { vendedorId: cliente.vendedorId })) {
    throw new Error("No tienes permiso para editar este cliente.");
  }
  await prisma.cliente.update({
    where: { id: clienteId },
    data: { proximaAccion: accion, proximaAccionFecha: new Date(`${fechaISO}T00:00:00`) },
  });
  await registrarInteraccion({
    clienteId,
    tipo: "NOTA",
    descripcion: `Próxima acción (sugerida por IA): ${accion} — ${fechaISO}`,
    autorId: sesion.user.id,
  });
  revalidatePath(`/clientes/${clienteId}`);
  revalidatePath("/clientes");
  revalidatePath("/seguimiento");
}

export async function iaResumirExpediente(clienteId: string): Promise<ResultadoResumen | { error: string }> {
  try {
    const cliente = await cargarClienteParaIA(clienteId);
    const resultado = await resumirExpediente(cliente);
    await registrarUsoIA(clienteId, "resumió el expediente");
    return resultado;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "No se pudo resumir el expediente." };
  }
}

export async function iaManejarObjecion(
  clienteId: string,
  objecionTexto: string
): Promise<ResultadoObjecion | { error: string }> {
  try {
    if (!objecionTexto.trim()) throw new Error("Escribe la objeción del cliente.");
    const cliente = await cargarClienteParaIA(clienteId);
    const resultado = await manejarObjecion(cliente, objecionTexto.trim());
    await registrarUsoIA(clienteId, "manejó una objeción");
    return resultado;
  } catch (error) {
    return { error: error instanceof Error ? error.message : "No se pudo generar una respuesta." };
  }
}
