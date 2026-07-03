// Genera una contraseña temporal legible (para alta de usuario y "resetear
// contraseña" del panel admin, ver 4.bis-K). Se muestra una sola vez al
// admin — nunca se guarda en texto plano, solo su hash.
const SIN_AMBIGUOS = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

export function generarContrasenaTemporal(): string {
  let contrasena = "";
  for (let i = 0; i < 10; i++) {
    contrasena += SIN_AMBIGUOS[Math.floor(Math.random() * SIN_AMBIGUOS.length)];
  }
  return contrasena;
}
