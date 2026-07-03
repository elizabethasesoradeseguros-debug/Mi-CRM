import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { registrarAuditoria } from "@/lib/auditoria";

// Respaldar todo (4.bis-A): descarga TODA la base en un .json completo para
// poder restaurarla después. Nunca incluye contraseñas ni llaves. Los
// archivos adjuntos (binarios) no se incluyen aquí — son demasiado pesados
// para un respaldo de texto; se documenta en la pantalla de Respaldo.
export async function GET() {
  const sesion = await auth();
  if (!sesion?.user || sesion.user.rol !== "ADMIN") {
    return NextResponse.json({ error: "Solo el administrador puede respaldar la base." }, { status: 403 });
  }

  const [
    usuarios,
    configuracionNegocio,
    etapasEmbudo,
    motivosPerdida,
    metodosPago,
    etiquetas,
    empresas,
    clientes,
    clienteEtiquetas,
    citas,
    pagos,
    interacciones,
    plantillas,
  ] = await Promise.all([
    prisma.usuario.findMany({
      select: {
        id: true,
        nombre: true,
        correo: true,
        rol: true,
        activo: true,
        avatarColor: true,
        metaMensualMonto: true,
        metaMensualClientes: true,
        comisionPorcentaje: true,
        ligaAgendaSlug: true,
        creadoEn: true,
      },
    }),
    prisma.configuracionNegocio.findMany(),
    prisma.etapaEmbudo.findMany(),
    prisma.motivoPerdida.findMany(),
    prisma.metodoPago.findMany(),
    prisma.etiqueta.findMany(),
    prisma.empresa.findMany({ where: { eliminadoEn: null } }),
    prisma.cliente.findMany({ where: { eliminadoEn: null } }),
    prisma.clienteEtiqueta.findMany(),
    prisma.cita.findMany({ where: { eliminadoEn: null } }),
    prisma.pago.findMany({ where: { eliminadoEn: null } }),
    prisma.interaccionTimeline.findMany(),
    prisma.plantillaMensaje.findMany(),
  ]);

  const respaldo = {
    version: 1,
    generadoEn: new Date().toISOString(),
    nota: "Los archivos adjuntos no están incluidos en este respaldo. Los usuarios restaurados quedan sin contraseña — usa 'Resetear contraseña' en el panel admin.",
    usuarios,
    configuracionNegocio,
    etapasEmbudo,
    motivosPerdida,
    metodosPago,
    etiquetas,
    empresas,
    clientes,
    clienteEtiquetas,
    citas,
    pagos,
    interacciones,
    plantillas,
  };

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "exporto",
    entidadTipo: "Respaldo",
    detalle: "Descargó el respaldo completo en JSON",
  });

  return new NextResponse(JSON.stringify(respaldo, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="respaldo-crm-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
