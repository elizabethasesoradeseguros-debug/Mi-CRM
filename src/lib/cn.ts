// Combina clases de Tailwind condicionalmente, ignorando valores falsy.
// Utilidad mínima (sin dependencias externas) usada por todos los componentes.
export function cn(...clases: Array<string | false | null | undefined>): string {
  return clases.filter(Boolean).join(" ");
}
