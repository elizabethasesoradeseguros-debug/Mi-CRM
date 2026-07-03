import { z } from "zod";

// Validación de "Configuración del negocio en un solo lugar" (sección 10 y
// 3.15): TODA entrada se valida en el servidor con Zod.
export const esquemaConfiguracionNegocio = z.object({
  nombreNegocio: z.string().trim().min(1, "Ponle un nombre a tu negocio."),
  giroIndustria: z.string().trim().min(1, "Escribe tu giro o industria."),
  colorMarca: z
    .string()
    .trim()
    .regex(/^#[0-9a-fA-F]{6}$/, "Usa un color en formato #rrggbb."),
  moneda: z.string().trim().min(3).max(3),
  husoHorario: z.string().trim().min(1, "Elige tu huso horario."),
  horarioInicio: z.string().trim().regex(/^\d{2}:\d{2}$/, "Formato HH:MM."),
  horarioFin: z.string().trim().regex(/^\d{2}:\d{2}$/, "Formato HH:MM."),
  duracionCitaMinutos: z.coerce.number().int().min(5).max(480),
  metaMensualMonto: z.coerce.number().min(0),
  metaMensualClientes: z.coerce.number().int().min(0),
  umbralEstancamientoDias: z.coerce.number().int().min(1).max(90),
  mensajeWhatsappTipo: z.string().trim().optional().or(z.literal("")),
  comisionGlobalPorcentaje: z.coerce.number().min(0).max(100).optional().or(z.literal("")),
  whatsappNegocio: z.string().trim().optional().or(z.literal("")),
});
