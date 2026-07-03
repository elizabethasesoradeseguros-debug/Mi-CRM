import type { Rol } from "@/lib/constantes";

// Ampliamos los tipos de NextAuth para que session.user incluya el id y el
// rol real del usuario (se usan en toda la app para permisos).
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      rol: Rol;
      debeCambiarContrasena: boolean;
      name?: string | null;
      email?: string | null;
      image?: string | null;
    };
  }

  interface User {
    rol?: Rol;
    debeCambiarContrasena?: boolean;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    rol: Rol;
    debeCambiarContrasena: boolean;
  }
}
