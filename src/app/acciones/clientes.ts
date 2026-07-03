"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede, filtroPorRol, type UsuarioSesion } from "@/lib/permisos";
import { registrarAuditoria } from "@/lib/auditoria";
import { registrarInteraccion } from "@/lib/interacciones";
import { esquemaCliente } from "@/lib/validaciones/cliente";
import { numeroWhatsapp, numeroBonito } from "@/lib/telefono";
import { valoresDeFormData } from "@/lib/formularios";

export interface EstadoCliente {
  error?: string;
  camposError?: Record<string, string>;
  duplicado?: { id: string; nombre: string } | null;
  valoresEnviados?: Record<string, string>;
}

async function resolverEmpresa(datos: {
  empresaNombre?: string;
  empresaGiro?: string;
  empresaSitioWeb?: string;
  empresaDireccion?: string;
  empresaTamano?: string;
  empresaRfc?: string;
  empresaNotas?: string;
}): Promise<string | undefined> {
  if (!datos.empresaNombre) return undefined;

  const existente = await prisma.empresa.findFirst({
    where: { nombre: { equals: datos.empresaNombre }, eliminadoEn: null },
  });
  if (existente) return existente.id;

  const nueva = await prisma.empresa.create({
    data: {
      nombre: datos.empresaNombre,
      giroIndustria: datos.empresaGiro || null,
      sitioWebORedes: datos.empresaSitioWeb || null,
      direccion: datos.empresaDireccion || null,
      tamanoEmpleados: datos.empresaTamano || null,
      rfc: datos.empresaRfc || null,
      notas: datos.empresaNotas || null,
    },
  });
  return nueva.id;
}

export async function crearCliente(
  _estadoAnterior: EstadoCliente,
  formData: FormData
): Promise<EstadoCliente> {
  const valoresEnviados = valoresDeFormData(formData);
  const sesion = await auth();
  if (!sesion?.user || !puede(sesion.user, "crear")) {
    return { error: "No tienes permiso para crear clientes.", valoresEnviados };
  }

  const analizado = esquemaCliente.safeParse(Object.fromEntries(formData));
  if (!analizado.success) {
    const camposError: Record<string, string> = {};
    for (const problema of analizado.error.issues) {
      camposError[String(problema.path[0])] = problema.message;
    }
    return { error: "Revisa los campos marcados en rojo.", camposError, valoresEnviados };
  }
  const datos = analizado.data;

  const telefono = numeroWhatsapp(datos.ladaTelefono, datos.telefonoNacional);
  const telefonoDisplay = numeroBonito(datos.ladaTelefono, datos.telefonoNacional);

  const confirmarDuplicado = formData.get("confirmarDuplicado") === "true";
  if (!confirmarDuplicado) {
    const posibleDuplicado = await prisma.cliente.findFirst({
      where: {
        eliminadoEn: null,
        OR: [
          { telefono },
          ...(datos.correo ? [{ correo: datos.correo }] : []),
        ],
      },
      select: { id: true, nombreCompleto: true },
    });
    if (posibleDuplicado) {
      return {
        duplicado: { id: posibleDuplicado.id, nombre: posibleDuplicado.nombreCompleto },
        valoresEnviados,
      };
    }
  }

  const vendedorId =
    sesion.user.rol === "ADMIN" && datos.vendedorId ? datos.vendedorId : sesion.user.id;

  const primeraEtapa = await prisma.etapaEmbudo.findFirst({
    where: { archivada: false },
    orderBy: { orden: "asc" },
  });

  const empresaId = await resolverEmpresa(datos);

  // Crear al cliente, su primera nota y la entrada de bitácora van juntos en
  // una sola transacción (4.bis-I): o se guarda todo, o no se guarda nada.
  const cliente = await prisma.$transaction(async (tx) => {
    const nuevoCliente = await tx.cliente.create({
      data: {
        nombreCompleto: datos.nombreCompleto,
        telefono,
        telefonoDisplay,
        correo: datos.correo || null,
        puestoCargo: datos.puestoCargo || null,
        origenCanal: datos.origenCanal,
        etapaId: datos.etapaId || primeraEtapa?.id,
        valorEstimado: datos.valorEstimado,
        temperatura: datos.temperatura,
        objecionPrincipal: datos.objecionPrincipal || null,
        proximaAccion: datos.proximaAccion || null,
        proximaAccionFecha: datos.proximaAccionFecha
          ? new Date(datos.proximaAccionFecha)
          : null,
        tipoPoliza: datos.tipoPoliza || null,
        beneficiarios: datos.beneficiarios || null,
        fechaCumpleanos: datos.fechaCumpleanos ? new Date(datos.fechaCumpleanos) : null,
        fechaRenovacion: datos.fechaRenovacion ? new Date(datos.fechaRenovacion) : null,
        presupuesto: datos.presupuesto ? Number(datos.presupuesto) : null,
        vehiculoModelo: datos.vehiculoModelo || null,
        documentosRecibidos: datos.documentosRecibidos || null,
        zonaUbicacion: datos.zonaUbicacion || null,
        deteccionNecesidades: datos.deteccionNecesidades || null,
        notasGenerales: datos.notasGenerales || null,
        empresaId,
        vendedorId,
      },
    });

    await registrarInteraccion(
      {
        clienteId: nuevoCliente.id,
        tipo: "NOTA",
        descripcion: "Cliente agregado al CRM.",
        autorId: sesion.user.id,
      },
      tx
    );
    await registrarAuditoria(
      {
        usuarioId: sesion.user.id,
        accion: "creo",
        entidadTipo: "Cliente",
        entidadId: nuevoCliente.id,
        detalle: `Creó al cliente ${nuevoCliente.nombreCompleto}`,
      },
      tx
    );

    return nuevoCliente;
  });

  revalidatePath("/clientes");
  redirect(`/clientes/${cliente.id}`);
}

