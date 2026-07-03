"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede } from "@/lib/permisos";
import { registrarAuditoria } from "@/lib/auditoria";
import { registrarInteraccion } from "@/lib/interacciones";
import { esquemaPago } from "@/lib/validaciones/pago";
import { obtenerSiguienteFolio } from "@/lib/pagos";
import { valoresDeFormData } from "@/lib/formularios";
import { formatoMoneda } from "@/lib/moneda";

export interface EstadoPago {
  error?: string;
  camposError?: Record<string, string>;
  valoresEnviados?: Record<string, string>;
}

export async function crearPago(
  _estadoAnterior: EstadoPago,
  formData: FormData
): Promise<EstadoPago> {
  const valoresEnviados = valoresDeFormData(formData);
  const sesion = await auth();
  if (!sesion?.user || !puede(sesion.user, "crear")) {
    return { error: "No tienes permiso para registrar pagos.", valoresEnviados };
  }

  const analizado = esquemaPago.safeParse(Object.fromEntries(formData));
  if (!analizado.success) {
    const camposError: Record<string, string> = {};
    for (const problema of analizado.error.issues) camposError[String(problema.path[0])] = problema.message;
    return { error: "Revisa los campos marcados en rojo.", camposError, valoresEnviados };
  }
  const datos = analizado.data;

  const cliente = await prisma.cliente.findUnique({ where: { id: datos.clienteId } });
  if (!cliente || cliente.eliminadoEn) return { error: "Ese cliente ya no existe.", valoresEnviados };
  if (!puede(sesion.user, "editar", { vendedorId: cliente.vendedorId })) {
    return { error: "No tienes permiso para registrar pagos de ese cliente.", valoresEnviados };
  }

  const metodo = await prisma.metodoPago.findUnique({ where: { id: datos.metodoId } });
  if (!metodo) return { error: "Elige un método de pago válido.", valoresEnviados };

  const estatusFinal = datos.fechaPago ? "PAGADO" : datos.estatus;

  // Crear el pago, la nota en la línea de tiempo y la bitácora van juntos en
  // una sola transacción (4.bis-I): o se guarda todo, o no se guarda nada.
  const pago = await prisma.$transaction(async (tx) => {
    const folio = await obtenerSiguienteFolio(tx);
    const nuevoPago = await tx.pago.create({
      data: {
        clienteId: cliente.id,
        folio,
        monto: datos.monto,
        metodoId: metodo.id,
        metodoTexto: metodo.nombre,
        estatus: estatusFinal,
        concepto: datos.concepto || null,
        fechaPago: datos.fechaPago ? new Date(datos.fechaPago) : null,
        fechaVencimiento: datos.fechaVencimiento ? new Date(datos.fechaVencimiento) : null,
        registradoPorId: sesion.user.id,
      },
    });

    await registrarInteraccion(
      {
        clienteId: cliente.id,
        tipo: "PAGO",
        descripcion: `Pago registrado: ${formatoMoneda(datos.monto)} (${metodo.nombre}) — folio #${nuevoPago.folio}`,
        autorId: sesion.user.id,
      },
      tx
    );
    await registrarAuditoria(
      {
        usuarioId: sesion.user.id,
        accion: "creo",
        entidadTipo: "Pago",
        entidadId: nuevoPago.id,
        detalle: `Registró un pago de ${cliente.nombreCompleto}`,
      },
      tx
    );

    return nuevoPago;
  });

  revalidatePath("/pagos");
  revalidatePath(`/clientes/${cliente.id}`);
  revalidatePath("/tablero");
  redirect(`/pagos/${pago.id}/recibo`);
}

export async function marcarPagoPagado(pagoId: string) {
  const sesion = await auth();
  const pago = await prisma.pago.findUnique({ where: { id: pagoId }, include: { cliente: true } });
  if (!pago) throw new Error("Ese pago ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "editar", { vendedorId: pago.cliente.vendedorId })) {
    throw new Error("No tienes permiso para editar este pago.");
  }

  await prisma.pago.update({
    where: { id: pagoId },
    data: { estatus: "PAGADO", fechaPago: new Date() },
  });

  await registrarInteraccion({
    clienteId: pago.clienteId,
    tipo: "PAGO",
    descripcion: `Pago #${pago.folio} marcado como pagado`,
    autorId: sesion.user.id,
  });
  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Pago",
    entidadId: pagoId,
    detalle: "Marcó el pago como pagado",
  });

  revalidatePath("/pagos");
  revalidatePath(`/clientes/${pago.clienteId}`);
  revalidatePath("/tablero");
}

export async function eliminarPago(pagoId: string) {
  const sesion = await auth();
  const pago = await prisma.pago.findUnique({ where: { id: pagoId }, include: { cliente: true } });
  if (!pago) throw new Error("Ese pago ya no existe.");
  if (!sesion?.user || !puede(sesion.user, "eliminar", { vendedorId: pago.cliente.vendedorId })) {
    throw new Error("No tienes permiso para eliminar este pago.");
  }

  await prisma.pago.update({ where: { id: pagoId }, data: { eliminadoEn: new Date() } });

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "borro",
    entidadTipo: "Pago",
    entidadId: pagoId,
    detalle: `Eliminó el pago #${pago.folio}`,
  });

  revalidatePath("/pagos");
  revalidatePath(`/clientes/${pago.clienteId}`);
}
