import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { MODELO_IA, TIEMPO_LIMITE_IA_MS } from "@/lib/ia/modelo";

// Cliente de Anthropic (función 12): la llave SOLO vive en la variable de
// entorno ANTHROPIC_API_KEY, leída aquí en el servidor — nunca en el
// navegador, nunca en el código, nunca expuesta al cliente.
let clienteAnthropic: Anthropic | null | undefined;

function obtenerCliente(): Anthropic | null {
  if (clienteAnthropic !== undefined) return clienteAnthropic;
  const llave = process.env.ANTHROPIC_API_KEY;
  clienteAnthropic = llave ? new Anthropic({ apiKey: llave }) : null;
  return clienteAnthropic;
}

export function iaDisponible(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

// Pide un texto corto a Claude. Degradación elegante OBLIGATORIA (4.bis y
// función 12): si no hay llave, si la API falla o si tarda más de
// TIEMPO_LIMITE_IA_MS, regresa null en vez de tronar — quien llama a esta
// función SIEMPRE debe caer a una plantilla local en ese caso.
export async function generarConIA(promptSistema: string, promptUsuario: string): Promise<string | null> {
  const cliente = obtenerCliente();
  if (!cliente) return null;

  try {
    const controlador = new AbortController();
    const tiempoFuera = setTimeout(() => controlador.abort(), TIEMPO_LIMITE_IA_MS);

    const respuesta = await cliente.messages.create(
      {
        model: MODELO_IA,
        max_tokens: 600,
        system: promptSistema,
        messages: [{ role: "user", content: promptUsuario }],
      },
      { signal: controlador.signal }
    );
    clearTimeout(tiempoFuera);

    const bloque = respuesta.content.find((b) => b.type === "text");
    const texto = bloque && bloque.type === "text" ? bloque.text.trim() : "";
    return texto || null;
  } catch {
    // Cualquier falla (sin conexión, límite excedido, API caída, timeout):
    // se degrada en silencio a la plantilla local. Nunca se rompe la pantalla.
    return null;
  }
}
