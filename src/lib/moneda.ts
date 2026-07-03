// Formatea montos con la moneda del negocio (Configuración → moneda). Por
// defecto MXN mientras no se haya cargado la configuración.
export function formatoMoneda(monto: number, moneda = "MXN"): string {
  return new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: moneda,
    maximumFractionDigits: monto % 1 === 0 ? 0 : 2,
  }).format(monto);
}
