"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede } from "@/lib/permisos";
import { registrarAuditoria } from "@/lib/auditoria";
import { registrarInteraccion } from "@/lib/interacciones";
import { archivoValido } from "@/lib/validaciones/archivo";
import { ETIQUETAS_ARCHIVO, NOMBRES_ETIQUETA_ARCHIVO, type EtiquetaArchivo } from "@/lib/constantes";

export interface EstadoArchivo {
  error?: string;
}

export async function subirArchivo(
  clienteId: string,
  _estadoAnterior: EstadoArchivo,
  formData: FormData
): Promise<EstadoArchivo> {
  const sesion = await auth();
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!cliente) return { error: "Ese cliente ya no existe." };
  if (!sesion?.user || !puede(sesion.user, "editar", { vendedorId: cliente.vendedorId })) {
    return { error: "No tienes permiso para subir archivos a este cliente." };
  }

  const archivo = formData.get("archivo");
  const etiqueta = String(formData.get("etiqueta") ?? "OTRO");
  if (!(archivo instanceof File) || archivo.size === 0) {
    return { error: "Elige un archivo primero." };
  }
  if (!ETIQUETAS_ARCHIVO.includes(etiqueta as EtiquetaArchivo)) {
    return { error: "Etiqueta de archivo inválida." };
  }

  const mensajeError = archivoValido(archivo.type, archivo.size);
  if (mensajeError) return { error: mensajeError };

  const buffer = Buffer.from(await archivo.arrayBuffer());
  const datosBase64 = buffer.toString("base64");

  await prisma.archivo.create({
    data: {
      clienteId,
      nombreArchivo: archivo.name,
      etiqueta,
      tipoMime: archivo.type,
      tamanoBytes: archivo.size,
      datosBase64,
      subidoPorId: sesion.user.id,
    },
  });

  await registrarInteraccion({
    clienteId,
    tipo: "ARCHIVO",
    descripcion: `Subió "${archivo.name}" (${NOMBRES_ETIQUETA_ARCHIVO[etiqueta as EtiquetaArchivo]})`,
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "creo",
    entidadTipo: "Archivo",
    detalle: `Subió ${archivo.name} al cliente ${cliente.nombreCompleto}`,
  });

  revalidatePath(`/clientes/${clienteId}`);
  return {};
}

export async function eliminarArchivo(archivoId: string, clienteId: string) {
  const sesion = await auth();
  const cliente = await prisma.cliente.findUnique({ where: { id: clienteId } });
  if (!cliente) throw new Error("Ese cliente ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "eliminar", { vendedorId: cliente.vendedorId })) {
    throw new Error("No tienes permiso para eliminar este archivo.");
  }

  await prisma.archivo.update({
    where: { id: archivoId },
    data: { eliminadoEn: new Date() },
  });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "borro",
    entidadTipo: "Archivo",
    entidadId: archivoId,
  });

  revalidatePath(`/clientes/${clienteId}`);
}
