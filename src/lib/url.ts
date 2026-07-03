import { headers } from "next/headers";

// Arma la URL base (protocolo + dominio) leyendo la petición actual, para
// que las ligas compartibles funcionen igual en localhost y ya publicado,
// sin tener que fijar un dominio a mano.
export async function obtenerUrlBase(): Promise<string> {
  const almacenCabeceras = await headers();
  const host = almacenCabeceras.get("host") ?? "localhost:3000";
  const protocolo = host.startsWith("localhost") || host.startsWith("127.0.0.1") ? "http" : "https";
  return `${protocolo}://${host}`;
}
