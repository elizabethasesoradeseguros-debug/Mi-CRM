import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";
import { aCSV } from "@/lib/csv";
import { registrarAuditoria } from "@/lib/auditoria";
import { formatoFechaCorta } from "@/lib/fechas";
import { estatusEfectivo } from "@/lib/pagos";

// Exportar pagos a CSV (4.bis-A: ".csv por cada lista principal"). Respeta
// siempre el aislamiento por vendedor.
export async function GET() {
  const sesion = await auth();
  if (!sesion?.user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const filtroCliente = filtroPorRol(sesion.user);
  const pagos = await prisma.pago.findMany({
    where: { eliminadoEn: null, cliente: filtroCliente },
    include: { cliente: { select: { nombreCompleto: true } } },
    orderBy: { creadoEn: "desc" },
  });

  const filas = pagos.map((p) => ({
    Folio: p.folio,
    Cliente: p.cliente.nombreCompleto,
    Monto: p.monto,
    Metodo: p.metodoTexto,
    Estatus: estatusEfectivo(p),
    Concepto: p.concepto ?? "",
    FechaPago: p.fechaPago ? formatoFechaCorta(p.fechaPago) : "",
    FechaVencimiento: p.fechaVencimiento ? formatoFechaCorta(p.fechaVencimiento) : "",
    Creado: formatoFechaCorta(p.creadoEn),
  }));

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "exporto",
    entidadTipo: "Pago",
    detalle: `Exportó ${filas.length} pago(s) a CSV`,
  });

  return new NextResponse(aCSV(filas), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="pagos.csv"`,
    },
  });
}
