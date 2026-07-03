import { Construction } from "lucide-react";
import { EstadoVacio } from "@/components/ui/EstadoVacio";

// Marcador temporal mientras se construye esta sección por partes (ver el
// plan de construcción). Cada una se reemplaza por la pantalla real en su
// parte correspondiente — ninguna debe quedar así en la entrega final.
export function EnConstruccion({ seccion }: { seccion: string }) {
  return (
    <EstadoVacio
      icono={<Construction />}
      titulo={`${seccion} — en construcción`}
      descripcion="Esta parte del CRM se está armando. Vuelve en un momento."
    />
  );
}
