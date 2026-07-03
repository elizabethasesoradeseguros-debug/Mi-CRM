// Arma ligas de WhatsApp y correo pre-llenadas (función 8). La biblioteca de
// plantillas completa (por etapa/objeción, con tono de cierre) se construye
// en la Parte 6; por ahora se usa el mensaje tipo del negocio con el nombre
// ya sustituido, para que el botón funcione desde ya.
export function ligaWhatsapp(telefono: string, mensaje: string): string {
  return `https://wa.me/${telefono}?text=${encodeURIComponent(mensaje)}`;
}

export function ligaCorreo(correo: string, asunto: string, cuerpo: string): string {
  return `mailto:${correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(cuerpo)}`;
}

export function sustituirVariables(
  plantilla: string,
  variables: Record<string, string>
): string {
  return plantilla.replace(/\{(\w+)\}/g, (coincidencia, clave) => variables[clave] ?? coincidencia);
}
