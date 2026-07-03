import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { Rol } from "@/lib/constantes";

// Cuántos intentos fallidos de inicio de sesión se permiten antes de
// bloquear temporalmente (protección contra fuerza bruta, ver 4.bis-J).
const MAXIMO_INTENTOS = 5;
const VENTANA_BLOQUEO_MINUTOS = 15;

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        correo: {},
        contrasena: {},
      },
      async authorize(credenciales) {
        const correo = String(credenciales?.correo ?? "")
          .trim()
          .toLowerCase();
        const contrasena = String(credenciales?.contrasena ?? "");
        if (!correo || !contrasena) return null;

        const desde = new Date(Date.now() - VENTANA_BLOQUEO_MINUTOS * 60 * 1000);
        const intentosRecientes = await prisma.intentoLogin.count({
          where: { correo, exitoso: false, creadoEn: { gte: desde } },
        });
        if (intentosRecientes >= MAXIMO_INTENTOS) {
          // No revelamos si el correo existe o no, solo que está bloqueado.
          throw new Error(
            "Demasiados intentos. Espera unos minutos y vuelve a intentar."
          );
        }

        const usuario = await prisma.usuario.findUnique({ where: { correo } });
        const contrasenaValida = usuario
          ? await bcrypt.compare(contrasena, usuario.contrasenaHash)
          : false;

        await prisma.intentoLogin.create({
          data: { correo, exitoso: Boolean(contrasenaValida) },
        });

        if (!usuario || !contrasenaValida || !usuario.activo || usuario.eliminadoEn) {
          return null;
        }

        return {
          id: usuario.id,
          name: usuario.nombre,
          email: usuario.correo,
          rol: usuario.rol as Rol,
          debeCambiarContrasena: usuario.debeCambiarContrasena,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id as string;
        token.rol = (user as { rol: string }).rol;
        token.debeCambiarContrasena = (
          user as { debeCambiarContrasena: boolean }
        ).debeCambiarContrasena;
      }
      // Permite refrescar la sesión activa sin volver a iniciar sesión (p.
      // ej. justo después de cambiar la contraseña obligatoria) llamando a
      // update(...) desde el cliente con next-auth/react.
      if (trigger === "update" && session) {
        const datos = session as { debeCambiarContrasena?: boolean };
        if (typeof datos.debeCambiarContrasena === "boolean") {
          token.debeCambiarContrasena = datos.debeCambiarContrasena;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.rol = token.rol as "ADMIN" | "VENDEDOR" | "LECTOR";
        session.user.debeCambiarContrasena = Boolean(token.debeCambiarContrasena);
      }
      return session;
    },
  },
});
