import type { Rol } from "@/lib/constantes";

// Tour guiado de primer uso (sección 3.10): pasos con coach-marks, resaltando
// el elemento real de la pantalla que tenga data-tour="<selector>". Lenguaje
// 100% de venta, nunca técnico. Adaptado al rol — ver PASOS_ADMIN/VENDEDOR.
export interface PasoTour {
  selector: string;
  titulo: string;
  texto: string;
}

const PASOS_COMUNES: PasoTour[] = [
  { selector: "menu", titulo: "Tu menú", texto: "Este es tu menú — aquí está todo lo que necesitas para vender." },
  { selector: "seguimiento-nav", titulo: "Hoy te toca", texto: "Aquí ves a quién te toca contactar hoy. Ábrelo cada mañana antes que nada." },
  { selector: "buscador", titulo: "Buscador", texto: "Este buscador encuentra cualquier cliente, teléfono o nota al instante." },
  { selector: "boton-nuevo", titulo: "+ Nuevo", texto: "Con \"+ Nuevo\" agregas un cliente en segundos." },
  { selector: "clientes-nav", titulo: "Clientes", texto: "Al hacer clic en el nombre de un cliente, en cualquier lista, ves todo su expediente completo." },
  { selector: "tema", titulo: "Tema", texto: "Aquí cambias el tema — claro, oscuro o automático, como prefieras." },
  { selector: "ayuda", titulo: "Ayuda", texto: "Y aquí, el botón Ayuda: puedes volver a ver este tutorial cuando quieras." },
];

const PASOS_ADMIN: PasoTour[] = [
  { selector: "admin-nav", titulo: "Panel admin", texto: "Aquí está tu Panel admin: da de alta a tu equipo, revisa su actividad y respalda tu base." },
  { selector: "equipo-nav", titulo: "Equipo", texto: "Aquí ves las metas y el avance de todo tu equipo, con semáforo." },
];

const PASOS_VENDEDOR: PasoTour[] = [
  { selector: "embudo-nav", titulo: "Embudo", texto: "Aquí está tu embudo: arrastra a cada cliente conforme va avanzando en la venta." },
];

export function obtenerPasosTour(rol: Rol): PasoTour[] {
  const extra = rol === "ADMIN" ? PASOS_ADMIN : PASOS_VENDEDOR;
  return [...PASOS_COMUNES, ...extra];
}
