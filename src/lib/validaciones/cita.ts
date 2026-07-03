import { z } from "zod";

export const esquemaCita = z.object({
  clienteId: z.string().trim().min(1, "Elige un cliente."),
  titulo: z.string().trim().min(2, "Ponle un título a la cita.").default("Llamada de asesoría"),
  fecha: z.string().trim().min(1, "Elige una fecha."),
  hora: z.string().trim().min(1, "Elige una hora."),
  notas: z.string().trim().optional().or(z.literal("")),
});

export type EntradaCita = z.infer<typeof esquemaCita>;