export async function actualizarCliente(
  clienteId: string,
  _estadoAnterior: EstadoCliente,
  formData: FormData
): Promise<EstadoCliente> {
  const valoresEnviados = valoresDeFormData(formData);
  const sesion = await auth();
  const clienteActual = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!clienteActual) return { error: "Ese cliente ya no existe.", valoresEnviados };

  if (!sesion?.user || !puede(sesion.user, "editar", { vendedorId: clienteActual.vendedorId })) {
    return { error: "No tienes permiso para editar este cliente.", valoresEnviados };
  }

  const analizado = esquemaCliente.safeParse(Object.fromEntries(formData));
  if (!analizado.success) {
    const camposError: Record<string, string> = {};
    for (const problema of analizado.error.issues) {
      camposError[String(problema.path[0])] = problema.message;
    }
    return { error: "Revisa los campos marcados en rojo.", camposError, valoresEnviados };
  }
  const datos = analizado.data;

  const telefono = numeroWhatsapp(datos.ladaTelefono, datos.telefonoNacional);
  const telefonoDisplay = numeroBonito(datos.ladaTelefono, datos.telefonoNacional);
  const empresaId = await resolverEmpresa(datos);

  const cambiosDeSeguimiento =
    datos.proximaAccion !== (clienteActual.proximaAccion ?? "") ||
    (datos.proximaAccionFecha ? new Date(datos.proximaAccionFecha).getTime() : null) !==
      (clienteActual.proximaAccionFecha?.getTime() ?? null);
  const nuevaEtapaId = datos.etapaId || clienteActual.etapaId;
  const cambioDeEtapa = nuevaEtapaId !== clienteActual.etapaId;

  await prisma.cliente.update({
    where: { id: clienteId },
    data: {
      nombreCompleto: datos.nombreCompleto,
      telefono,
      telefonoDisplay,
      correo: datos.correo || null,
      puestoCargo: datos.puestoCargo || null,
      origenCanal: datos.origenCanal,
      etapaId: nuevaEtapaId,
      ...(cambioDeEtapa ? { etapaCambiadaEn: new Date() } : {}),
      valorEstimado: datos.valorEstimado,
      temperatura: datos.temperatura,
      objecionPrincipal: datos.objecionPrincipal || null,
      proximaAccion: datos.proximaAccion || null,
      proximaAccionFecha: datos.proximaAccionFecha
        ? new Date(datos.proximaAccionFecha)
        : null,
      tipoPoliza: datos.tipoPoliza || null,
      beneficiarios: datos.beneficiarios || null,
      fechaCumpleanos: datos.fechaCumpleanos ? new Date(datos.fechaCumpleanos) : null,
      fechaRenovacion: datos.fechaRenovacion ? new Date(datos.fechaRenovacion) : null,
      presupuesto: datos.presupuesto ? Number(datos.presupuesto) : null,
      vehiculoModelo: datos.vehiculoModelo || null,
      documentosRecibidos: datos.documentosRecibidos || null,
      zonaUbicacion: datos.zonaUbicacion || null,
      deteccionNecesidades: datos.deteccionNecesidades || null,
      notasGenerales: datos.notasGenerales || null,
      empresaId,
    },
  });

  if (cambioDeEtapa && nuevaEtapaId) {
    const etapaNueva = await prisma.etapaEmbudo.findUnique({ where: { id: nuevaEtapaId } });
    await registrarInteraccion({
      clienteId,
      tipo: "CAMBIO_ETAPA",
      descripcion: `Movido a la etapa "${etapaNueva?.nombre ?? "—"}"`,
      autorId: sesion.user.id,
    });
  }
  if (datos.objecionPrincipal && datos.objecionPrincipal !== (clienteActual.objecionPrincipal ?? "")) {
    await registrarInteraccion({
      clienteId,
      tipo: "OBJECION",
      descripcion: `Objeción registrada: ${datos.objecionPrincipal}`,
      autorId: sesion.user.id,
    });
  }
  if (cambiosDeSeguimiento && datos.proximaAccion) {
    await registrarInteraccion({
      clienteId,
      tipo: "NOTA",
      descripcion: `Próxima acción: ${datos.proximaAccion}${
        datos.proximaAccionFecha ? ` (${datos.proximaAccionFecha})` : ""
      }`,
      autorId: sesion.user.id,
    });
  }

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Cliente",
    entidadId: clienteId,
    detalle: `Editó al cliente ${datos.nombreCompleto}`,
  });

  revalidatePath(`/clientes/${clienteId}`);
  revalidatePath("/clientes");
  return {};
}

