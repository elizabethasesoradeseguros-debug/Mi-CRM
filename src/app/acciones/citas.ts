"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede } from "@/lib/permisos";
import { registrarAuditoria } from "@/lib/auditoria";
import { registrarInteraccion } from "@/lib/interacciones";
import { esquemaCita } from "@/lib/validaciones/cita";
import { horarioDisponible } from "@/lib/disponibilidad";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { googleConfigurado, tieneGoogleConectado, crearEventoConMeet, eliminarEventoGoogle } from "@/lib/google/calendar";
import { valoresDeFormData } from "@/lib/formularios";

export interface EstadoCita {
  error?: string;
  camposError?: Record<string, string>;
  avisoGoogle?: string;
  valoresEnviados?: Record<string, string>;
}

export async function crearCita(
  _estadoAnterior: EstadoCita,
  formData: FormData
): Promise<EstadoCita> {
  const valoresEnviados = valoresDeFormData(formData);
  const sesion = await auth();
  if (!sesion?.user || !puede(sesion.user, "crear")) {
    return { error: "No tienes permiso para agendar citas.", valoresEnviados };
  }

  const analizado = esquemaCita.safeParse(Object.fromEntries(formData));
  if (!analizado.success) {
    const camposError: Record<string, string> = {};
    for (const problema of analizado.error.issues) camposError[String(problema.path[0])] = problema.message;
    return { error: "Revisa los campos marcados en rojo.", camposError, valoresEnviados };
  }
  const datos = analizado.data;

  const cliente = await prisma.cliente.findUnique({ where: { id: datos.clienteId } });
  if (!cliente || cliente.eliminadoEn) return { error: "Ese cliente ya no existe.", valoresEnviados };
  if (!puede(sesion.user, "ver", { vendedorId: cliente.vendedorId })) {
    return { error: "No tienes permiso para agendar con ese cliente.", valoresEnviados };
  }

  const config = await obtenerConfiguracion();
  const inicio = new Date(`${datos.fecha}T${datos.hora}:00`);
  const fin = new Date(inicio.getTime() + config.duracionCitaMinutos * 60 * 1000);

  const disponibilidad = await horarioDisponible(
    sesion.user.rol === "ADMIN" ? cliente.vendedorId : sesion.user.id,
    inicio,
    fin,
    config
  );
  if (!disponibilidad.disponible) {
    return {
      error: disponibilidad.motivo,
      camposError: { hora: disponibilidad.motivo ?? "" },
      valoresEnviados,
    };
  }

  const vendedorId = sesion.user.rol === "ADMIN" ? cliente.vendedorId : sesion.user.id;

  const cita = await prisma.cita.create({
    data: {
      clienteId: cliente.id,
      vendedorId,
      titulo: datos.titulo,
      inicio,
      fin,
      notas: datos.notas || null,
      origen: "Manual",
    },
  });

  await registrarInteraccion({
    clienteId: cliente.id,
    tipo: "CITA",
    descripcion: `Cita agendada: "${datos.titulo}" el ${inicio.toLocaleString("es-MX")}`,
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "creo",
    entidadTipo: "Cita",
    entidadId: cita.id,
    detalle: `Agendó cita con ${cliente.nombreCompleto}`,
  });

  // Degradación elegante (función 2): la cita YA se guardó arriba. Intentar
  // Google es un "extra" — si falla, no rompe nada, solo avisamos.
  let avisoGoogle: string | undefined;
  if (!googleConfigurado()) {
    avisoGoogle = "Cita guardada. Conecta Google Calendar para crear el evento y el Meet automático.";
  } else if (!(await tieneGoogleConectado(vendedorId))) {
    avisoGoogle = "Cita guardada. Conecta tu Google Calendar en tu perfil para el evento y el Meet automático.";
  } else {
    try {
      const evento = await crearEventoConMeet(vendedorId, {
        titulo: datos.titulo,
        descripcion: datos.notas || undefined,
        inicio,
        fin,
        correoInvitado: cliente.correo,
      });
      await prisma.cita.update({
        where: { id: cita.id },
        data: { googleEventId: evento.eventId, googleMeetUrl: evento.meetUrl },
      });
    } catch (error) {
      console.error("No se pudo crear el evento de Google Calendar:", error);
      avisoGoogle = "Cita guardada, pero no se pudo crear el evento en Google Calendar. Intenta reconectar tu cuenta.";
    }
  }

  revalidatePath("/agenda");
  revalidatePath(`/clientes/${cliente.id}`);

  if (avisoGoogle) {
    // No podemos "return" un aviso y redirigir a la vez con Server Actions
    // clásicos; mandamos el aviso por query string a la agenda.
    redirect(`/agenda?aviso=${encodeURIComponent(avisoGoogle)}`);
  }
  redirect("/agenda?aviso=" + encodeURIComponent("Cita guardada y sincronizada con Google Calendar ✓"));
}

export async function cancelarCita(citaId: string) {
  const sesion = await auth();
  const cita = await prisma.cita.findUnique({ where: { id: citaId }, include: { cliente: true } });
  if (!cita) throw new Error("Esa cita ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "editar", { vendedorId: cita.vendedorId })) {
    throw new Error("No tienes permiso para cancelar esta cita.");
  }

  await prisma.cita.update({ where: { id: citaId }, data: { estado: "CANCELADA" } });

  if (cita.googleEventId) {
    await eliminarEventoGoogle(cita.vendedorId, cita.googleEventId);
  }
  if (cita.clienteId) {
    await registrarInteraccion({
      clienteId: cita.clienteId,
      tipo: "CITA",
      descripcion: `Cita cancelada: "${cita.titulo}"`,
      autorId: sesion.user.id,
    });
  }
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Cita",
    entidadId: citaId,
    detalle: "Canceló la cita",
  });

  revalidatePath("/agenda");
  if (cita.clienteId) revalidatePath(`/clientes/${cita.clienteId}`);
}

export async function marcarCitaCompletada(citaId: string) {
  const sesion = await auth();
  const cita = await prisma.cita.findUnique({ where: { id: citaId } });
  if (!cita) throw new Error("Esa cita ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "editar", { vendedorId: cita.vendedorId })) {
    throw new Error("No tienes permiso para editar esta cita.");
  }

  await prisma.cita.update({ where: { id: citaId }, data: { estado: "COMPLETADA" } });
  revalidatePath("/agenda");
}
