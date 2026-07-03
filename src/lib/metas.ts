import { startOfMonth, endOfMonth } from "date-fns";
import { prisma } from "@/lib/prisma";

export type Semaforo = "verde" | "ambar" | "rojo";

export interface AvanceVendedor {
  id: string;
  nombre: string;
  avatarColor: string;
  metaMensualMonto: number | null;
  metaMensualClientes: number | null;
  ganadoMonto: number;
  ganadoClientes: number;
  porcentaje: number | null;
  semaforo: Semaforo | null;
  clientesEnRiesgo: number;
  pagosVencidos: number;
}

function calcularSemaforo(porcentaje: number): Semaforo {
  if (porcentaje >= 100) return "verde";
  if (porcentaje >= 50) return "ambar";
  return "rojo";
}

// Avance del mes por vendedor (función 11 y sección 10 "Actividad del
// equipo"): meta vs. real, con semáforo verde/ámbar/rojo. Se usa tanto en
// /equipo como en /admin/actividad.
export async function obtenerAvancePorVendedor(vendedorIds?: string[]): Promise<AvanceVendedor[]> {
  const inicio = startOfMonth(new Date());
  const fin = endOfMonth(new Date());

  const vendedores = await prisma.usuario.findMany({
    where: {
      eliminadoEn: null,
      rol: { in: ["ADMIN", "VENDEDOR"] },
      ...(vendedorIds ? { id: { in: vendedorIds } } : {}),
    },
    orderBy: { nombre: "asc" },
  });

  const resultados: AvanceVendedor[] = [];
  for (const vendedor of vendedores) {
    const [ganados, enRiesgo, vencidos] = await Promise.all([
      prisma.cliente.findMany({
        where: {
          vendedorId: vendedor.id,
          eliminadoEn: null,
          estadoCartera: "GANADO",
          actualizadoEn: { gte: inicio, lte: fin },
        },
        select: { valorEstimado: true },
      }),
      prisma.cliente.count({
        where: {
          vendedorId: vendedor.id,
          eliminadoEn: null,
          estadoCartera: "ACTIVO",
          temperatura: "FRIO",
        },
      }),
      prisma.pago.count({
        where: {
          eliminadoEn: null,
          cliente: { vendedorId: vendedor.id },
          estatus: "PENDIENTE",
          fechaVencimiento: { lt: new Date() },
        },
      }),
    ]);

    const ganadoMonto = ganados.reduce((suma, c) => suma + c.valorEstimado, 0);
    const ganadoClientes = ganados.length;

    let porcentaje: number | null = null;
    if (vendedor.metaMensualMonto) {
      porcentaje = Math.round((ganadoMonto / vendedor.metaMensualMonto) * 100);
    } else if (vendedor.metaMensualClientes) {
      porcentaje = Math.round((ganadoClientes / vendedor.metaMensualClientes) * 100);
    }

    resultados.push({
      id: vendedor.id,
      nombre: vendedor.nombre,
      avatarColor: vendedor.avatarColor,
      metaMensualMonto: vendedor.metaMensualMonto,
      metaMensualClientes: vendedor.metaMensualClientes,
      ganadoMonto,
      ganadoClientes,
      porcentaje,
      semaforo: porcentaje === null ? null : calcularSemaforo(porcentaje),
      clientesEnRiesgo: enRiesgo,
      pagosVencidos: vencidos,
    });
  }

  return resultados;
}