export async function eliminarCliente(clienteId: string) {
  const sesion = await auth();
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!cliente) throw new Error("Ese cliente ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "eliminar", { vendedorId: cliente.vendedorId })) {
    throw new Error("No tienes permiso para eliminar este cliente.");
  }

  await prisma.cliente.update({
    where: { id: clienteId },
    data: { eliminadoEn: new Date() },
  });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "borro",
    entidadTipo: "Cliente",
    entidadId: clienteId,
    detalle: `Envió a la papelera a ${cliente.nombreCompleto}`,
  });

  revalidatePath("/clientes");
}

export async function agregarNota(clienteId: string, texto: string, fecha?: string) {
  const sesion = await auth();
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!cliente) throw new Error("Ese cliente ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "editar", { vendedorId: cliente.vendedorId })) {
    throw new Error("No tienes permiso para anotar en este cliente.");
  }
  if (!texto.trim()) throw new Error("Escribe algo antes de guardar la nota.");

  await registrarInteraccion({
    clienteId,
    tipo: "NOTA",
    descripcion: texto.trim(),
    autorId: sesion.user.id,
    fecha: fecha ? new Date(fecha) : undefined,
  });
  await prisma.cliente.update({
    where: { id: clienteId },
    data: { fechaUltimoContacto: new Date() },
  });

  revalidatePath(`/clientes/${clienteId}`);
}

