import { prisma } from "@/lib/prisma";

// La configuración del negocio vive en una sola fila. Si todavía no existe
// (primer arranque) se crea con los valores por defecto de una vez, para que
// ninguna pantalla se rompa por no encontrarla.
export async function obtenerConfiguracion() {
  const existente = await prisma.configuracionNegocio.findFirst();
  if (existente) return existente;
  return prisma.configuracionNegocio.create({ data: {} });
}
