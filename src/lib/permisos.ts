import type { Rol } from "@/lib/constantes";

// Autorización central del sistema (ver 4.bis-C del PROMPT-ORIGINAL.md):
// "Crea una función central puede(usuario, acción, recurso) y úsala en TODAS
// las rutas. No repartas la lógica de permisos por todos lados."
//
// Esta función SIEMPRE se llama en el servidor (Server Actions / Route
// Handlers), nunca solo se usa para ocultar botones en el cliente.

export type UsuarioSesion = {
  id: string;
  rol: Rol;
};

export type Accion = "ver" | "crear" | "editar" | "eliminar" | "administrar" | "exportar";

// Un "recurso" opcionalmente trae a quién pertenece (su vendedor dueño). Si
// no se indica dueño, se evalúa el permiso a nivel de acción general.
export type Recurso = {
  vendedorId?: string | null;
};

export function puede(
  usuario: UsuarioSesion | null | undefined,
  accion: Accion,
  recurso?: Recurso
): boolean {
  if (!usuario) return false;

  // El admin puede todo, siempre.
  if (usuario.rol === "ADMIN") return true;

  // Panel de administrador, gestión de usuarios, respaldos y bitácora: solo admin.
  if (accion === "administrar") return false;

  if (usuario.rol === "LECTOR") {
    // Solo lectura: puede ver todo, no puede modificar nada.
    return accion === "ver";
  }

  // VENDEDOR: puede ver/crear/editar/eliminar/exportar solo lo que es suyo.
  if (usuario.rol === "VENDEDOR") {
    if (accion === "exportar") {
      // Un vendedor puede exportar sus propios datos filtrados, nunca la
      // base completa (eso es "administrar" → Respaldar todo).
      return recurso ? recurso.vendedorId === usuario.id : true;
    }
    if (accion === "crear") return true; // el nuevo recurso será suyo
    if (!recurso || recurso.vendedorId === undefined) return true; // acciones sin dueño (p. ej. su propio perfil)
    return recurso.vendedorId === usuario.id;
  }

  return false;
}

// Fragmento de filtro para usar directamente en consultas Prisma: limita los
// resultados a lo que el usuario puede ver, sin tener que repetir la lógica
// de roles en cada pantalla.
export function filtroPorRol(usuario: UsuarioSesion) {
  if (usuario.rol === "ADMIN" || usuario.rol === "LECTOR") return {};
  return { vendedorId: usuario.id };
}

export function esAdmin(usuario: UsuarioSesion | null | undefined): boolean {
  return usuario?.rol === "ADMIN";
}
