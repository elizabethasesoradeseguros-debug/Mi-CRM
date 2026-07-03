import { CircleDot, Trophy, XCircle, Archive } from "lucide-react";
import { Insignia } from "@/components/ui/Insignia";

const INFO: Record<string, { texto: string; tone: "marca" | "exito" | "neutral"; icono: typeof Trophy }> = {
  ACTIVO: { texto: "Activo", tone: "marca", icono: CircleDot },
  GANADO: { texto: "Ganado", tone: "exito", icono: Trophy },
  PERDIDO: { texto: "Perdido", tone: "neutral", icono: XCircle },
  ARCHIVADO: { texto: "Archivado", tone: "neutral", icono: Archive },
};

// Badge de estado de cartera: SIEMPRE palabra + ícono + color (3.20).
export function EstadoCarteraBadge({ estado }: { estado: string }) {
  const info = INFO[estado] ?? INFO.ACTIVO;
  const Icono = info.icono;
  return (
    <Insignia tone={info.tone} icono={<Icono className="size-3.5" aria-hidden="true" />}>
      {info.texto}
    </Insignia>
  );
}
