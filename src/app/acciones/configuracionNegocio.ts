"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { registrarAuditoria } from "@/lib/auditoria";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { esquemaConfiguracionNegocio } from "@/lib/validaciones/negocio";
import { valoresDeFormData } from "@/lib/formularios";

export interface EstadoConfiguracionNegocio {
  error?: string;
  camposError?: Record<string, string>;
  valoresEnviados?: Record<string, string>;
  ok?: boolean;
}

async function requerirAdmin() {
  const sesion = await auth();
  if (!sesion?.user || sesion.user.rol !== "ADMIN") {
    throw new Error("Solo el administrador puede hacer esto.");
  }
  return sesion;
}

function revalidarTodo() {
  revalidatePath("/admin/negocio");
  revalidatePath("/", "layout");
}

export async function actualizarConfiguracionNegocio(
  _estadoAnterior: EstadoConfiguracionNegocio,
  formData: FormData
): Promise<EstadoConfiguracionNegocio> {
  const valoresEnviados = valoresDeFormData(formData);
  const sesion = await auth();
  if (!sesion?.user || sesion.user.rol !== "ADMIN") {
    return { error: "Solo el administrador puede cambiar la configuración.", valoresEnviados };
  }

  const analizado = esquemaConfiguracionNegocio.safeParse(Object.fromEntries(formData));
  if (!analizado.success) {
    const camposError: Record<string, string> = {};
    for (const problema of analizado.error.issues) {
      camposError[String(problema.path[0])] = problema.message;
    }
    return { error: "Revisa los campos marcados en rojo.", camposError, valoresEnviados };
  }
  const datos = analizado.data;
  const configuracion = await obtenerConfiguracion();

  await prisma.configuracionNegocio.update({
    where: { id: configuracion.id },
    data: {
      nombreNegocio: datos.nombreNegocio,
      giroIndustria: datos.giroIndustria,
      colorMarca: datos.colorMarca,
      moneda: datos.moneda,
      husoHorario: datos.husoHorario,
      horarioInicio: datos.horarioInicio,
      horarioFin: datos.horarioFin,
      duracionCitaMinutos: datos.duracionCitaMinutos,
      metaMensualMonto: datos.metaMensualMonto,
      metaMensualClientes: datos.metaMensualClientes,
      umbralEstancamientoDias: datos.umbralEstancamientoDias,
      mensajeWhatsappTipo: datos.mensajeWhatsappTipo || "",
      comisionGlobalPorcentaje:
        datos.comisionGlobalPorcentaje === "" ? null : datos.comisionGlobalPorcentaje,
      whatsappNegocio: datos.whatsappNegocio || null,
    },
  });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "ConfiguracionNegocio",
    entidadId: configuracion.id,
    detalle: "Actualizó la configuración del negocio",
  });

  revalidarTodo();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Etapas del embudo (configurables: agregar/renombrar/reordenar/archivar)
// ---------------------------------------------------------------------------

export async function crearEtapa(nombre: string, color: string) {
  const sesion = await requerirAdmin();
  if (!nombre.trim()) throw new Error("Ponle un nombre a la etapa.");

  const ultima = await prisma.etapaEmbudo.findFirst({ orderBy: { orden: "desc" } });
  const etapa = await prisma.etapaEmbudo.create({
    data: { nombre: nombre.trim(), color, orden: (ultima?.orden ?? 0) + 1 },
  });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "creo",
    entidadTipo: "EtapaEmbudo",
    entidadId: etapa.id,
    detalle: `Creó la etapa "${etapa.nombre}"`,
  });

  revalidatePath("/admin/negocio");
  revalidatePath("/embudo");
  revalidatePath("/clientes");
}

export async function renombrarEtapa(etapaId: string, nombre: string, color: string) {
  const sesion = await requerirAdmin();
  if (!nombre.trim()) throw new Error("Ponle un nombre a la etapa.");

  await prisma.etapaEmbudo.update({ where: { id: etapaId }, data: { nombre: nombre.trim(), color } });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "EtapaEmbudo",
    entidadId: etapaId,
    detalle: `Editó la etapa "${nombre.trim()}"`,
  });

  revalidatePath("/admin/negocio");
  revalidatePath("/embudo");
  revalidatePath("/clientes");
}

