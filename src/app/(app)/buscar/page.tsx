import { redirect } from "next/navigation";

// El buscador global vive como overlay (Ctrl/Cmd+K o el ícono de lupa en la
// barra superior, ver BuscadorGlobal.tsx) — esta ruta solo existe por si
// alguien guardó la liga vieja como marcador.
export default function PaginaBuscar() {
  redirect("/tablero");
}
