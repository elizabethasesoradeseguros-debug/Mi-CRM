import {
  format,
  isToday,
  isYesterday,
  differenceInCalendarDays,
  isPast,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  addDays,
  addWeeks,
  addMonths,
  isSameDay,
  isSameMonth,
} from "date-fns";
import { es } from "date-fns/locale";

export {
  addDays,
  addWeeks,
  addMonths,
  isSameDay,
  isSameMonth,
  startOfWeek,
  startOfMonth,
};

// Fechas en formato humano y en español (función 5): "Hoy 3:40 pm", "Ayer",
// "Lun 9 jun", "hace 3 días".
export function formatoHumano(fecha: Date | string): string {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;

  if (isToday(d)) return `Hoy ${format(d, "h:mm a", { locale: es })}`;
  if (isYesterday(d)) return `Ayer ${format(d, "h:mm a", { locale: es })}`;

  const dias = differenceInCalendarDays(new Date(), d);
  if (dias >= 0 && dias <= 6) return `hace ${dias} días`;
  if (dias < 0 && dias >= -6) return `en ${Math.abs(dias)} días`;

  const mismoAnio = d.getFullYear() === new Date().getFullYear();
  return format(d, mismoAnio ? "EEE d MMM" : "d MMM yyyy", { locale: es });
}

export function formatoFechaCorta(fecha: Date | string): string {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  return format(d, "d MMM yyyy", { locale: es });
}

export function estaVencida(fecha: Date | string | null | undefined): boolean {
  if (!fecha) return false;
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  return isPast(d) && !isToday(d);
}

export function diasDesde(fecha: Date | string | null | undefined): number | null {
  if (!fecha) return null;
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  return differenceInCalendarDays(new Date(), d);
}

export function diasDeLaSemana(fecha: Date): Date[] {
  const inicio = startOfWeek(fecha, { weekStartsOn: 1 });
  const fin = endOfWeek(fecha, { weekStartsOn: 1 });
  return eachDayOfInterval({ start: inicio, end: fin });
}

// Cuadrícula de mes: incluye los días de relleno de la semana anterior/
// siguiente para que las semanas queden completas (lunes a domingo).
export function diasDelMes(fecha: Date): Date[] {
  const inicioMesActual = startOfMonth(fecha);
  const finMesActual = endOfMonth(fecha);
  const inicio = startOfWeek(inicioMesActual, { weekStartsOn: 1 });
  const fin = endOfWeek(finMesActual, { weekStartsOn: 1 });
  return eachDayOfInterval({ start: inicio, end: fin });
}

export function formatoDiaCorto(fecha: Date): string {
  return format(fecha, "EEE d", { locale: es });
}

export function formatoHora(fecha: Date | string): string {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  return format(d, "h:mm a", { locale: es });
}

export function aFechaISO(fecha: Date): string {
  return format(fecha, "yyyy-MM-dd");
}

// Los campos que son "solo un día" (cumpleaños, renovación, próxima acción,
// fecha de pago/vencimiento) se guardan como medianoche UTC — construidos a
// partir de un <input type="date"> tipo "2026-07-01" → 2026-07-01T00:00:00Z.
// Si se formatean con la hora LOCAL del servidor (lo que hacen las demás
// funciones de este archivo), en huso horarios detrás de UTC (como México)
// se pueden ver un día antes. "soloDia" los pasa a medianoche LOCAL para que
// siempre se muestre el mismo día calendario que la persona escribió, sin
// importar en qué huso horario corra el servidor (local o Vercel/UTC).
// Úsala envolviendo el valor antes de pasarlo a formatoFechaCorta,
// formatoHumano, estaVencida o diasDesde.
export function soloDia(fecha: Date | string): Date {
  const d = typeof fecha === "string" ? new Date(fecha) : fecha;
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
}

// El inverso de "soloDia": dado un día calendario tal como lo vive la
// persona (por defecto, hoy), regresa la medianoche UTC equivalente — el
// mismo valor exacto que se guardó al elegir esa fecha en un
// <input type="date">. Úsala para comparar/filtrar campos "solo día"
// (proximaAccionFecha, fechaVencimiento, etc.) directamente en consultas de
// Prisma, sin que el huso horario del servidor corra el día.
export function medianocheUtcDe(fecha: Date = new Date()): Date {
  return new Date(Date.UTC(fecha.getFullYear(), fecha.getMonth(), fecha.getDate()));
}
