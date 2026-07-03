import "server-only";
import { prisma } from "@/lib/prisma";
import { generarConIA, iaDisponible } from "@/lib/ia/cliente";
import { formatoMoneda } from "@/lib/moneda";
import { formatoHumano, formatoFechaCorta, diasDesde, addDays } from "@/lib/fechas";
import { TEMPERATURA_INFO, TEMPERATURAS, type Temperatura } from "@/lib/constantes";
import { sustituirVariables } from "@/lib/mensajeria";

// El copiloto de ventas (función 12): 5 acciones concretas sobre un cliente.
// SIEMPRE degrada con elegancia — si no hay ANTHROPIC_API_KEY o la llamada
// falla/tarda, cada función cae a su propia plantilla local inteligente.
// Nunca truncamos, nunca mostramos error rojo, nunca pantalla en blanco.

export type FuenteRespuestaIA = "ia" | "plantilla";

export interface ClienteParaIA {
  id: string;
  nombreCompleto: string;
  telefono: string;
  correo: string | null;
  etapaNombre: string | null;
  temperatura: Temperatura;
  objecionPrincipal: string | null;
  valorEstimado: number;
  proximaAccion: string | null;
  proximaAccionFecha: Date | null;
  fechaUltimoContacto: Date | null;
  notasGenerales: string | null;
  empresaNombre: string | null;
  vendedorNombre: string;
  moneda: string;
  interaccionesRecientes: { tipo: string; descripcion: string; fecha: Date }[];
}

function primerNombre(nombreCompleto: string): string {
  return nombreCompleto.split(" ")[0];
}

function contextoCliente(c: ClienteParaIA): string {
  const lineas = [
    `Nombre: ${c.nombreCompleto}`,
    `Etapa del embudo: ${c.etapaNombre ?? "sin etapa"}`,
    `Temperatura actual: ${TEMPERATURA_INFO[c.temperatura].etiqueta}`,
    `Valor estimado: ${formatoMoneda(c.valorEstimado, c.moneda)}`,
    `Objeción registrada: ${c.objecionPrincipal ?? "ninguna"}`,
    `Empresa: ${c.empresaNombre ?? "no aplica"}`,
    `Vendedor a cargo: ${c.vendedorNombre}`,
    `Último contacto: ${c.fechaUltimoContacto ? formatoHumano(c.fechaUltimoContacto) : "sin contacto todavía"}`,
    `Próxima acción registrada: ${c.proximaAccion ?? "ninguna"}${c.proximaAccionFecha ? ` (${formatoFechaCorta(c.proximaAccionFecha)})` : ""}`,
    `Notas generales: ${c.notasGenerales ?? "sin notas"}`,
  ];
  if (c.interaccionesRecientes.length > 0) {
    lineas.push("Últimas interacciones:");
    for (const i of c.interaccionesRecientes) {
      lineas.push(`- (${formatoHumano(i.fecha)}) ${i.tipo}: ${i.descripcion}`);
    }
  }
  return lineas.join("\n");
}

// ---------------------------------------------------------------------------
// a) Redacta el mensaje que cierra
// ---------------------------------------------------------------------------

export interface ResultadoMensaje {
  asunto: string | null;
  cuerpo: string;
  fuente: FuenteRespuestaIA;
}

export async function redactarMensaje(
  cliente: ClienteParaIA,
  canal: "WHATSAPP" | "CORREO"
): Promise<ResultadoMensaje> {
  if (iaDisponible()) {
    const promptSistema =
      "Eres el copiloto de ventas de un asesor de seguros y planes financieros en México. " +
      "Escribes en español mexicano, cálido y directo, nunca robótico, máximo 1-2 emojis. " +
      "Nunca inventes datos que no te den. El mensaje debe ayudar a mover al cliente a la siguiente etapa " +
      "y, si hay una objeción registrada, atenderla con tacto.";
    const promptUsuario =
      `Canal: ${canal === "WHATSAPP" ? "WhatsApp (corto, informal, va directo al grano)" : "Correo (con saludo y despedida breve)"}.\n\n` +
      contextoCliente(cliente) +
      (canal === "CORREO"
        ? '\n\nResponde en dos líneas: la primera "Asunto: <asunto corto>" y luego el cuerpo del correo.'
        : "\n\nResponde solo con el texto del mensaje de WhatsApp, sin explicaciones extra.");

    const texto = await generarConIA(promptSistema, promptUsuario);
    if (texto) {
      if (canal === "CORREO") {
        const coincidencia = texto.match(/^Asunto:\s*(.+)\n+([\s\S]+)$/i);
        if (coincidencia) {
          return { asunto: coincidencia[1].trim(), cuerpo: coincidencia[2].trim(), fuente: "ia" };
        }
      }
      return { asunto: null, cuerpo: texto, fuente: "ia" };
    }
  }

  // Plantilla local inteligente (sin llave, o si la API falló).
  const nombre = primerNombre(cliente.nombreCompleto);
  const etapa = cliente.etapaNombre ?? "tu proceso";
  let cuerpo: string;
  if (cliente.objecionPrincipal) {
    cuerpo = `Hola ${nombre}, soy ${cliente.vendedorNombre}. Sé que mencionaste "${cliente.objecionPrincipal}" — quiero ayudarte a resolver justo eso para seguir con ${etapa}. ¿Tienes unos minutos hoy?`;
  } else {
    cuerpo = `Hola ${nombre} 👋 Soy ${cliente.vendedorNombre}. Te escribo para seguir con ${etapa}. ¿Seguimos platicando esta semana?`;
  }
  if (canal === "CORREO") {
    return {
      asunto: `Seguimos con ${etapa}, ${nombre}`,
      cuerpo: `Hola ${nombre},\n\n${cuerpo}\n\nQuedo al pendiente,\n${cliente.vendedorNombre}`,
      fuente: "plantilla",
    };
  }
  return { asunto: null, cuerpo, fuente: "plantilla" };
}

