// Constantes compartidas por todo el sistema. Se usan como "enums" en vez de
// los enum nativos de Prisma, para que el esquema funcione igual en SQLite
// (desarrollo) y en Postgres (producción) sin cambios — ver prisma/schema.prisma.

export const ROLES = ["ADMIN", "VENDEDOR", "LECTOR"] as const;
export type Rol = (typeof ROLES)[number];

export const NOMBRES_ROL: Record<Rol, string> = {
  ADMIN: "Administrador",
  VENDEDOR: "Vendedor",
  LECTOR: "Solo lectura",
};

export const ESTADOS_CARTERA = ["ACTIVO", "GANADO", "PERDIDO", "ARCHIVADO"] as const;
export type EstadoCartera = (typeof ESTADOS_CARTERA)[number];

export const TEMPERATURAS = ["CALIENTE", "TIBIO", "FRIO"] as const;
export type Temperatura = (typeof TEMPERATURAS)[number];

export const TEMPERATURA_INFO: Record<
  Temperatura,
  { emoji: string; etiqueta: string; color: string }
> = {
  CALIENTE: { emoji: "🔥", etiqueta: "Caliente", color: "#ef4444" },
  TIBIO: { emoji: "🟡", etiqueta: "Tibio", color: "#eab308" },
  FRIO: { emoji: "🔵", etiqueta: "Frío", color: "#3b82f6" },
};

export const ETAPAS_EMBUDO_DEFAULT = [
  "Nuevo",
  "Contactado",
  "Cita agendada",
  "Propuesta enviada",
] as const;

export const ESTATUS_PAGO = ["PENDIENTE", "PAGADO", "VENCIDO"] as const;
export type EstatusPago = (typeof ESTATUS_PAGO)[number];

export const METODOS_PAGO_DEFAULT = [
  "Transferencia",
  "Tarjeta",
  "Liga de pago (Stripe/Mercado Pago)",
  "Meses sin intereses",
] as const;

export const MOTIVOS_PERDIDA_DEFAULT = [
  "Precio",
  "Se fue con la competencia",
  "No contestó",
  "No era buen momento",
  "No calificaba",
  "Otro",
] as const;

export const OBJECIONES_FRECUENTES = [
  "Está caro",
  "Lo voy a pensar",
  "Tengo que consultarlo con mi pareja/socio",
  "No es buen momento",
] as const;

// Categorías de la biblioteca de plantillas que cierran (función 8).
export const CATEGORIAS_PLANTILLA = [
  { clave: "reactivar-frio", etiqueta: "Reactivar un frío" },
  { clave: "vencer-caro", etiqueta: "Vencer \"está caro\"" },
  { clave: "lo-voy-a-pensar", etiqueta: "Vencer \"lo voy a pensar\"" },
  { clave: "confirmar-cita", etiqueta: "Confirmar cita" },
  { clave: "pago-vencido", etiqueta: "Recuperar pago vencido" },
  { clave: "urgencia", etiqueta: "Cerrar con urgencia/escasez" },
  { clave: "bajar-precio", etiqueta: "Bajar precio sin regalar" },
  { clave: "pedir-si", etiqueta: "Pedir el sí final" },
  { clave: "post-venta", etiqueta: "Post-venta / onboarding" },
  { clave: "referidos", etiqueta: "Pedir referidos" },
  { clave: "general", etiqueta: "General" },
] as const;
export type ClaveCategoriaPlantilla = (typeof CATEGORIAS_PLANTILLA)[number]["clave"];

export const ETIQUETAS_ARCHIVO = [
  "COMPROBANTE",
  "CONTRATO",
  "IDENTIFICACION",
  "COTIZACION",
  "OTRO",
] as const;
export type EtiquetaArchivo = (typeof ETIQUETAS_ARCHIVO)[number];

export const NOMBRES_ETIQUETA_ARCHIVO: Record<EtiquetaArchivo, string> = {
  COMPROBANTE: "Comprobante",
  CONTRATO: "Contrato",
  IDENTIFICACION: "Identificación",
  COTIZACION: "Cotización",
  OTRO: "Otro",
};

export const TIPOS_INTERACCION = [
  "LLAMADA",
  "MENSAJE",
  "CITA",
  "PAGO",
  "CAMBIO_ETAPA",
  "CAMBIO_ESTADO",
  "OBJECION",
  "ARCHIVO",
  "REASIGNACION",
  "NOTA",
] as const;
export type TipoInteraccion = (typeof TIPOS_INTERACCION)[number];

export const ESTADOS_CITA = ["PROGRAMADA", "CONFIRMADA", "COMPLETADA", "CANCELADA"] as const;
export type EstadoCita = (typeof ESTADOS_CITA)[number];

export const CANALES_PLANTILLA = ["WHATSAPP", "CORREO"] as const;
export type CanalPlantilla = (typeof CANALES_PLANTILLA)[number];

export const MONEDAS = [
  { codigo: "MXN", simbolo: "$", nombre: "Peso mexicano" },
  { codigo: "USD", simbolo: "$", nombre: "Dólar estadounidense" },
  { codigo: "EUR", simbolo: "€", nombre: "Euro" },
  { codigo: "COP", simbolo: "$", nombre: "Peso colombiano" },
  { codigo: "ARS", simbolo: "$", nombre: "Peso argentino" },
] as const;

export const TEMAS = ["claro", "oscuro", "automatico"] as const;
export type Tema = (typeof TEMAS)[number];

export const DENSIDADES = ["comoda", "compacta"] as const;
export type Densidad = (typeof DENSIDADES)[number];

// Color de marca por defecto — se sobreescribe con el de ConfiguracionNegocio,
// pero este es el valor de arranque (dorado cálido, ver PROMPT-ORIGINAL.md 1).
export const COLOR_MARCA_DEFAULT = "#e8b763";

export const UMBRAL_LEAD_FRIO_HORAS = 24;
export const UMBRAL_ESTANCAMIENTO_DIAS_DEFAULT = 7;
