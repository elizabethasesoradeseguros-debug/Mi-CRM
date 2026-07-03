import { prisma } from "@/lib/prisma";
import { filtroPorRol, type UsuarioSesion } from "@/lib/permisos";
import { UMBRAL_LEAD_FRIO_HORAS } from "@/lib/constantes";
import { medianocheUtcDe } from "@/lib/fechas";

// Consultas del "corazón comercial" del CRM (función 7): a quién contactar
// hoy, qué se venció, y quién se está enfriando. Centralizadas aquí para
// que "Mi día" y el resto de las pantallas usen siempre el mismo criterio.

function inicioYFinDeHoy() {
  const inicio = new Date();
  inicio.setHours(0, 0, 0, 0);
  const fin = new Date();
  fin.setHours(23, 59, 59, 999);
  return { inicio, fin };
}

// "proximaAccionFecha" es un campo "solo día" guardado en medianoche UTC
// (ver src/lib/fechas.ts); compararlo contra la medianoche LOCAL del
// servidor correría el día en husos detrás de UTC (México). Se compara
// contra la medianoche UTC del día calendario de hoy.
export async function obtenerHoyTeToca(usuario: UsuarioSesion) {
  const hoyUTC = medianocheUtcDe();
  return prisma.cliente.findMany({
    where: {
      eliminadoEn: null,
      estadoCartera: "ACTIVO",
      proximaAccionFecha: hoyUTC,
      ...filtroPorRol(usuario),
    },
    orderBy: [{ valorEstimado: "desc" }],
    include: { vendedor: { select: { nombre: true } } },
  });
}

export async function obtenerAccionesVencidas(usuario: UsuarioSesion) {
  const hoyUTC = medianocheUtcDe();
  return prisma.cliente.findMany({
    where: {
      eliminadoEn: null,
      estadoCartera: "ACTIVO",
      proximaAccionFecha: { lt: hoyUTC },
      ...filtroPorRol(usuario),
    },
    orderBy: [{ proximaAccionFecha: "asc" }],
    include: { vendedor: { select: { nombre: true } } },
  });
}

export async function obtenerSinSeguimiento(usuario: UsuarioSesion) {
  return prisma.cliente.findMany({
    where: {
      eliminadoEn: null,
      estadoCartera: "ACTIVO",
      proximaAccionFecha: null,
      ...filtroPorRol(usuario),
    },
    orderBy: [{ creadoEn: "desc" }],
    include: { vendedor: { select: { nombre: true } } },
  });
}

// "Nuevo" que lleva más de 24h sin primer contacto (función 7).
export async function obtenerLeadsFrios(usuario: UsuarioSesion) {
  const hace24h = new Date(Date.now() - UMBRAL_LEAD_FRIO_HORAS * 60 * 60 * 1000);
  const primeraEtapa = await prisma.etapaEmbudo.findFirst({
    where: { archivada: false },
    orderBy: { orden: "asc" },
  });
  if (!primeraEtapa) return [];

  return prisma.cliente.findMany({
    where: {
      eliminadoEn: null,
      estadoCartera: "ACTIVO",
      etapaId: primeraEtapa.id,
      fechaUltimoContacto: null,
      creadoEn: { lt: hace24h },
      ...filtroPorRol(usuario),
    },
    orderBy: [{ creadoEn: "asc" }],
    include: { vendedor: { select: { nombre: true } } },
  });
}

export async function obtenerCitasDeHoy(usuario: UsuarioSesion) {
  const { inicio, fin } = inicioYFinDeHoy();
  return prisma.cita.findMany({
    where: {
      eliminadoEn: null,
      estado: { in: ["PROGRAMADA", "CONFIRMADA"] },
      inicio: { gte: inicio, lte: fin },
      ...filtroPorRol(usuario),
    },
    orderBy: { inicio: "asc" },
    include: { cliente: { select: { id: true, nombreCompleto: true } } },
  });
}

export async function obtenerRecordatoriosDeHoy(usuarioId: string) {
  const { fin } = inicioYFinDeHoy();
  return prisma.recordatorio.findMany({
    where: {
      usuarioId,
      completado: false,
      fechaHora: { lte: fin },
    },
    orderBy: { fechaHora: "asc" },
    include: { cliente: { select: { id: true, nombreCompleto: true } } },
  });
}

// "Tienes N nuevos interesados sin contactar" (función 1): aviso instantáneo
// de leads que llegaron (landing / agenda pública) y todavía nadie contactó.
export async function contarNuevosSinContactar(usuario: UsuarioSesion): Promise<number> {
  return prisma.cliente.count({
    where: {
      eliminadoEn: null,
      estadoCartera: "ACTIVO",
      fechaUltimoContacto: null,
      ...filtroPorRol(usuario),
    },
  });
}

export async function contarRecordatoriosPendientes(usuarioId: string): Promise<number> {
  const { fin } = inicioYFinDeHoy();
  return prisma.recordatorio.count({
    where: { usuarioId, completado: false, fechaHora: { lte: fin } },
  });
}
