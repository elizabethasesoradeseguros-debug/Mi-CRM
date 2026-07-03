import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede } from "@/lib/permisos";

// Sirve el contenido de un archivo subido a un cliente. Los archivos son
// privados: solo el admin o el vendedor dueño del cliente pueden verlos
// (nunca por URL adivinable sin sesión), ver 4.bis-G.
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const sesion = await auth();
  if (!sesion?.user) {
    return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  }

  const archivo = await prisma.archivo.findUnique({
    where: { id },
    include: { cliente: true },
  });
  if (!archivo || archivo.eliminadoEn) {
    return NextResponse.json({ error: "Archivo no encontrado." }, { status: 404 });
  }
  if (!puede(sesion.user, "ver", { vendedorId: archivo.cliente.vendedorId })) {
    return NextResponse.json({ error: "No autorizado." }, { status: 403 });
  }
  if (!archivo.datosBase64) {
    if (archivo.urlExterna) {
      return NextResponse.redirect(archivo.urlExterna);
    }
    return NextResponse.json({ error: "Este archivo no tiene contenido guardado." }, { status: 404 });
  }

  const buffer = Buffer.from(archivo.datosBase64, "base64");
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": archivo.tipoMime,
      "Content-Disposition": `inline; filename="${encodeURIComponent(archivo.nombreArchivo)}"`,
      "Cache-Control": "private, max-age=0, no-store",
    },
  });
}