// Cadena de seguimiento (función 7): al completar la acción de hoy, pide de
// inmediato la siguiente para que nunca se rompa.
export async function completarYDefinirSiguiente(
  clienteId: string,
  siguienteAccion: string,
  siguienteFecha: string
) {
  const sesion = await auth();
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!cliente) throw new Error("Ese cliente ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "editar", { vendedorId: cliente.vendedorId })) {
    throw new Error("No tienes permiso para editar este cliente.");
  }
  if (!siguienteAccion.trim() || !siguienteFecha) {
    throw new Error("Escribe la siguiente acción y su fecha.");
  }

  await registrarInteraccion({
    clienteId,
    tipo: "NOTA",
    descripcion: cliente.proximaAccion
      ? `Completó: "${cliente.proximaAccion}"`
      : "Marcó la acción de hoy como completada",
    autorId: sesion.user.id,
  });

  await prisma.cliente.update({
    where: { id: clienteId },
    data: {
      fechaUltimoContacto: new Date(),
      proximaAccion: siguienteAccion.trim(),
      proximaAccionFecha: new Date(`${siguienteFecha}T00:00:00`),
    },
  });

  await registrarInteraccion({
    clienteId,
    tipo: "NOTA",
    descripcion: `Próxima acción: ${siguienteAccion.trim()} (${siguienteFecha})`,
    autorId: sesion.user.id,
  });

  revalidatePath("/seguimiento");
  revalidatePath("/clientes");
  revalidatePath(`/clientes/${clienteId}`);
}

export async function alternarFavorito(clienteId: string) {
  const sesion = await auth();
  if (!sesion?.user) throw new Error("Debes iniciar sesión.");

  const existente = await prisma.clienteFavorito.findUnique({
    where: { usuarioId_clienteId: { usuarioId: sesion.user.id, clienteId } },
  });

  if (existente) {
    await prisma.clienteFavorito.delete({
      where: { usuarioId_clienteId: { usuarioId: sesion.user.id, clienteId } },
    });
  } else {
    await prisma.clienteFavorito.create({
      data: { usuarioId: sesion.user.id, clienteId },
    });
  }

  revalidatePath("/clientes");
  revalidatePath(`/clientes/${clienteId}`);
}

// Usado por listados (Clientes, Embudo, Hoy te toca, etc.) para respetar
// permisos por rol siempre desde el servidor.
export async function filtroClientesUsuarioActual() {
  const sesion = await auth();
  if (!sesion?.user) return null;
  return { sesion, filtro: filtroPorRol(sesion.user) };
}

// Duplicar cliente (función 16): copia los datos base, sin historial, pagos
// ni archivos, con el sufijo " (copia)".
export async function duplicarCliente(clienteId: string) {
  const sesion = await auth();
  const original = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!sesion?.user || !original) throw new Error("Ese cliente ya no existe.");
  if (!puede(sesion.user, "ver", { vendedorId: original.vendedorId })) {
    throw new Error("No tienes permiso para duplicar este cliente.");
  }

  const primeraEtapa = await prisma.etapaEmbudo.findFirst({
    where: { archivada: false },
    orderBy: { orden: "asc" },
  });

  const copia = await prisma.cliente.create({
    data: {
      nombreCompleto: `${original.nombreCompleto} (copia)`,
      telefono: original.telefono,
      telefonoDisplay: original.telefonoDisplay,
      correo: original.correo,
      puestoCargo: original.puestoCargo,
      origenCanal: original.origenCanal,
      etapaId: primeraEtapa?.id,
      valorEstimado: original.valorEstimado,
      temperatura: original.temperatura,
      tipoPoliza: original.tipoPoliza,
      empresaId: original.empresaId,
      vendedorId: original.vendedorId,
      duplicadoDeId: original.id,
    },
  });

  await registrarInteraccion({
    clienteId: copia.id,
    tipo: "NOTA",
    descripcion: `Duplicado desde ${original.nombreCompleto}`,
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "creo",
    entidadTipo: "Cliente",
    entidadId: copia.id,
    detalle: `Duplicó a ${original.nombreCompleto}`,
  });

  revalidatePath("/clientes");
  redirect(`/clientes/${copia.id}`);
}

// ---------------------------------------------------------------------------
// Selección múltiple y acciones en lote (función 16)
// ---------------------------------------------------------------------------

async function idsPermitidos(sesion: UsuarioSesion, clienteIds: string[]) {
  const clientes = await prisma.cliente.findMany({
    where: { id: { in: clienteIds }, eliminadoEn: null },
    select: { id: true, vendedorId: true, nombreCompleto: true },
  });
  return clientes.filter((c) => puede(sesion, "editar", { vendedorId: c.vendedorId }));
}

