import { z } from "zod";
import { ESTATUS_PAGO } from "@/lib/constantes";

export const esquemaPago = z.object({
  clienteId: z.string().trim().min(1, "Elige un cliente."),
  monto: z.coerce.number().positive("El monto debe ser mayor a cero."),
  metodoId: z.string().trim().min(1, "Elige un método de pago."),
  estatus: z.enum(ESTATUS_PAGO).default("PENDIENTE"),
  concepto: z.string().trim().optional().or(z.literal("")),
  fechaPago: z.string().trim().optional().or(z.literal("")),
  fechaVencimiento: z.string().trim().optional().or(z.literal("")),
});

export type EntradaPago = z.infer<typeof esquemaPago>;
