import { NextResponse } from "next/server";
import QRCode from "qrcode";

// Código QR descargable (función 9): para volantes, mostrador o eventos.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const texto = url.searchParams.get("texto");
  const nombreArchivo = url.searchParams.get("nombre") ?? "codigo-qr";
  if (!texto) {
    return NextResponse.json({ error: "Falta el texto a codificar." }, { status: 400 });
  }

  const buffer = await QRCode.toBuffer(texto, {
    width: 640,
    margin: 2,
    color: {
      dark: "#1c1917",
      light: "#ffffffff",
    },
  });

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "image/png",
      "Content-Disposition": `attachment; filename="${nombreArchivo}.png"`,
    },
  });
}