export async function alternarArchivadaEtapa(etapaId: string) {
  const sesion = await requerirAdmin();
  const etapa = await prisma.etapaEmbudo.findUnique({ where: { id: etapaId } });
  if (!etapa) throw new Error("Esa etapa ya no existe.");

  await prisma.etapaEmbudo.update({
    where: { id: etapaId },
    data: { archivada: !etapa.archivada },
  });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "EtapaEmbudo",
    entidadId: etapaId,
    detalle: `${etapa.archivada ? "Reactivó" : "Archivó"} la etapa "${etapa.nombre}"`,
  });

  revalidatePath("/admin/negocio");
  revalidatePath("/embudo");
  revalidatePath("/clientes");
}

export async function moverEtapa(etapaId: string, direccion: "arriba" | "abajo") {
  await requerirAdmin();
  const etapas = await prisma.etapaEmbudo.findMany({ orderBy: { orden: "asc" } });
  const indice = etapas.findIndex((e) => e.id === etapaId);
  if (indice === -1) return;
  const indiceVecino = direccion === "arriba" ? indice - 1 : indice + 1;
  if (indiceVecino < 0 || indiceVecino >= etapas.length) return;

  const actual = etapas[indice];
  const vecino = etapas[indiceVecino];
  await prisma.$transaction([
    prisma.etapaEmbudo.update({ where: { id: actual.id }, data: { orden: vecino.orden } }),
    prisma.etapaEmbudo.update({ where: { id: vecino.id }, data: { orden: actual.orden } }),
  ]);

  revalidatePath("/admin/negocio");
  revalidatePath("/embudo");
  revalidatePath("/clientes");
}

// ---------------------------------------------------------------------------
// Motivos de pérdida y métodos de pago (listas cortas editables)
// ---------------------------------------------------------------------------

export async function crearMotivoPerdida(texto: string) {
  const sesion = await requerirAdmin();
  if (!texto.trim()) throw new Error("Escribe el motivo.");
  const ultimo = await prisma.motivoPerdida.findFirst({ orderBy: { orden: "desc" } });
  const motivo = await prisma.motivoPerdida.create({
    data: { texto: texto.trim(), orden: (ultimo?.orden ?? 0) + 1 },
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "creo",
    entidadTipo: "MotivoPerdida",
    entidadId: motivo.id,
    detalle: `Agregó el motivo de pérdida "${motivo.texto}"`,
  });
  revalidatePath("/admin/negocio");
}

export async function alternarArchivadoMotivoPerdida(motivoId: string) {
  const sesion = await requerirAdmin();
  const motivo = await prisma.motivoPerdida.findUnique({ where: { id: motivoId } });
  if (!motivo) throw new Error("Ese motivo ya no existe.");
  await prisma.motivoPerdida.update({
    where: { id: motivoId },
    data: { archivado: !motivo.archivado },
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "MotivoPerdida",
    entidadId: motivoId,
    detalle: `${motivo.archivado ? "Reactivó" : "Archivó"} el motivo "${motivo.texto}"`,
  });
  revalidatePath("/admin/negocio");
}

export async function crearMetodoPago(nombre: string) {
  const sesion = await requerirAdmin();
  if (!nombre.trim()) throw new Error("Escribe el método de pago.");
  const ultimo = await prisma.metodoPago.findFirst({ orderBy: { orden: "desc" } });
  const metodo = await prisma.metodoPago.create({
    data: { nombre: nombre.trim(), orden: (ultimo?.orden ?? 0) + 1 },
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "creo",
    entidadTipo: "MetodoPago",
    entidadId: metodo.id,
    detalle: `Agregó el método de pago "${metodo.nombre}"`,
  });
  revalidatePath("/admin/negocio");
}

export async function alternarArchivadoMetodoPago(metodoId: string) {
  const sesion = await requerirAdmin();
  const metodo = await prisma.metodoPago.findUnique({ where: { id: metodoId } });
  if (!metodo) throw new Error("Ese método ya no existe.");
  await prisma.metodoPago.update({
    where: { id: metodoId },
    data: { archivado: !metodo.archivado },
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "MetodoPago",
    entidadId: metodoId,
    detalle: `${metodo.archivado ? "Reactivó" : "Archivó"} el método "${metodo.nombre}"`,
  });
  revalidatePath("/admin/negocio");
}
