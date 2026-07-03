// Arma un CSV simple (sin librería de paga) a partir de filas de objetos.
export function aCSV(filas: Record<string, string | number | null | undefined>[]): string {
  if (filas.length === 0) return "";
  const columnas = Object.keys(filas[0]);
  const escapar = (valor: unknown) => {
    const texto = String(valor ?? "");
    return /[",\n]/.test(texto) ? `"${texto.replace(/"/g, '""')}"` : texto;
  };
  const encabezado = columnas.map(escapar).join(",");
  const lineas = filas.map((fila) => columnas.map((col) => escapar(fila[col])).join(","));
  return [encabezado, ...lineas].join("\r\n");
}
