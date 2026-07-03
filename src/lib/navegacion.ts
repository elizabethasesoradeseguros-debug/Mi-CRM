import {
  LayoutDashboard,
  Users,
  KanbanSquare,
  CalendarDays,
  Wallet,
  ListChecks,
  Trophy,
  XCircle,
  Archive,
  CalendarPlus,
  UserCog,
  Share2,
  Sparkles,
  ShieldCheck,
  MessageSquareText,
  type LucideIcon,
} from "lucide-react";

export interface ItemNavegacion {
  href: string;
  etiqueta: string;
  frase: string;
  icono: LucideIcon;
  acento: string; // clase Tailwind del token de acento (ver globals.css)
  soloAdmin?: boolean;
}

// Una sola fuente de verdad para la navegación (sidebar de escritorio y
// barra inferior de celular), con la identidad propia de cada sección
// (ícono + matiz de acento + frase guía) que pide la sección 3.3.
export const NAVEGACION: ItemNavegacion[] = [
  {
    href: "/tablero",
    etiqueta: "Tablero",
    frase: "¿Vas a cerrar el mes?",
    icono: LayoutDashboard,
    acento: "text-acento-tablero",
  },
  {
    href: "/clientes",
    etiqueta: "Clientes",
    frase: "Todas tus personas en un solo lugar",
    icono: Users,
    acento: "text-acento-clientes",
  },
  {
    href: "/embudo",
    etiqueta: "Embudo",
    frase: "Mueve a cada cliente hacia la venta",
    icono: KanbanSquare,
    acento: "text-acento-embudo",
  },
  {
    href: "/agenda",
    etiqueta: "Agenda",
    frase: "Tus citas, organizadas solas",
    icono: CalendarDays,
    acento: "text-acento-agenda",
  },
  {
    href: "/pagos",
    etiqueta: "Pagos",
    frase: "Lo que cobraste y lo que falta",
    icono: Wallet,
    acento: "text-acento-pagos",
  },
  {
    href: "/seguimiento",
    etiqueta: "Seguimiento",
    frase: "A quién toca contactar hoy",
    icono: ListChecks,
    acento: "text-acento-tareas",
  },
  {
    href: "/completados",
    etiqueta: "Completados",
    frase: "Tu muro de victorias",
    icono: Trophy,
    acento: "text-acento-completados",
  },
  {
    href: "/perdidos",
    etiqueta: "Perdidos",
    frase: "Aprende por qué y reactiva",
    icono: XCircle,
    acento: "text-acento-perdidos",
  },
  {
    href: "/archivados",
    etiqueta: "Archivados",
    frase: "Guardados sin perder nada",
    icono: Archive,
    acento: "text-acento-archivados",
  },
  {
    href: "/paginas-agenda",
    etiqueta: "Páginas de agenda",
    frase: "Tu liga para que te agenden solos",
    icono: CalendarPlus,
    acento: "text-acento-paginas-agenda",
  },
  {
    href: "/equipo",
    etiqueta: "Equipo",
    frase: "Tu gente y sus metas",
    icono: UserCog,
    acento: "text-acento-equipo",
  },
  {
    href: "/plantillas",
    etiqueta: "Mis plantillas",
    frase: "Mensajes que cierran, listos en un clic",
    icono: MessageSquareText,
    acento: "text-acento-tareas",
  },
  {
    href: "/comparte",
    etiqueta: "Comparte y crece",
    frase: "Difunde tu landing y mide qué canal vende",
    icono: Share2,
    acento: "text-acento-comparte",
  },
  {
    href: "/asistente-ia",
    etiqueta: "Asistente IA",
    frase: "Tu copiloto para vender",
    icono: Sparkles,
    acento: "text-acento-ia",
  },
  {
    href: "/admin",
    etiqueta: "Panel admin",
    frase: "Tu equipo, tus datos, tu negocio",
    icono: ShieldCheck,
    acento: "text-acento-admin",
    soloAdmin: true,
  },
];

// Las 4 secciones más usadas para la barra inferior de celular (más el botón
// "+ Nuevo" y el menú "Más" con el resto) — sección 3.5.
export const NAVEGACION_MOVIL_PRINCIPAL = ["/tablero", "/clientes", "/embudo", "/seguimiento"];
