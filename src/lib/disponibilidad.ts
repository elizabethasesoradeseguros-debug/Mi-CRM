import { prisma } from "@/lib/prisma";

// Calcula los huecos libres de un vendedor en un día, respetando el horario
// de atención y la duración de cita del negocio, sin chocar con citas ya
// tomadas (función 2 y función 14 — se reutiliza en la agenda interna y en
// las páginas públicas de agendamiento).
export interface HorarioNegocio {
  horarioInicio: string; // "09:00"
  horarioFin: string; // "18:00"
  duracionCitaMinutos: number;
}

function horaAMinutos(hora: string): number {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}

// Todos los horarios de cita del día (ocupados o no) — usado para dibujar la
// cuadrícula de la agenda semanal.
export function generarSlotsDia(fecha: Date, horario: HorarioNegocio): Date[] {
  const minutosInicio = horaAMinutos(horario.horarioInicio);
  const minutosFin = horaAMinutos(horario.horarioFin);
  const slots: Date[] = [];
  for (let minuto = minutosInicio; minuto + horario.duracionCitaMinutos <= minutosFin; minuto += horario.duracionCitaMinutos) {
    const inicio = new Date(fecha);
    inicio.setHours(0, minuto, 0, 0);
    slots.push(inicio);
  }
  return slots;
}

export async function obtenerHorariosLibres(
  vendedorId: string,
  fecha: Date,
  horario: HorarioNegocio
): Promise<Date[]> {
  const inicioDia = new Date(fecha);
  inicioDia.setHours(0, 0, 0, 0);
  const finDia = new Date(fecha);
  finDia.setHours(23, 59, 59, 999);

  const citasDelDia = await prisma.cita.findMany({
    where: {
      vendedorId,
      eliminadoEn: null,
      estado: { not: "CANCELADA" },
      inicio: { gte: inicioDia, lte: finDia },
    },
    select: { inicio: true, fin: true },
  });

  const minutosInicio = horaAMinutos(horario.horarioInicio);
  const minutosFin = horaAMinutos(horario.horarioFin);
  const duracion = horario.duracionCitaMinutos;

  const huecos: Date[] = [];
  for (let minuto = minutosInicio; minuto + duracion <= minutosFin; minuto += duracion) {
    const inicioHueco = new Date(fecha);
    inicioHueco.setHours(0, minuto, 0, 0);
    const finHueco = new Date(inicioHueco.getTime() + duracion * 60 * 1000);

    const chocaConCita = citasDelDia.some(
      (cita) => inicioHueco < cita.fin && finHueco > cita.inicio
    );
    const yaPaso = inicioHueco.getTime() < Date.now();

    if (!chocaConCita && !yaPaso) huecos.push(inicioHueco);
  }

  return huecos;
}

// Valida que un horario propuesto esté dentro del horario de atención y no
// choque con otra cita del mismo vendedor. Se usa al crear/editar citas.
export async function horarioDisponible(
  vendedorId: string,
  inicio: Date,
  fin: Date,
  horario: HorarioNegocio,
  citaAIgnorar?: string
): Promise<{ disponible: boolean; motivo?: string }> {
  const minutosInicio = horaAMinutos(horario.horarioInicio);
  const minutosFin = horaAMinutos(horario.horarioFin);
  const minutosCitaInicio = inicio.getHours() * 60 + inicio.getMinutes();
  const minutosCitaFin = fin.getHours() * 60 + fin.getMinutes();

  if (minutosCitaInicio < minutosInicio || minutosCitaFin > minutosFin) {
    return { disponible: false, motivo: `Solo hay horario de ${horario.horarioInicio} a ${horario.horarioFin}.` };
  }

  const traslape = await prisma.cita.findFirst({
    where: {
      vendedorId,
      eliminadoEn: null,
      estado: { not: "CANCELADA" },
      id: citaAIgnorar ? { not: citaAIgnorar } : undefined,
      inicio: { lt: fin },
      fin: { gt: inicio },
    },
  });
  if (traslape) {
    return { disponible: false, motivo: "Ya tienes una cita en ese horario." };
  }

  return { disponible: true };
}
