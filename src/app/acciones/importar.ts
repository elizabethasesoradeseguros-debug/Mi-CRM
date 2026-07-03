"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede } from "@/lib/permisos";
import { registrarAuditoria } from "@/lib/auditoria";
import { registrarInteraccion } from "@/lib/interacciones";
import { soloDigitos, numeroWhatsapp, numeroBonito } from "@/lib/telefono";

export interface FilaImportacion {
  nombreCompleto: string;
  telefono: string;
  correo?: string;
  valorEstimado?: string;
  origenCanal?: string;
}

export interface ResultadoImportacion {
  error?: string;
  importados?: number;
  omitidos?: number;
}

// Importar clientes desde CSV/Excel (función 16): con prevención de
// duplicados por teléfono o correo. El parseo y el emparejado de columnas ya
// se hicieron en el navegador (ver /clientes/importar); aquí solo se
// validan y se guardan.
export async function importarClientesCSV(filas: FilaImportacion[]): Promise<ResultadoImportacion> {
  const sesion = await auth();
  if (!sesion?.user || !puede(sesion.user, "crear")) {
    return { error: "No tienes permiso para importar clientes." };
  }
  if (!Array.isArray(filas) || filas.length === 0) {
    return { error: "No hay filas para importar." };
  }
  if (filas.length > 1000) {
    return { error: "Máximo 1000 clientes por importación. Divide tu archivo en partes." };
  }

  const primeraEtapa = await prisma.etapaEmbudo.findFirst({
    where: { archivada: false },
    orderBy: { orden: "asc" },
  });

  let importados = 0;
  let omitidos = 0;

  for (const fila of filas) {
    const nombreCompleto = (fila.nombreCompleto ?? "").trim();
    const digitos = soloDigitos(fila.telefono ?? "");
    if (!nombreCompleto || digitos.length < 8) {
      omitidos += 1;
      continue;
    }

    const telefono = numeroWhatsapp("52", digitos.length > 10 ? digitos.slice(-10) : digitos);
    const correo = (fila.correo ?? "").trim().toLowerCase() || undefined;

    const duplicado = await prisma.cliente.findFirst({
      where: {
        eliminadoEn: null,
        OR: [{ telefono }, ...(correo ? [{ correo }] : [])],
      },
    });
    if (duplicado) {
      omitidos += 1;
      continue;
    }

    const valorEstimado = Number(String(fila.valorEstimado ?? "0").replace(/[^0-9.]/g, "")) || 0;

    const cliente = await prisma.cliente.create({
      data: {
        nombreCompleto,
        telefono,
        telefonoDisplay: numeroBonito("52", digitos.length > 10 ? digitos.slice(-10) : digitos),
        correo,
        origenCanal: fila.origenCanal?.trim() || "Importado",
        valorEstimado,
        etapaId: primeraEtapa?.id,
        vendedorId: sesion.user.id,
      },
    });

    await registrarInteraccion({
      clienteId: cliente.id,
      tipo: "NOTA",
      descripcion: "Importado desde un archivo CSV.",
      autorId: sesion.user.id,
    });
    importados += 1;
  }

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "creo",
    entidadTipo: "Cliente",
    detalle: `Importó ${importados} cliente(s) desde CSV (${omitidos} omitidos)`,
  });

  revalidatePath("/clientes");
  return { importados, omitidos };
}
