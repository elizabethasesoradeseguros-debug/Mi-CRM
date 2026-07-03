import type { Tema, Densidad } from "@/lib/constantes";
import { TEMAS, DENSIDADES } from "@/lib/constantes";

export const COOKIE_TEMA = "tema";
export const COOKIE_DENSIDAD = "densidad";

export function esTemaValido(valor: string | undefined): valor is Tema {
  return !!valor && (TEMAS as readonly string[]).includes(valor);
}

export function esDensidadValida(valor: string | undefined): valor is Densidad {
  return !!valor && (DENSIDADES as readonly string[]).includes(valor);
}
