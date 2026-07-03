"use server";

// Acciones PÚBLICAS (sin sesión): landing y páginas de agenda por vendedor.
// Cualquier interesado que llega por aquí entra al embudo como "Nuevo" con
// su origen marcado y su próxima acción ya puesta (funciones 1, 9 y 14).
// Anti-pérdida de leads: aquí solo se valida y se guarda; el reintento ante
// fallas de RED se maneja del lado del navegador (ver
// src/components/publico/FormularioAgendar.tsx), porque si no hay conexión
// esta función del servidor ni siquiera llega a ejecutarse.

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { esquemaLeadPublico } from "@/lib/validaciones/lead";
import { numeroWhatsapp, numeroBonito } from "@/lib/telefono";
import { horarioDisponible, obtenerHorariosLibres } from "@/lib/disponibilidad";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { registrarInteraccion } from "@/lib/interacciones";
import { registrarAuditoria } from "@/lib/auditoria";
import { googleConfigurado, tieneGoogleConectado, crearEventoConMeet } from "@/lib/google/calendar";

export interface EstadoLeadPublico {
  error?: string;
  camposError?: Record<string, string>;
  ok?: boolean;
  nombreVendedor?: string;
  fechaCitaTexto?: string;
}

export async function crearLeadPublico(
  _estadoAnterior: EstadoLeadPublico,
  formData: FormData
): Promise<EstadoLeadPublico> {
  const analizado = esquemaLeadPublico.safeParse(Object.fromEntries(formData));
  if (!analizado.success) {
    const camposError: Record<string, string> = {};
    for (const problema of analizado.error.issues) camposError[String(problema.path[0])] = problema.message;
    return { error: "Revisa tus datos, algo no quedó bien.", camposError };
  }
  const datos = analizado.data;

  const vendedor = await prisma.usuario.findUnique({ where: { id: datos.vendedorId } });
  if (!vendedor || !vendedor.activo || vendedor.eliminadoEn) {
    return { error: "No encontramos a quién agendarte. Intenta de nuevo más tarde." };
  }

  const config = await obtenerConfiguracion();
  const telefono = numeroWhatsapp(datos.ladaTelefono, datos.telefonoNacional);
  const telefonoDisplay = numeroBonito(datos.ladaTelefono, datos.telefonoNacional);

  const primeraEtapa = await prisma.etapaEmbudo.findFirst({
    where: { archivada: false },
    orderBy: { orden: "asc" },
  });

  const manana = new Date();
  manana.setDate(manana.getDate() + 1);

  let inicio: Date | null = null;
  let fin: Date | null = null;
  if (datos.fecha && datos.hora) {
    inicio = new Date(`${datos.fecha}T${datos.hora}:00`);
    fin = new Date(inicio.getTime() + config.duracionCitaMinutos * 60 * 1000);
    const disponibilidad = await horarioDisponible(vendedor.id, inicio, fin, config);
    if (!disponibilidad.disponible) {
      return {
        error: "Ese horario ya se ocupó justo ahora. Elige otro, por favor.",
        camposError: { hora: disponibilidad.motivo ?? "" },
      };
    }
  }

  const cliente = await prisma.cliente.create({
    data: {
      nombreCompleto: datos.nombreCompleto,
      telefono,
      telefonoDisplay,
      correo: datos.correo || null,
      origenCanal: datos.origen,
      utmCanal: datos.utmCanal || null,
      etapaId: primeraEtapa?.id,
      vendedorId: vendedor.id,
      proximaAccion: "Contactar en menos de 24 h",
      proximaAccionFecha: manana,
    },
  });

  await registrarInteraccion({
    clienteId: cliente.id,
    tipo: "NOTA",
    descripcion: `Llegó por ${datos.origen}${datos.utmCanal ? ` (canal: ${datos.utmCanal})` : ""}.`,
    autorId: vendedor.id,
  });

  let fechaCitaTexto: string | undefined;
  if (inicio && fin) {
    const cita = await prisma.cita.create({
      data: {
        clienteId: cliente.id,
        vendedorId: vendedor.id,
        titulo: `Llamada con ${datos.nombreCompleto}`,
        inicio,
        fin,
        origen: datos.origen,
      },
    });

    await registrarInteraccion({
      clienteId: cliente.id,
      tipo: "CITA",
      descripcion: `Agendó una cita para el ${inicio.toLocaleString("es-MX")}`,
      autorId: vendedor.id,
    });

    if (googleConfigurado() && (await tieneGoogleConectado(vendedor.id))) {
      try {
        const evento = await crearEventoConMeet(vendedor.id, {
          titulo: `Llamada con ${datos.nombreCompleto}`,
          inicio,
          fin,
          correoInvitado: datos.correo || null,
        });
        await prisma.cita.update({
          where: { id: cita.id },
          data: { googleEventId: evento.eventId, googleMeetUrl: evento.meetUrl },
        });
      } catch (error) {
        console.error("No se pudo crear el evento de Google para un lead público:", error);
      }
    }

    fechaCitaTexto = inicio.toLocaleString("es-MX", {
      weekday: "long",
      day: "numeric",
      month: "long",
      hour: "numeric",
      minute: "2-digit",
    });
  }

  await registrarAuditoria({
    usuarioId: null,
    accion: "creo",
    entidadTipo: "Cliente",
    entidadId: cliente.id,
    detalle: `Nuevo interesado por ${datos.origen}: ${datos.nombreCompleto}`,
  });

  revalidatePath("/clientes");
  revalidatePath("/embudo");
  revalidatePath("/tablero");
  revalidatePath("/", "layout");

  return { ok: true, nombreVendedor: vendedor.nombre, fechaCitaTexto };
}

// Horarios libres de un vendedor para una fecha, usados por el calendario
// público (funciones 1 y 14). Solo regresa horas — nada de datos privados.
export async function obtenerHorariosLibresPublico(vendedorId: string, fechaISO: string) {
  const vendedor = await prisma.usuario.findUnique({ where: { id: vendedorId } });
  if (!vendedor || !vendedor.activo || vendedor.eliminadoEn) return [];

  const config = await obtenerConfiguracion();
  const fecha = new Date(`${fechaISO}T00:00:00`);
  const libres = await obtenerHorariosLibres(vendedorId, fecha, config);
  return libres.map((d) => `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`);
}
