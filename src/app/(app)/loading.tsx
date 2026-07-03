import { Esqueleto, EsqueletoTarjetas, EsqueletoLista } from "@/components/ui/Esqueleto";

// Pantalla de carga compartida por toda la parte privada del CRM (sección
// 3.4: "cargando con skeletons"). Next.js la muestra automáticamente como
// respaldo mientras una pantalla nueva trae sus datos del servidor — nunca
// una pantalla en blanco ni un salto brusco.
export default function Cargando() {
  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <Esqueleto className="h-7 w-48" />
        <Esqueleto className="h-4 w-64" />
      </div>
      <EsqueletoTarjetas tarjetas={3} />
      <EsqueletoLista filas={6} />
    </div>
  );
}
