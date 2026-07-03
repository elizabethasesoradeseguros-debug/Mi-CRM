import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";
import { aCSV } from "@/lib/csv";
import { registrarAuditoria } from "@/lib/auditoria";
import { formatoFechaCorta } from "@/lib/fechas";

// Exportar clientes a CSV (función 16 y 4.bis-A): nunca incluye contraseñas
// ni datos de otros roles — respeta siempre el aislamiento por vendedor.
export async function GET(request: Request) {
  const sesion = await auth();
  if (!sesion?.user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const url = new URL(request.url);
  const idsParametro = url.searchParams.get("ids");
  const ids = idsParametro ? idsParametro.split(",").filter(Boolean) : undefined;

  const clientes = await prisma.cliente.findMany({
    where: {
      eliminadoEn: null,
      ...filtroPorRol(sesion.user),
      ...(ids ? { id: { in: ids } } : {}),
    },
    include: { empresa: true, etapa: true, vendedor: { select: { nombre: true } } },
    orderBy: { nombreCompleto: "asc" },
  });

  const filas = clientes.map((c) => ({
    Nombre: c.nombreCompleto,
    Telefono: c.telefonoDisplay,
    Correo: c.correo ?? "",
    Empresa: c.empresa?.nombre ?? "",
    Etapa: c.etapa?.nombre ?? "",
    Estado: c.estadoCartera,
    Temperatura: c.temperatura,
    ValorEstimado: c.valorEstimado,
    Objecion: c.objecionPrincipal ?? "",
    ProximaAccion: c.proximaAccion ?? "",
    Vendedor: c.vendedor.nombre,
    Creado: formatoFechaCorta(c.creadoEn),
  }));

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "exporto",
    entidadTipo: "Cliente",
    detalle: `Exportó ${filas.length} cliente(s) a CSV`,
  });

  return new NextResponse(aCSV(filas), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="clientes.csv"`,
    },
  });
}
