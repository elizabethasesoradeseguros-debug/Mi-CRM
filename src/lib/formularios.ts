// Ayuda para que ningún formulario se vacíe cuando el servidor rechaza un
// envío (sección 3.18: nunca perder lo que la persona ya escribió).
//
// React 19 limpia los campos no controlados de un <form> después de CADA
// llamada a su "action" (incluso si el servidor respondió con un error). La
// solución: cada Server Action de un formulario regresa también los valores
// que se enviaron ("valoresEnviados"), y el componente usa
// `key={claveFormulario(estado)}` en el <form> para que, al recibir un
// estado nuevo, los campos vuelvan a leer su defaultValue actualizado
// (con lo último que la persona escribió) en vez de quedar en blanco.

export function valoresDeFormData(formData: FormData): Record<string, string> {
  const valores: Record<string, string> = {};
  for (const [clave, valor] of formData.entries()) {
    if (typeof valor === "string") valores[clave] = valor;
  }
  return valores;
}

export function claveFormulario(estado: unknown): string {
  try {
    return JSON.stringify(estado);
  } catch {
    return "0";
  }
}
