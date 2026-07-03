import { ImageResponse } from "next/og";
import { obtenerConfiguracion } from "@/lib/configuracion";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// Ícono para "Agregar a la pantalla de inicio" en iPhone/iPad (sección
// 3.19: PWA básica instalable).
export default async function IconoApple() {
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
          fontSize: 96,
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
