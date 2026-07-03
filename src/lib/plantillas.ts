// Ayuda a elegir y rellenar plantillas de mensajes (función 8): el vendedor
// elige una (o se le sugiere la mejor), el sistema la rellena con los datos
// del cliente, y se manda en segundos.

export interface VariablesPlantilla {
  [clave: string]: string;
  nombre: string;
  empresa: string;
  etapa: string;
  valor: string;
  vendedor: string;
  objecion: string;
}

export function variablesDeCliente(cliente: {
  nombreCompleto: string;
  valorEstimado: number;
  objecionPrincipal: string | null;
  empresa?: { nombre: string } | null;
  etapa?: { nombre: string } | null;
  vendedor?: { nombre: string } | null;
}): VariablesPlantilla {
  return {
    nombre: cliente.nombreCompleto.split(" ")[0],
    empresa: cliente.empresa?.nombre ?? "",
    etapa: cliente.etapa?.nombre ?? "",
    valor: cliente.valorEstimado ? `$${cliente.valorEstimado.toLocaleString("es-MX")}` : "",
    vendedor: cliente.vendedor?.nombre ?? "",
    objecion: cliente.objecionPrincipal ?? "",
  };
}

const MAPA_OBJECION_CATEGORIA: Record<string, string> = {
  "Está caro": "vencer-caro",
  "Lo voy a pensar": "lo-voy-a-pensar",
};

// Sugiere la categoría de plantilla más útil según dónde va el cliente
// (su objeción registrada pesa más que la etapa).
export function categoriaSugerida(cliente: {
  objecionPrincipal: string | null;
  estadoCartera: string;
}): string {
  if (cliente.objecionPrincipal && MAPA_OBJECION_CATEGORIA[cliente.objecionPrincipal]) {
    return MAPA_OBJECION_CATEGORIA[cliente.objecionPrincipal];
  }
  if (cliente.estadoCartera === "GANADO") return "post-venta";
  return "general";
}
