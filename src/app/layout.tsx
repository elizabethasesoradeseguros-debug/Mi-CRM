import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";
import { ScriptTema } from "@/components/ScriptTema";
import { Proveedores } from "@/components/Proveedores";
import { COOKIE_TEMA, COOKIE_DENSIDAD, esTemaValido, esDensidadValida } from "@/lib/tema";
import { COLOR_MARCA_DEFAULT } from "@/lib/constantes";
import type { Tema, Densidad } from "@/lib/constantes";
import { obtenerConfiguracion } from "@/lib/configuracion";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// metadataBase resuelve las imágenes de Open Graph/Twitter a una URL
// absoluta. En Vercel se llena sola (VERCEL_URL); si quieres tu propio
// dominio, define NEXT_PUBLIC_SITE_URL en las variables de entorno.
const urlSitio =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(urlSitio),
  title: {
    default: "Mi CRM",
    template: "%s · Mi CRM",
  },
  description: "Sistema de clientes para vender más y no dejar enfriar a nadie.",
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: COLOR_MARCA_DEFAULT,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const almacenCookies = await cookies();
  const temaCookie = almacenCookies.get(COOKIE_TEMA)?.value;
  const tema: Tema = esTemaValido(temaCookie) ? temaCookie : "automatico";
  const claseOscura = tema === "oscuro" ? "dark" : "";
  const densidadCookie = almacenCookies.get(COOKIE_DENSIDAD)?.value;
  const densidad: Densidad = esDensidadValida(densidadCookie) ? densidadCookie : "comoda";
  const configuracion = await obtenerConfiguracion();

  return (
    <html
      lang="es"
      data-tema={tema}
      data-densidad={densidad}
      style={{ ["--marca-runtime" as string]: configuracion.colorMarca }}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased ${claseOscura}`}
    >
      <head>
        <ScriptTema />
      </head>
      <body className="min-h-full flex flex-col">
        <Proveedores>{children}</Proveedores>
      </body>
    </html>
  );
}
