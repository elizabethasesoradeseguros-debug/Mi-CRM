import { NextResponse } from "next/server";
import { conectarGoogleConCodigo } from "@/lib/google/calendar";
import { registrarAuditoria } from "@/lib/auditoria";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const usuarioId = url.searchParams.get("state");
  const origen = url.origin;

  if (!code || !usuarioId) {
    return NextResponse.redirect(new URL("/perfil?google=error", origen));
  }

  try {
    await conectarGoogleConCodigo(usuarioId, code);
    await registrarAuditoria({
      usuarioId,
      accion: "edito",
      entidadTipo: "GoogleConexion",
      detalle: "Conectó su Google Calendar",
    });
    return NextResponse.redirect(new URL("/perfil?google=conectado", origen));
  } catch (error) {
    console.error("Error conectando Google Calendar:", error);
    return NextResponse.redirect(new URL("/perfil?google=error", origen));
  }
}
