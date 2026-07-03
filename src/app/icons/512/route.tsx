import { ImageResponse } from "next/og";
import { obtenerConfiguracion } from "@/lib/configuracion";

// Ícono de 512×512 para el manifest de la PWA (sección 3.19): el tamaño
// grande que usan Android/Chrome al agregar el sitio a la pantalla de inicio.
export async function GET() {
  const configuracion = await obtenerConfiguracion();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: configuracion.colorMarca,
          fontSize: 280,
          fontWeight: 700,
          color: "#1c1917",
          fontFamily: "sans-serif",
        }}
      >
        {configuracion.nombreNegocio.charAt(0).toUpperCase()}
      </div>
    ),
    { width: 512, height: 512 }
  );
}
