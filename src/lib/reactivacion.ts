import { prisma } from "@/lib/prisma";
import { filtroPorRol, type UsuarioSesion } from "@/lib/permisos";

const DIAS_SIN_MOVIMIENTO = 14;

// "Para reactivar" (función 16): junta perdidos viejos y clientes fríos sin
// movimiento reciente, para que no se queden guardados y olvidados.
export async function obtenerParaReactivar(usuario: UsuarioSesion) {
  const limite = new Date();
  limite.setDate(limite.getDate() - DIAS_SIN_MOVIMIENTO);

  const [perdidosViejos, friosSinMovimiento] = await Promise.all([
    prisma.cliente.findMany({
      where: {
        eliminadoEn: null,
        estadoCartera: "PERDIDO",
        actualizadoEn: { lt: limite },
        ...filtroPorRol(usuario),
      },
      include: { motivoPerdida: true },
      orderBy: { actualizadoEn: "asc" },
    }),
    prisma.cliente.findMany({
      where: {
        eliminadoEn: null,
        estadoCartera: "ACTIVO",
        temperatura: "FRIO",
        actualizadoEn: { lt: limite },
        ...filtroPorRol(usuario),
      },
      orderBy: { actualizadoEn: "asc" },
    }),
  ]);

  return { perdidosViejos, friosSinMovimiento, diasSinMovimiento: DIAS_SIN_MOVIMIENTO };
}
