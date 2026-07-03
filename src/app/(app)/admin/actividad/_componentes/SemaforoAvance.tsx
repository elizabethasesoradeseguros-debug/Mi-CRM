import { Insignia } from "@/components/ui/Insignia";
import type { Semaforo } from "@/lib/metas";

const TONE: Record<Semaforo, "exito" | "advertencia" | "peligro"> = {
  verde: "exito",
  ambar: "advertencia",
  rojo: "peligro",
};

const EMOJI: Record<Semaforo, string> = {
  verde: "🟢",
  ambar: "🟡",
  rojo: "🔴",
};

export function SemaforoAvance({ porcentaje, semaforo }: { porcentaje: number | null; semaforo: Semaforo | null }) {
  if (porcentaje === null || semaforo === null) {
    return <Insignia tone="neutral">Sin meta asignada</Insignia>;
  }
  return (
    <Insignia tone={TONE[semaforo]}>
      {EMOJI[semaforo]} {porcentaje}% de la meta
    </Insignia>
  );
}
