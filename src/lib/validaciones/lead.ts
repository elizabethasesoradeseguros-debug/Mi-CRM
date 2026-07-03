import { z } from "zod";

// Validación del formulario público (landing y páginas de agenda por
// vendedor). Mientras menos campos, más conversión — solo lo esencial.
export const esquemaLeadPublico = z.object({
  nombreCompleto: z.string().trim().min(2, "Escribe tu nombre."),
  ladaTelefono: z.string().trim().min(1).default("52"),
  telefonoNacional: z
    .string()
    .trim()
    .min(8, "Ese WhatsApp no se ve completo.")
    .max(15, "Ese WhatsApp parece muy largo."),
  correo: z.string().trim().toLowerCase().email().optional().or(z.literal("")),
  vendedorId: z.string().trim().min(1, "Falta el vendedor."),
  fecha: z.string().trim().optional().or(z.literal("")),
  hora: z.string().trim().optional().or(z.literal("")),
  utmCanal: z.string().trim().optional().or(z.literal("")),
  origen: z.string().trim().min(1),
});

export type EntradaLeadPublico = z.infer<typeof esquemaLeadPublico>;
