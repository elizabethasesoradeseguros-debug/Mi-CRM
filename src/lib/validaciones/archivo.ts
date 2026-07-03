export const TIPOS_ARCHIVO_PERMITIDOS = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/jpg",
] as const;

export const TAMANO_MAXIMO_BYTES = 5 * 1024 * 1024; // 5 MB (ver 4.bis-G)

export function archivoValido(tipoMime: string, tamanoBytes: number): string | null {
  if (!TIPOS_ARCHIVO_PERMITIDOS.includes(tipoMime as (typeof TIPOS_ARCHIVO_PERMITIDOS)[number])) {
    return "Solo se aceptan archivos PDF, JPG o PNG.";
  }
  if (tamanoBytes > TAMANO_MAXIMO_BYTES) {
    return "El archivo pesa demasiado (máximo 5 MB).";
  }
  return null;
}
