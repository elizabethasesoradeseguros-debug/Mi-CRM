"use client";

import { Printer } from "lucide-react";
import { Boton } from "@/components/ui/Boton";

export function BotonImprimir() {
  return (
    <Boton
      iconoIzquierda={<Printer className="size-4" />}
      onClick={() => window.print()}
      className="print:hidden"
    >
      Imprimir / Guardar PDF
    </Boton>
  );
}
