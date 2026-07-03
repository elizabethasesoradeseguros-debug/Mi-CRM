import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { aCSV } from "@/lib/csv";
import { registrarAuditoria } from "@/lib/auditoria";
import { formatoFechaCorta, formatoHora } from "@/lib/fechas";

// Exportar citas a CSV (4.bis-A: ".csv por cada lista principal"). Respeta
// siempre el aislamiento por vendedor.
export async function GET() {
  const sesion = await auth();
  if (!sesion?.user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const citas = await prisma.cita.findMany({
    where: {
      eliminadoEn: null,
      ...(sesion.user.rol === "VENDEDOR" ? { vendedorId: sesion.user.id } : {}),
    },
    include: { cliente: { select: { nombreCompleto: true } } },
    orderBy: { inicio: "desc" },
  });

  const filas = citas.map((c) => ({
    Titulo: c.titulo,
    Cliente: c.cliente?.nombreCompleto ?? c.nombreInvitado ?? "",
    Fecha: formatoFechaCorta(c.inicio),
    Hora: formatoHora(c.inicio),
    Estado: c.estado,
    Origen: c.origen,
    ConEnlaceMeet: c.googleMeetUrl ? "Sí" : "No",
  }));

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "exporto",
    entidadTipo: "Cita",
    detalle: `Exportó ${filas.length} cita(s) a CSV`,
  });

  return new NextResponse(aCSV(filas), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="citas.csv"`,
    },
  });
}