export async function cambiarEtapaLote(clienteIds: string[], etapaId: string) {
  const sesion = await auth();
  if (!sesion?.user) throw new Error("Debes iniciar sesión.");
  const permitidos = await idsPermitidos(sesion.user, clienteIds);
  if (permitidos.length === 0) return { actualizados: 0 };

  await prisma.cliente.updateMany({
    where: { id: { in: permitidos.map((c) => c.id) } },
    data: { etapaId, etapaCambiadaEn: new Date() },
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Cliente",
    detalle: `Cambió de etapa en lote a ${permitidos.length} cliente(s)`,
  });
  revalidatePath("/clientes");
  revalidatePath("/embudo");
  return { actualizados: permitidos.length };
}

export async function asignarVendedorLote(clienteIds: string[], vendedorId: string) {
  const sesion = await auth();
  if (!sesion?.user || sesion.user.rol !== "ADMIN") {
    throw new Error("Solo el administrador puede reasignar clientes.");
  }
  const clientes = await prisma.cliente.findMany({ where: { id: { in: clienteIds } } });
  const vendedorNuevo = await prisma.usuario.findUnique({ where: { id: vendedorId } });
  if (!vendedorNuevo) throw new Error("Ese vendedor no existe.");

  await prisma.$transaction([
    prisma.cliente.updateMany({ where: { id: { in: clienteIds } }, data: { vendedorId } }),
    ...clientes.map((c) =>
      prisma.reasignacionCliente.create({
        data: { clienteId: c.id, desdeId: c.vendedorId, haciaId: vendedorId },
      })
    ),
  ]);

  for (const cliente of clientes) {
    await registrarInteraccion({
      clienteId: cliente.id,
      tipo: "REASIGNACION",
      descripcion: `Reasignado a ${vendedorNuevo.nombre}`,
      autorId: sesion.user.id,
    });
  }
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "reasigno",
    entidadTipo: "Cliente",
    detalle: `Reasignó ${clientes.length} cliente(s) a ${vendedorNuevo.nombre}`,
  });

  revalidatePath("/clientes");
  revalidatePath("/embudo");
  return { actualizados: clientes.length };
}

export async function etiquetarLote(clienteIds: string[], etiquetaId: string) {
  const sesion = await auth();
  if (!sesion?.user) throw new Error("Debes iniciar sesión.");
  const permitidos = await idsPermitidos(sesion.user, clienteIds);

  // SQLite no soporta "skipDuplicates" en createMany — se filtran a mano
  // los que ya tienen la etiqueta antes de insertar (portable a Postgres).
  const yaEtiquetados = await prisma.clienteEtiqueta.findMany({
    where: { etiquetaId, clienteId: { in: permitidos.map((c) => c.id) } },
    select: { clienteId: true },
  });
  const yaEtiquetadosIds = new Set(yaEtiquetados.map((e) => e.clienteId));
  const faltantes = permitidos.filter((c) => !yaEtiquetadosIds.has(c.id));

  if (faltantes.length > 0) {
    await prisma.clienteEtiqueta.createMany({
      data: faltantes.map((c) => ({ clienteId: c.id, etiquetaId })),
    });
  }

  revalidatePath("/clientes");
  revalidatePath("/embudo");
  return { actualizados: permitidos.length };
}

export async function archivarLote(clienteIds: string[]) {
  const sesion = await auth();
  if (!sesion?.user) throw new Error("Debes iniciar sesión.");
  const permitidos = await idsPermitidos(sesion.user, clienteIds);

  for (const cliente of permitidos) {
    const actual = await prisma.cliente.findUnique({ where: { id: cliente.id } });
    if (!actual) continue;
    await prisma.cliente.update({
      where: { id: cliente.id },
      data: {
        estadoAnterior: JSON.stringify({ estadoCartera: actual.estadoCartera, etapaId: actual.etapaId }),
        estadoCartera: "ARCHIVADO",
      },
    });
  }
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "archivo",
    entidadTipo: "Cliente",
    detalle: `Archivó ${permitidos.length} cliente(s) en lote`,
  });

  revalidatePath("/clientes");
  revalidatePath("/embudo");
  revalidatePath("/archivados");
  return { actualizados: permitidos.length };
}
