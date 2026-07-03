import { z } from "zod";
import { CANALES_PLANTILLA } from "@/lib/constantes";

export const esquemaPlantilla = z.object({
  nombre: z.string().trim().min(2, "Ponle un nombre a la plantilla."),
  canal: z.enum(CANALES_PLANTILLA),
  categoria: z.string().trim().min(1),
  asunto: z.string().trim().optional().or(z.literal("")),
  cuerpo: z.string().trim().min(5, "Escribe el mensaje."),
});

export type EntradaPlantilla = z.infer<typeof esquemaPlantilla>;
