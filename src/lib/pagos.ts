import type { Prisma } from "@/generated/prisma/client";
import type { prisma as prismaCliente } from "@/lib/prisma";
import type { EstatusPago } from "@/lib/constantes";
import { estaVencida, soloDia } from "@/lib/fechas";

// Folio consecutivo del recibo. Se calcula dentro de la misma transacción
// que crea el pago para que nunca se repita (función 6).
export async function obtenerSiguienteFolio(
  tx: Prisma.TransactionClient | typeof prismaCliente
): Promise<number> {
  const ultimo = await tx.pago.findFirst({ orderBy: { folio: "desc" }, select: { folio: true } });
  return (ultimo?.folio ?? 0) + 1;
}

// El estatus "VENCIDO" no se guarda solo — se calcula cada vez que se
// muestra, comparando la fecha de vencimiento contra hoy. Así nunca hace
// falta un job en segundo plano para mantenerlo actualizado.
export function estatusEfectivo(pago: {
  estatus: string;
  fechaVencimiento: Date | string | null;
}): EstatusPago {
  if (pago.estatus === "PENDIENTE" && pago.fechaVencimiento) {
    if (estaVencida(soloDia(pago.fechaVencimiento))) return "VENCIDO";
  }
  return pago.estatus as EstatusPago;
}
