"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { esquemaPlantilla } from "@/lib/validaciones/plantilla";
import { valoresDeFormData } from "@/lib/formularios";
import { registrarAuditoria } from "@/lib/auditoria";

export interface EstadoPlantilla {
  error?: string;
  camposError?: Record<string, string>;
  valoresEnviados?: Record<string, string>;
  ok?: boolean;
}

export async function crearPlantilla(
  _estadoAnterior: EstadoPlantilla,
  formData: FormData
): Promise<EstadoPlantilla> {
  const valoresEnviados = valoresDeFormData(formData);
  const sesion = await auth();
  if (!sesion?.user) return { error: "Debes iniciar sesión.", valoresEnviados };

  const analizado = esquemaPlantilla.safeParse(Object.fromEntries(formData));
  if (!analizado.success) {
    const camposError: Record<string, string> = {};
    for (const problema of analizado.error.issues) camposError[String(problema.path[0])] = problema.message;
    return { error: "Revisa los campos marcados en rojo.", camposError, valoresEnviados };
  }
  const datos = analizado.data;

  await prisma.plantillaMensaje.create({
    data: {
      nombre: datos.nombre,
      canal: datos.canal,
      categoria: datos.categoria,
      asunto: datos.asunto || null,
      cuerpo: datos.cuerpo,
      creadaPorId: sesion.user.id,
    },
  });

  revalidatePath("/plantillas");
  return { ok: true };
}

export async function actualizarPlantilla(
  plantillaId: string,
  _estadoAnterior: EstadoPlantilla,
  formData: FormData
): Promise<EstadoPlantilla> {
  const valoresEnviados = valoresDeFormData(formData);
  const sesion = await auth();
  if (!sesion?.user) return { error: "Debes iniciar sesión.", valoresEnviados };

  const plantilla = await prisma.plantillaMensaje.findUnique({ where: { id: plantillaId } });
  if (!plantilla) return { error: "Esa plantilla ya no existe.", valoresEnviados };
  if (plantilla.esDelSistema && sesion.user.rol !== "ADMIN") {
    return { error: "Solo el administrador puede editar las plantillas del sistema.", valoresEnviados };
  }
  if (!plantilla.esDelSistema && plantilla.creadaPorId !== sesion.user.id && sesion.user.rol !== "ADMIN") {
    return { error: "No puedes editar la plantilla de otra persona.", valoresEnviados };
  }

  const analizado = esquemaPlantilla.safeParse(Object.fromEntries(formData));
  if (!analizado.success) {
    const camposError: Record<string, string> = {};
    for (const problema of analizado.error.issues) camposError[String(problema.path[0])] = problema.message;
    return { error: "Revisa los campos marcados en rojo.", camposError, valoresEnviados };
  }
  const datos = analizado.data;

  await prisma.plantillaMensaje.update({
    where: { id: plantillaId },
    data: {
      nombre: datos.nombre,
      canal: datos.canal,
      categoria: datos.categoria,
      asunto: datos.asunto || null,
      cuerpo: datos.cuerpo,
    },
  });

  revalidatePath("/plantillas");
  return { ok: true };
}

export async function duplicarPlantilla(plantillaId: string) {
  const sesion = await auth();
  if (!sesion?.user) throw new Error("Debes iniciar sesión.");

  const original = await prisma.plantillaMensaje.findUnique({ where: { id: plantillaId } });
  if (!original) throw new Error("Esa plantilla ya no existe.");

  await prisma.plantillaMensaje.create({
    data: {
      nombre: `${original.nombre} (copia)`,
      canal: original.canal,
      categoria: original.categoria,
      asunto: original.asunto,
      cuerpo: original.cuerpo,
      creadaPorId: sesion.user.id,
      esDelSistema: false,
    },
  });

  revalidatePath("/plantillas");
}

export async function eliminarPlantilla(plantillaId: string) {
  const sesion = await auth();
  const plantilla = await prisma.plantillaMensaje.findUnique({ where: { id: plantillaId } });
  if (!sesion?.user || !plantilla) throw new Error("Esa plantilla ya no existe.");
  if (plantilla.esDelSistema && sesion.user.rol !== "ADMIN") {
    throw new Error("Solo el administrador puede borrar plantillas del sistema.");
  }
  if (!plantilla.esDelSistema && plantilla.creadaPorId !== sesion.user.id && sesion.user.rol !== "ADMIN") {
    throw new Error("No puedes borrar la plantilla de otra persona.");
  }

  await prisma.plantillaMensaje.delete({ where: { id: plantillaId } });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "borro",
    entidadTipo: "PlantillaMensaje",
    entidadId: plantillaId,
    detalle: `Borró la plantilla "${plantilla.nombre}"`,
  });

  revalidatePath("/plantillas");
}

export async function alternarFavoritaPlantilla(plantillaId: string) {
  const sesion = await auth();
  if (!sesion?.user) throw new Error("Debes iniciar sesión.");

  const plantilla = await prisma.plantillaMensaje.findUnique({ where: { id: plantillaId } });
  if (!plantilla) throw new Error("Esa plantilla ya no existe.");

  await prisma.plantillaMensaje.update({
    where: { id: plantillaId },
    data: { esFavorita: !plantilla.esFavorita },
  });

  revalidatePath("/plantillas");
}
