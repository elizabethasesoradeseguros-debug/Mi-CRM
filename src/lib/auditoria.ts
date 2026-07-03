import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

// Registra una acción en la bitácora de auditoría (4.bis-D): quién, qué,
// sobre qué y cuándo. Se usa desde cada Server Action que crea, edita,
// borra, archiva, restaura, exporta, reasigna o cambia roles. Acepta un
// cliente de transacción opcional para que, cuando la operación toca varias
// tablas (p. ej. crear cliente + su primera nota + la bitácora), todo se
// guarde junto o nada se guarde (4.bis-I).
export async function registrarAuditoria(
  datos: {
    usuarioId: string | null;
    accion: string;
    entidadTipo: string;
    entidadId?: string;
    detalle?: string;
    ip?: string;
  },
  cliente: Prisma.TransactionClient | typeof prisma = prisma
) {
  await cliente.registroAuditoria.create({
    data: {
      usuarioId: datos.usuarioId,
      accion: datos.accion,
      entidadTipo: datos.entidadTipo,
      entidadId: datos.entidadId,
      detalle: datos.detalle,
      ip: datos.ip,
    },
  });
}
