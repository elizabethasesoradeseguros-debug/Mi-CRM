import { auth } from "@/auth";
import { NextResponse } from "next/server";

// En Next.js 16 el archivo "middleware.ts" se renombró a "proxy.ts" (corre
// siempre en Node.js, ver node_modules/next/dist/docs/01-app/02-guides/
// upgrading/version-16.md). Como el proyecto usa "src/app", este archivo
// debe vivir en "src/proxy.ts" (al mismo nivel que "app") para que Next.js
// lo reconozca — en la raíz del repo NUNCA se ejecuta (lo confirmamos con
// pruebas: ni un solo log salía, ni con archivo ni con consola, para
// ninguna ruta). Aquí protegemos las pantallas del CRM: si no hay sesión,
// se manda a /login. La landing pública, el login y las páginas de agenda
// por vendedor quedan abiertas para cualquier visitante.
// IMPORTANTE: esto es solo para la experiencia (evitar pantallas rotas). La
// autorización real y definitiva se vuelve a validar en cada Server Action /
// ruta con puede() (ver src/lib/permisos.ts) — nunca confiamos solo en esto.

// "/agendar/[slug]" (con "r") es la liga pública para que un interesado
// agende con un vendedor. "/agenda" (sin "r") es la sección privada del CRM
// donde el equipo ve su calendario — a propósito son palabras distintas para
// que nunca se confundan aquí ni en el resto del código.
const RUTAS_PUBLICAS = ["/", "/login", "/registro-inicial"];
const PREFIJOS_PUBLICOS = ["/agendar/", "/api/auth", "/api/publico"];

function esRutaPublica(pathname: string): boolean {
  if (RUTAS_PUBLICAS.includes(pathname)) return true;
  return PREFIJOS_PUBLICOS.some((prefijo) => pathname.startsWith(prefijo));
}

export default auth((req) => {
  const { pathname } = req.nextUrl;

  if (esRutaPublica(pathname)) return NextResponse.next();

  if (!req.auth) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("desde", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith("/admin") && req.auth.user?.rol !== "ADMIN") {
    return NextResponse.redirect(new URL("/tablero", req.nextUrl.origin));
  }

  // Contraseña temporal (4.bis-K): mientras no la cambie, no entra a nada
  // más del CRM — evita que ande usando la contraseña que le dieron.
  if (req.auth.user?.debeCambiarContrasena && pathname !== "/cambiar-contrasena") {
    return NextResponse.redirect(new URL("/cambiar-contrasena", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|icon.png|apple-icon.png|opengraph-image|twitter-image|robots.txt|sitemap.xml).*)"],
};
