"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { ClienteLink } from "@/components/ClienteLink";
import { ModalSiguienteAccion } from "@/components/ModalSiguienteAccion";
import { TEMPERATURA_INFO } from "@/lib/constantes";
import { formatoMoneda } from "@/lib/moneda";

export interface ClienteFilaSeguimiento {
  id: string;
  nombreCompleto: string;
  temperatura: string;
  valorEstimado: number;
  proximaAccion: string | null;
  vendedor?: { nombre: string };
}

export function FilaClienteSeguimiento({
  cliente,
  moneda,
  mostrarVendedor,
}: {
  cliente: ClienteFilaSeguimiento;
  moneda: string;
  mostrarVendedor?: boolean;
}) {
  const [modalAbierto, setModalAbierto] = useState(false);
  const temperatura = TEMPERATURA_INFO[cliente.temperatura as keyof typeof TEMPERATURA_INFO];

  return (
    <li className="flex flex-wrap items-center gap-3 px-4 py-3">
      <span className="shrink-0 text-lg" title={temperatura.etiqueta}>
        {temperatura.emoji}
      </span>
      <div className="min-w-40 flex-1">
        <ClienteLink id={cliente.id} nombre={cliente.nombreCompleto} />
        <p className="truncate text-sm text-texto-suave">
          {cliente.proximaAccion ?? "Sin acción definida"}
          {mostrarVendedor && cliente.vendedor ? ` · ${cliente.vendedor.nombre}` : ""}
        </p>
      </div>
      <span className="text-sm font-medium text-texto">{formatoMoneda(cliente.valorEstimado, moneda)}</span>
      <button
        type="button"
        onClick={() => setModalAbierto(true)}
        className="area-toque inline-flex items-center gap-1.5 rounded-xl border border-borde-fuerte px-3 py-1.5 text-sm font-medium text-texto hover:bg-borde/40 cursor-pointer"
      >
        <CheckCircle2 className="size-4 text-exito" aria-hidden="true" /> Completar
      </button>
      <ModalSiguienteAccion
        clienteId={cliente.id}
        nombreCliente={cliente.nombreCompleto}
        abierto={modalAbierto}
        onCerrar={() => setModalAbierto(false)}
      />
    </li>
  );
}
