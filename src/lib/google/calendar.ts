import { prisma } from "@/lib/prisma";

// Integración con Google Calendar / Meet (función 2). Es 100% OPCIONAL: si
// no hay credenciales configuradas, o si Google falla, el resto del CRM
// sigue funcionando normal (la cita ya se guardó en la base antes de
// intentar esto — ver src/app/acciones/citas.ts). Usamos fetch directo a la
// API REST de Google en vez de instalar el paquete googleapis completo
// (más simple, menos dependencias).

const URL_AUTORIZACION = "https://accounts.google.com/o/oauth2/v2/auth";
const URL_TOKEN = "https://oauth2.googleapis.com/token";
const URL_EVENTOS = "https://www.googleapis.com/calendar/v3/calendars/primary/events";
const SCOPE = "https://www.googleapis.com/auth/calendar.events";

export function googleConfigurado(): boolean {
  return Boolean(
    process.env.GOOGLE_CLIENT_ID &&
      process.env.GOOGLE_CLIENT_SECRET &&
      process.env.GOOGLE_REDIRECT_URI
  );
}

// Arma la liga para que el vendedor autorice el acceso a su Google Calendar.
// "state" lleva el id del usuario para saber a quién pertenece al volver.
export function urlAutorizacionGoogle(usuarioId: string): string {
  const parametros = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
    response_type: "code",
    scope: SCOPE,
    access_type: "offline",
    prompt: "consent",
    state: usuarioId,
  });
  return `${URL_AUTORIZACION}?${parametros.toString()}`;
}

export async function conectarGoogleConCodigo(usuarioId: string, code: string) {
  const respuesta = await fetch(URL_TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI!,
      grant_type: "authorization_code",
    }),
  });
  if (!respuesta.ok) {
    throw new Error(`Google rechazó la conexión: ${await respuesta.text()}`);
  }
  const datos = (await respuesta.json()) as {
    access_token: string;
    refresh_token?: string;
    expires_in: number;
  };
  if (!datos.refresh_token) {
    throw new Error(
      "Google no envió un refresh_token. Quita el acceso previo en https://myaccount.google.com/permissions e inténtalo de nuevo."
    );
  }

  await prisma.googleConexion.upsert({
    where: { usuarioId },
    create: {
      usuarioId,
      accessToken: datos.access_token,
      refreshToken: datos.refresh_token,
      expiraEn: new Date(Date.now() + datos.expires_in * 1000),
    },
    update: {
      accessToken: datos.access_token,
      refreshToken: datos.refresh_token,
      expiraEn: new Date(Date.now() + datos.expires_in * 1000),
    },
  });
}

async function tokenValido(usuarioId: string): Promise<string | null> {
  const conexion = await prisma.googleConexion.findUnique({ where: { usuarioId } });
  if (!conexion) return null;

  if (conexion.expiraEn.getTime() > Date.now() + 60_000) {
    return conexion.accessToken;
  }

  const respuesta = await fetch(URL_TOKEN, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      refresh_token: conexion.refreshToken,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      grant_type: "refresh_token",
    }),
  });
  if (!respuesta.ok) return null;

  const datos = (await respuesta.json()) as { access_token: string; expires_in: number };
  await prisma.googleConexion.update({
    where: { usuarioId },
    data: {
      accessToken: datos.access_token,
      expiraEn: new Date(Date.now() + datos.expires_in * 1000),
    },
  });
  return datos.access_token;
}

export async function tieneGoogleConectado(usuarioId: string): Promise<boolean> {
  const conexion = await prisma.googleConexion.findUnique({ where: { usuarioId } });
  return Boolean(conexion);
}

// Crea el evento en Google Calendar con Google Meet automático, e invita al
// vendedor y al cliente por correo. Lanza error si algo falla — quien la
// llama debe atraparlo y degradar con elegancia (la cita ya está guardada).
export async function crearEventoConMeet(
  usuarioId: string,
  datos: {
    titulo: string;
    descripcion?: string;
    inicio: Date;
    fin: Date;
    correoInvitado?: string | null;
  }
): Promise<{ eventId: string; meetUrl: string | null }> {
  const accessToken = await tokenValido(usuarioId);
  if (!accessToken) throw new Error("No hay conexión de Google válida para este usuario.");

  const cuerpo = {
    summary: datos.titulo,
    description: datos.descripcion,
    start: { dateTime: datos.inicio.toISOString() },
    end: { dateTime: datos.fin.toISOString() },
    attendees: datos.correoInvitado ? [{ email: datos.correoInvitado }] : undefined,
    conferenceData: {
      createRequest: {
        requestId: `crm-${Date.now()}`,
        conferenceSolutionKey: { type: "hangoutsMeet" },
      },
    },
  };

  const respuesta = await fetch(`${URL_EVENTOS}?conferenceDataVersion=1&sendUpdates=all`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(cuerpo),
  });
  if (!respuesta.ok) {
    throw new Error(`Google Calendar rechazó el evento: ${await respuesta.text()}`);
  }
  const evento = (await respuesta.json()) as {
    id: string;
    hangoutLink?: string;
  };

  return { eventId: evento.id, meetUrl: evento.hangoutLink ?? null };
}

export async function eliminarEventoGoogle(usuarioId: string, eventId: string) {
  const accessToken = await tokenValido(usuarioId);
  if (!accessToken) return;
  await fetch(`${URL_EVENTOS}/${eventId}?sendUpdates=all`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  }).catch(() => {
    // Si falla el borrado en Google, no rompemos el flujo del CRM.
  });
}
