import { ImageResponse } from "next/og";
import { obtenerConfiguracion } from "@/lib/configuracion";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

// Favicon de marca (sección 3.19): usa el color y la inicial del negocio,
// nunca el ícono genérico de Next.js.
export default async function Icono() {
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
          borderRadius: 7,
          fontSize: 20,
          fontWeight: 700,
          color: "#1c1917",
          fontFamily: "sans-serif",
        }}
      >
        {configuracion.nombreNegocio.charAt(0).toUpperCase()}
      </div>
    ),
    { ...size }
  );
}
