// Arma una cadena de consulta a partir de los parámetros actuales más los
// cambios indicados (función 3.14: filtros/orden/paginación en las listas).
// Los valores null/undefined/"" quitan esa llave; el resto se conserva.
export function conQuery(
  actuales: Record<string, string | undefined>,
  cambios: Record<string, string | number | null | undefined>
): string {
  const combinados: Record<string, string> = {};
  for (const [clave, valor] of Object.entries(actuales)) {
    if (valor) combinados[clave] = valor;
  }
  for (const [clave, valor] of Object.entries(cambios)) {
    if (valor === null || valor === undefined || valor === "") delete combinados[clave];
    else combinados[clave] = String(valor);
  }
  const busqueda = new URLSearchParams(combinados).toString();
  return busqueda ? `?${busqueda}` : "";
}
