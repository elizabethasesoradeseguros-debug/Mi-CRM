import type { MetadataRoute } from "next";
import { COLOR_MARCA_DEFAULT } from "@/lib/constantes";

// Manifest para poder "Agregar a la pantalla de inicio" y abrir el CRM como
// app a pantalla completa (sección 3.19: PWA básica instalable).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mi CRM",
    short_name: "CRM",
    description: "Sistema de clientes para vender más y no dejar enfriar a nadie.",
    start_url: "/tablero",
    display: "standalone",
    background_color: "#faf9f7",
    theme_color: COLOR_MARCA_DEFAULT,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
