import { z } from "zod";
import { ROLES } from "@/lib/constantes";

// Validación de alta/edición de usuarios (4.bis-I y sección 10): TODA
// entrada se valida en el servidor con Zod, nunca solo en el navegador.
export const esquemaUsuario = z.object({
  nombre: z.string().trim().min(2, "Escribe el nombre completo."),
  correo: z.string().trim().toLowerCase().email("Ese correo no se ve válido."),
  rol: z.enum(ROLES).default("VENDEDOR"),
  metaMensualMonto: z.coerce.number().min(0).optional().or(z.literal("")),
  metaMensualClientes: z.coerce.number().int().min(0).optional().or(z.literal("")),
  comisionPorcentaje: z.coerce.number().min(0).max(100).optional().or(z.literal("")),
});

export const esquemaCambiarContrasena = z
  .object({
    contrasenaActual: z.string().min(1, "Escribe tu contraseña actual."),
    contrasenaNueva: z.string().min(8, "La contraseña nueva debe tener al menos 8 caracteres."),
    confirmarContrasena: z.string().min(1, "Confirma la contraseña nueva."),
  })
  .refine((datos) => datos.contrasenaNueva === datos.confirmarContrasena, {
    message: "Las contraseñas nuevas no coinciden.",
    path: ["confirmarContrasena"],
  });
