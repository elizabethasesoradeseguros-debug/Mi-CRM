import { ImageResponse } from "next/og";
import { obtenerConfiguracion } from "@/lib/configuracion";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Agenda tu cita";

// Imagen de previsualización de marca para WhatsApp/Facebook/Instagram
// (función 9): que la liga se vea como tarjeta profesional, no pelona.
export default async function Imagen() {
  const configuracion = await obtenerConfiguracion();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#1c1917",
          backgroundImage: `radial-gradient(circle at 25% 25%, ${configuracion.colorMarca}33, transparent 55%)`,
        }}
      >
        <div
          style={{
            display: "flex",
            width: 140,
            height: 140,
            borderRadius: 32,
            backgroundColor: configuracion.colorMarca,
            alignItems: "center",
            justifyContent: "center",
            fontSize: 72,
            fontWeight: 700,
            color: "#1c1917",
            marginBottom: 36,
          }}
        >
          {configuracion.nombreNegocio.charAt(0).toUpperCase()}
        </div>
        <div style={{ display: "flex", fontSize: 56, fontWeight: 700, color: "#faf9f7" }}>
          {configuracion.nombreNegocio}
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#d6d3d1", marginTop: 12 }}>
          {configuracion.giroIndustria} · Agenda tu cita aquí
        </div>
      </div>
    ),
    { ...size }
  );
}
