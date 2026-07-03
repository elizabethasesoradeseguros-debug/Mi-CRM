// Ayuda a validar y dar formato a teléfonos (4.bis-I): guardamos el número
// en formato internacional sin signos (para WhatsApp, ej. "5213312345678")
// y también uno "bonito" para mostrar (ej. "+52 33 1234 5678").

export interface PaisTelefono {
  codigo: string; // lada, sin "+"
  bandera: string;
  nombre: string;
}

export const PAISES_TELEFONO: PaisTelefono[] = [
  { codigo: "52", bandera: "🇲🇽", nombre: "México" },
  { codigo: "1", bandera: "🇺🇸", nombre: "Estados Unidos" },
  { codigo: "34", bandera: "🇪🇸", nombre: "España" },
  { codigo: "57", bandera: "🇨🇴", nombre: "Colombia" },
  { codigo: "54", bandera: "🇦🇷", nombre: "Argentina" },
  { codigo: "51", bandera: "🇵🇪", nombre: "Perú" },
];

export function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

// Arma el número en formato internacional sin signos, listo para WhatsApp.
// Para México antepone "1" después de la lada (52) como hace wa.me con
// números mexicanos de celular.
export function numeroWhatsapp(lada: string, numeroNacional: string): string {
  const digitos = soloDigitos(numeroNacional);
  if (lada === "52") return `521${digitos}`;
  return `${lada}${digitos}`;
}

export function numeroBonito(lada: string, numeroNacional: string): string {
  const digitos = soloDigitos(numeroNacional);
  const grupos = digitos.match(/.{1,2}/g) ?? [digitos];
  return `+${lada} ${grupos.join(" ")}`;
}

export function telefonoValido(numeroNacional: string): boolean {
  const digitos = soloDigitos(numeroNacional);
  return digitos.length >= 8 && digitos.length <= 12;
}
