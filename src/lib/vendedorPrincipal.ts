import { prisma } from "@/lib/prisma";

// El vendedor que recibe a los interesados de la landing general (no la de
// un vendedor específico). Con "solo yo por ahora" (sección 1), es el admin;
// si más adelante hay equipo, se puede ajustar desde Configuración.
export async function obtenerVendedorPrincipal() {
  const admin = await prisma.usuario.findFirst({
    where: { rol: "ADMIN", activo: true, eliminadoEn: null },
    orderBy: { creadoEn: "asc" },
  });
  if (admin) return admin;

  return prisma.usuario.findFirst({
    where: { activo: true, eliminadoEn: null },
    orderBy: { creadoEn: "asc" },
  });
}