// ---------------------------------------------------------------------------
// b) Clasifica la temperatura del cliente
// ---------------------------------------------------------------------------

export interface ResultadoTemperatura {
  temperatura: Temperatura;
  frase: string;
  fuente: FuenteRespuestaIA;
}

export async function clasificarTemperatura(cliente: ClienteParaIA): Promise<ResultadoTemperatura> {
  if (iaDisponible()) {
    const promptSistema =
      "Clasificas qué tan caliente está un prospecto de ventas de seguros, según su expediente. " +
      "Responde SOLO en este formato exacto, sin nada más:\n" +
      "TEMPERATURA: <CALIENTE|TIBIO|FRIO>\nFRASE: <una frase corta en español explicando por qué>";
    const texto = await generarConIA(promptSistema, contextoCliente(cliente));
    if (texto) {
      const temperaturaCoincidencia = texto.match(/TEMPERATURA:\s*(CALIENTE|TIBIO|FRIO)/i);
      const fraseCoincidencia = texto.match(/FRASE:\s*(.+)/i);
      const temperaturaTexto = temperaturaCoincidencia?.[1]?.toUpperCase();
      if (temperaturaTexto && TEMPERATURAS.includes(temperaturaTexto as Temperatura) && fraseCoincidencia) {
        return { temperatura: temperaturaTexto as Temperatura, frase: fraseCoincidencia[1].trim(), fuente: "ia" };
      }
    }
  }

  // Heurística local: días desde el último contacto + si hay objeción pendiente.
  const dias = diasDesde(cliente.fechaUltimoContacto);
  if (dias === null || dias > 5) {
    return {
      temperatura: "FRIO",
      frase: "Sin contacto reciente — hay que retomarlo antes de que se enfríe más.",
      fuente: "plantilla",
    };
  }
  if (cliente.objecionPrincipal) {
    return {
      temperatura: "TIBIO",
      frase: `Tiene una objeción sin resolver ("${cliente.objecionPrincipal}") — está interesado pero dudando.`,
      fuente: "plantilla",
    };
  }
  if (dias <= 2) {
    return {
      temperatura: "CALIENTE",
      frase: "Contacto reciente y sin objeciones pendientes — buen momento para avanzar.",
      fuente: "plantilla",
    };
  }
  return { temperatura: "TIBIO", frase: "Contacto reciente pero sin urgencia clara todavía.", fuente: "plantilla" };
}

// ---------------------------------------------------------------------------
// c) Sugiere la próxima acción
// ---------------------------------------------------------------------------

export interface ResultadoProximaAccion {
  accion: string;
  fecha: Date;
  fuente: FuenteRespuestaIA;
}

export async function sugerirProximaAccion(cliente: ClienteParaIA): Promise<ResultadoProximaAccion> {
  if (iaDisponible()) {
    const promptSistema =
      "Sugieres la siguiente acción concreta que un asesor de seguros debe tomar con un cliente. " +
      "Responde SOLO en este formato exacto, sin nada más:\n" +
      "ACCION: <texto corto y concreto, en español, que empiece con un verbo>\nDIAS: <número entero de días a partir de hoy, entre 0 y 14>";
    const texto = await generarConIA(promptSistema, contextoCliente(cliente));
    if (texto) {
      const accionCoincidencia = texto.match(/ACCION:\s*(.+)/i);
      const diasCoincidencia = texto.match(/DIAS:\s*(\d+)/i);
      if (accionCoincidencia) {
        const dias = diasCoincidencia ? Math.min(14, Math.max(0, Number(diasCoincidencia[1]))) : 1;
        return { accion: accionCoincidencia[1].trim(), fecha: addDays(new Date(), dias), fuente: "ia" };
      }
    }
  }

  const nombre = primerNombre(cliente.nombreCompleto);
  const etapa = cliente.etapaNombre ?? "su proceso";
  const manana = addDays(new Date(), 1);
  if (cliente.objecionPrincipal) {
    return {
      accion: `Llamar a ${nombre} para resolver su objeción: "${cliente.objecionPrincipal}"`,
      fecha: manana,
      fuente: "plantilla",
    };
  }
  if (!cliente.proximaAccion) {
    return { accion: `Contactar a ${nombre} para dar seguimiento a ${etapa}`, fecha: manana, fuente: "plantilla" };
  }
  return { accion: `Confirmar con ${nombre} el siguiente paso de ${etapa}`, fecha: manana, fuente: "plantilla" };
}

