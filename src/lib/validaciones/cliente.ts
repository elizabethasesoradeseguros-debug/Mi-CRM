import { z } from "zod";
import { TEMPERATURAS } from "@/lib/constantes";

// Validación de entrada del formulario de cliente (4.bis-I: TODA entrada se
// valida en el servidor con Zod, nunca solo en el navegador).
export const esquemaCliente = z.object({
  nombreCompleto: z
    .string()
    .trim()
    .min(2, "Escribe el nombre completo del cliente."),
  ladaTelefono: z.string().trim().min(1, "Elige la lada."),
  telefonoNacional: z
    .string()
    .trim()
    .min(8, "El teléfono debe tener al menos 8 dígitos.")
    .max(15, "Ese teléfono parece muy largo, revísalo."),
  correo: z
    .string()
    .trim()
    .toLowerCase()
    .email("Ese correo no se ve válido.")
    .optional()
    .or(z.literal("")),
  puestoCargo: z.string().trim().optional().or(z.literal("")),

  origenCanal: z.string().trim().min(1).default("Manual"),
  etapaId: z.string().trim().optional().or(z.literal("")),
  valorEstimado: z.coerce.number().min(0, "El valor no puede ser negativo.").default(0),
  temperatura: z.enum(TEMPERATURAS).default("TIBIO"),
  objecionPrincipal: z.string().trim().optional().or(z.literal("")),
  proximaAccion: z.string().trim().optional().or(z.literal("")),
  proximaAccionFecha: z.string().trim().optional().or(z.literal("")),

  tipoPoliza: z.string().trim().optional().or(z.literal("")),
  beneficiarios: z.string().trim().optional().or(z.literal("")),
  fechaCumpleanos: z.string().trim().optional().or(z.literal("")),
  fechaRenovacion: z.string().trim().optional().or(z.literal("")),
  presupuesto: z.coerce.number().min(0).optional().or(z.literal("")),
  vehiculoModelo: z.string().trim().optional().or(z.literal("")),
  documentosRecibidos: z.string().trim().optional().or(z.literal("")),
  zonaUbicacion: z.string().trim().optional().or(z.literal("")),
  deteccionNecesidades: z.string().trim().optional().or(z.literal("")),
  notasGenerales: z.string().trim().optional().or(z.literal("")),

  empresaNombre: z.string().trim().optional().or(z.literal("")),
  empresaGiro: z.string().trim().optional().or(z.literal("")),
  empresaSitioWeb: z.string().trim().optional().or(z.literal("")),
  empresaDireccion: z.string().trim().optional().or(z.literal("")),
  empresaTamano: z.string().trim().optional().or(z.literal("")),
  empresaRfc: z.string().trim().optional().or(z.literal("")),
  empresaNotas: z.string().trim().optional().or(z.literal("")),

  vendedorId: z.string().trim().optional().or(z.literal("")),
});

export type EntradaCliente = z.infer<typeof esquemaCliente>;
