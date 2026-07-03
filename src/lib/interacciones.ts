import { prisma } from "@/lib/prisma";
import type { TipoInteraccion } from "@/lib/constantes";
import type { Prisma } from "@/generated/prisma/client";

// Agrega un evento a la línea de tiempo del cliente (función 5): cada
// interacción queda con su fecha, quién la hizo y en qué consistió. Se
// puede llamar dentro de una transacción pasando "tx" en vez de "prisma".
export async function registrarInteraccion(
  datos: {
    clienteId: string;
    tipo: TipoInteraccion;
    descripcion: string;
    autorId: string;
    fecha?: Date;
  },
  cliente: Prisma.TransactionClient | typeof prisma = prisma
) {
  await cliente.interaccionTimeline.create({
    data: {
      clienteId: datos.clienteId,
      tipo: datos.tipo,
      descripcion: datos.descripcion,
      autorId: datos.autorId,
      fecha: datos.fecha ?? new Date(),
    },
  });
}
