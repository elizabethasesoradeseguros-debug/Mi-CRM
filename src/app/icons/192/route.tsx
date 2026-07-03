import { ImageResponse } from "next/og";
import { obtenerConfiguracion } from "@/lib/configuracion";

// Ícono de 192×192 para el manifest de la PWA (sección 3.19): tamaño mínimo
// que exigen los navegadores para considerar el sitio "instalable".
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
          fontSize: 104,
          fontWeight: 700,
          color: "#1c1917",
          fontFamily: "sans-serif",
        }}
      >
        {configuracion.nombreNegocio.charAt(0).toUpperCase()}
      </div>
    ),
    { width: 192, height: 192 }
  );
}
