"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { registrarAuditoria } from "@/lib/auditoria";
import { registrarInteraccion } from "@/lib/interacciones";
import { esquemaUsuario } from "@/lib/validaciones/usuario";
import { valoresDeFormData } from "@/lib/formularios";
import { generarSlug } from "@/lib/slug";
import { generarContrasenaTemporal } from "@/lib/contrasenas";

const COSTO_HASH = 12;

export interface EstadoUsuario {
  error?: string;
  camposError?: Record<string, string>;
  valoresEnviados?: Record<string, string>;
  ok?: boolean;
  contrasenaGenerada?: string;
  nombreUsuario?: string;
}

async function requerirAdmin() {
  const sesion = await auth();
  if (!sesion?.user || sesion.user.rol !== "ADMIN") {
    throw new Error("Solo el administrador puede hacer esto.");
  }
  return sesion;
}

async function slugUnico(nombre: string): Promise<string> {
  let slug = generarSlug(nombre);
  let intento = 1;
  while (await prisma.usuario.findUnique({ where: { ligaAgendaSlug: slug } })) {
    intento += 1;
    slug = `${generarSlug(nombre)}-${intento}`;
  }
  return slug;
}

// Alta de usuarios/vendedores (función 10 y 4.bis-K): el admin elige nombre,
// correo y rol; el sistema genera una contraseña temporal que se muestra UNA
// sola vez y obliga a cambiarla al entrar.
export async function crearUsuario(
  _estadoAnterior: EstadoUsuario,
  formData: FormData
): Promise<EstadoUsuario> {
  const valoresEnviados = valoresDeFormData(formData);
  const sesion = await auth();
  if (!sesion?.user || sesion.user.rol !== "ADMIN") {
    return { error: "Solo el administrador puede dar de alta usuarios.", valoresEnviados };
  }

  const analizado = esquemaUsuario.safeParse(Object.fromEntries(formData));
  if (!analizado.success) {
    const camposError: Record<string, string> = {};
    for (const problema of analizado.error.issues) {
      camposError[String(problema.path[0])] = problema.message;
    }
    return { error: "Revisa los campos marcados en rojo.", camposError, valoresEnviados };
  }
  const datos = analizado.data;

  const existente = await prisma.usuario.findUnique({ where: { correo: datos.correo } });
  if (existente) {
    return {
      error: "Ya existe un usuario con ese correo.",
      camposError: { correo: "Ya existe un usuario con ese correo." },
      valoresEnviados,
    };
  }

  const contrasenaTemporal = generarContrasenaTemporal();
  const hash = await bcrypt.hash(contrasenaTemporal, COSTO_HASH);
  const slug = await slugUnico(datos.nombre);

  const usuario = await prisma.usuario.create({
    data: {
      nombre: datos.nombre,
      correo: datos.correo,
      contrasenaHash: hash,
      rol: datos.rol,
      debeCambiarContrasena: true,
      ligaAgendaSlug: slug,
      metaMensualMonto: datos.metaMensualMonto === "" ? null : datos.metaMensualMonto,
      metaMensualClientes: datos.metaMensualClientes === "" ? null : datos.metaMensualClientes,
      comisionPorcentaje: datos.comisionPorcentaje === "" ? null : datos.comisionPorcentaje,
    },
  });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "creo",
    entidadTipo: "Usuario",
    entidadId: usuario.id,
    detalle: `Dio de alta a ${usuario.nombre} (${usuario.rol})`,
  });

  revalidatePath("/admin/usuarios");
  revalidatePath("/equipo");
  return { ok: true, contrasenaGenerada: contrasenaTemporal, nombreUsuario: usuario.nombre };
}

export async function actualizarUsuario(
  usuarioId: string,
  _estadoAnterior: EstadoUsuario,
  formData: FormData
): Promise<EstadoUsuario> {
  const valoresEnviados = valoresDeFormData(formData);
  const sesion = await auth();
  if (!sesion?.user || sesion.user.rol !== "ADMIN") {
    return { error: "Solo el administrador puede editar usuarios.", valoresEnviados };
  }

  const actual = await prisma.usuario.findUnique({ where: { id: usuarioId } });
  if (!actual) return { error: "Ese usuario ya no existe.", valoresEnviados };

  const analizado = esquemaUsuario.safeParse(Object.fromEntries(formData));
  if (!analizado.success) {
    const camposError: Record<string, string> = {};
    for (const problema of analizado.error.issues) {
      camposError[String(problema.path[0])] = problema.message;
    }
    return { error: "Revisa los campos marcados en rojo.", camposError, valoresEnviados };
  }
  const datos = analizado.data;

  if (usuarioId === sesion.user.id && datos.rol !== "ADMIN") {
    return {
      error: "No puedes quitarte el rol de administrador a ti mismo.",
      valoresEnviados,
    };
  }

  if (datos.correo !== actual.correo) {
    const enUso = await prisma.usuario.findUnique({ where: { correo: datos.correo } });
    if (enUso) {
      return {
        error: "Ya existe un usuario con ese correo.",
        camposError: { correo: "Ya existe un usuario con ese correo." },
        valoresEnviados,
      };
    }
  }

  await prisma.usuario.update({
    where: { id: usuarioId },
    data: {
      nombre: datos.nombre,
      correo: datos.correo,
      rol: datos.rol,
      metaMensualMonto: datos.metaMensualMonto === "" ? null : datos.metaMensualMonto,
      metaMensualClientes: datos.metaMensualClientes === "" ? null : datos.metaMensualClientes,
      comisionPorcentaje: datos.comisionPorcentaje === "" ? null : datos.comisionPorcentaje,
    },
  });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: actual.rol !== datos.rol ? "cambio_rol" : "edito",
    entidadTipo: "Usuario",
    entidadId: usuarioId,
    detalle:
      actual.rol !== datos.rol
        ? `Cambió el rol de ${datos.nombre} de ${actual.rol} a ${datos.rol}`
        : `Editó a ${datos.nombre}`,
  });

  revalidatePath("/admin/usuarios");
  revalidatePath("/equipo");
  return { ok: true };
}