// ---------------------------------------------------------------------------
// d) Resume el expediente
// ---------------------------------------------------------------------------

export interface ResultadoResumen {
  resumen: string;
  fuente: FuenteRespuestaIA;
}

export async function resumirExpediente(cliente: ClienteParaIA): Promise<ResultadoResumen> {
  if (iaDisponible()) {
    const promptSistema =
      "Resumes el expediente de un cliente de seguros en 3 a 5 líneas cortas, en español, para que el " +
      "vendedor recuerde rápido dónde va todo. Incluye la objeción y dónde quedó la última conversación si las hay. " +
      "Responde solo con el resumen, sin encabezados ni viñetas.";
    const texto = await generarConIA(promptSistema, contextoCliente(cliente));
    if (texto) return { resumen: texto, fuente: "ia" };
  }

  const lineas: string[] = [];
  lineas.push(
    `${cliente.nombreCompleto} está en "${cliente.etapaNombre ?? "sin etapa"}", temperatura ${TEMPERATURA_INFO[cliente.temperatura].etiqueta.toLowerCase()}.`
  );
  if (cliente.valorEstimado > 0) lineas.push(`Valor estimado: ${formatoMoneda(cliente.valorEstimado, cliente.moneda)}.`);
  if (cliente.objecionPrincipal) lineas.push(`Objeción registrada: "${cliente.objecionPrincipal}".`);
  const ultima = cliente.interaccionesRecientes[0];
  if (ultima) lineas.push(`Última interacción (${formatoHumano(ultima.fecha)}): ${ultima.descripcion}`);
  else lineas.push("Todavía no hay interacciones registradas.");
  if (cliente.proximaAccion) {
    lineas.push(
      `Próxima acción: ${cliente.proximaAccion}${cliente.proximaAccionFecha ? ` (${formatoFechaCorta(cliente.proximaAccionFecha)})` : ""}.`
    );
  }
  return { resumen: lineas.join("\n"), fuente: "plantilla" };
}

// ---------------------------------------------------------------------------
// e) Maneja la objeción
// ---------------------------------------------------------------------------

export interface ResultadoObjecion {
  respuesta: string;
  siguientePaso: string;
  fuente: FuenteRespuestaIA;
}

const MAPA_OBJECION_CATEGORIA: Record<string, string> = {
  "Está caro": "vencer-caro",
  "Lo voy a pensar": "lo-voy-a-pensar",
};

export async function manejarObjecion(cliente: ClienteParaIA, objecionTexto: string): Promise<ResultadoObjecion> {
  if (iaDisponible()) {
    const promptSistema =
      "Ayudas a un asesor de seguros a manejar una objeción de un cliente. " +
      "Responde SOLO en este formato exacto, sin nada más:\n" +
      "RESPUESTA: <lo que el vendedor puede decir o escribir, corto y concreto>\nSIGUIENTE_PASO: <la acción concreta que sigue>";
    const texto = await generarConIA(
      promptSistema,
      `${contextoCliente(cliente)}\n\nObjeción a manejar: "${objecionTexto}"`
    );
    if (texto) {
      const respuestaCoincidencia = texto.match(/RESPUESTA:\s*([\s\S]+?)\n+SIGUIENTE_PASO:/i);
      const pasoCoincidencia = texto.match(/SIGUIENTE_PASO:\s*([\s\S]+)/i);
      if (respuestaCoincidencia && pasoCoincidencia) {
        return { respuesta: respuestaCoincidencia[1].trim(), siguientePaso: pasoCoincidencia[1].trim(), fuente: "ia" };
      }
    }
  }

  // Sin llave: cae a la plantilla por tipo de objeción de la biblioteca de
  // mensajes (función 8) — la misma que usan los botones de mensajería.
  const categoria = MAPA_OBJECION_CATEGORIA[objecionTexto] ?? "general";
  const plantilla = await prisma.plantillaMensaje.findFirst({
    where: { categoria, canal: "WHATSAPP" },
    orderBy: { esFavorita: "desc" },
  });
  const nombre = primerNombre(cliente.nombreCompleto);
  if (plantilla) {
    const respuesta = sustituirVariables(plantilla.cuerpo, {
      nombre,
      empresa: cliente.empresaNombre ?? "",
      etapa: cliente.etapaNombre ?? "",
      valor: formatoMoneda(cliente.valorEstimado, cliente.moneda),
      vendedor: cliente.vendedorNombre,
      objecion: objecionTexto,
    });
    return {
      respuesta,
      siguientePaso: `Contactar a ${nombre} por WhatsApp con esta respuesta y agendar el siguiente paso.`,
      fuente: "plantilla",
    };
  }

  return {
    respuesta: `Entiendo tu punto, ${nombre}. Cuéntame más para ayudarte mejor con "${objecionTexto}".`,
    siguientePaso: `Llamar a ${nombre} para platicar la objeción a detalle.`,
    fuente: "plantilla",
  };
}