export async function alternarActivoUsuario(usuarioId: string) {
  const sesion = await requerirAdmin();
  if (usuarioId === sesion.user.id) {
    throw new Error("No puedes desactivar tu propia cuenta.");
  }
  const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId } });
  if (!usuario) throw new Error("Ese usuario ya no existe.");

  await prisma.usuario.update({
    where: { id: usuarioId },
    data: { activo: !usuario.activo },
  });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Usuario",
    entidadId: usuarioId,
    detalle: `${usuario.activo ? "Desactivó" : "Activó"} a ${usuario.nombre}`,
  });

  revalidatePath("/admin/usuarios");
  revalidatePath("/equipo");
}

// Resetea la contraseña de un usuario a una temporal, obligándolo a
// cambiarla en su siguiente inicio de sesión. Se muestra una sola vez.
export async function resetearContrasenaUsuario(usuarioId: string): Promise<{ contrasenaTemporal: string }> {
  const sesion = await requerirAdmin();
  const usuario = await prisma.usuario.findUnique({ where: { id: usuarioId } });
  if (!usuario) throw new Error("Ese usuario ya no existe.");

  const contrasenaTemporal = generarContrasenaTemporal();
  const hash = await bcrypt.hash(contrasenaTemporal, COSTO_HASH);

  await prisma.usuario.update({
    where: { id: usuarioId },
    data: { contrasenaHash: hash, debeCambiarContrasena: true },
  });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Usuario",
    entidadId: usuarioId,
    detalle: `Reseteó la contraseña de ${usuario.nombre}`,
  });

  return { contrasenaTemporal };
}

// Mueve TODA la cartera de un vendedor que sale del equipo a otro, sin
// perder historial (función 10: "reasigna un cliente... y mueve toda la
// cartera de alguien que sale, sin perder historial; al nuevo dueño le
// llega una mención").
export async function reasignarCarteraCompleta(
  usuarioOrigenId: string,
  usuarioDestinoId: string
): Promise<{ reasignados: number }> {
  const sesion = await requerirAdmin();
  if (usuarioOrigenId === usuarioDestinoId) {
    throw new Error("Elige un vendedor distinto para recibir la cartera.");
  }
  const destino = await prisma.usuario.findUnique({ where: { id: usuarioDestinoId } });
  if (!destino) throw new Error("Ese vendedor destino ya no existe.");

  const clientes = await prisma.cliente.findMany({
    where: { vendedorId: usuarioOrigenId, eliminadoEn: null },
    select: { id: true, nombreCompleto: true, vendedorId: true },
  });
  if (clientes.length === 0) return { reasignados: 0 };

  await prisma.$transaction([
    prisma.cliente.updateMany({
      where: { id: { in: clientes.map((c) => c.id) } },
      data: { vendedorId: usuarioDestinoId },
    }),
    ...clientes.map((c) =>
      prisma.reasignacionCliente.create({
        data: { clienteId: c.id, desdeId: c.vendedorId, haciaId: usuarioDestinoId },
      })
    ),
  ]);

  for (const cliente of clientes) {
    await registrarInteraccion({
      clienteId: cliente.id,
      tipo: "REASIGNACION",
      descripcion: `Reasignado a ${destino.nombre} (traspaso de cartera completa)`,
      autorId: sesion.user.id,
    });
  }

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "reasigno",
    entidadTipo: "Usuario",
    entidadId: usuarioOrigenId,
    detalle: `Movió toda la cartera (${clientes.length} cliente(s)) a ${destino.nombre}`,
  });

  revalidatePath("/clientes");
  revalidatePath("/embudo");
  revalidatePath("/admin/usuarios");
  revalidatePath("/equipo");
  return { reasignados: clientes.length };
}
