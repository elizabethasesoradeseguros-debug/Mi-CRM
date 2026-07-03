import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { crearMotivoPerdida, alternarArchivadoMotivoPerdida, crearMetodoPago, alternarArchivadoMetodoPago } from "@/app/acciones/configuracionNegocio";
import { FormularioNegocio } from "./_componentes/FormularioNegocio";
import { GestorEtapas } from "./_componentes/GestorEtapas";
import { GestorListaSimple } from "./_componentes/GestorListaSimple";

export const metadata: Metadata = { title: "Configuración del negocio" };

export default async function PaginaNegocio() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");
  if (sesion.user.rol !== "ADMIN") redirect("/tablero");

  const [configuracion, etapas, motivos, metodos] = await Promise.all([
    obtenerConfiguracion(),
    prisma.etapaEmbudo.findMany({ orderBy: { orden: "asc" } }),
    prisma.motivoPerdida.findMany({ orderBy: { orden: "asc" } }),
    prisma.metodoPago.findMany({ orderBy: { orden: "asc" } }),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/admin" className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver al panel admin
      </Link>

      <div>
        <h1 className="text-2xl font-semibold text-texto">Configuración del negocio</h1>
        <p className="text-texto-suave">Todo en un solo lugar: moneda, horario, metas, etapas, motivos y métodos de pago</p>
      </div>

      <FormularioNegocio
        configuracion={{
          nombreNegocio: configuracion.nombreNegocio,
          giroIndustria: configuracion.giroIndustria,
          colorMarca: configuracion.colorMarca,
          moneda: configuracion.moneda,
          husoHorario: configuracion.husoHorario,
          horarioInicio: configuracion.horarioInicio,
          horarioFin: configuracion.horarioFin,
          duracionCitaMinutos: configuracion.duracionCitaMinutos,
          metaMensualMonto: configuracion.metaMensualMonto,
          metaMensualClientes: configuracion.metaMensualClientes,
          umbralEstancamientoDias: configuracion.umbralEstancamientoDias,
          mensajeWhatsappTipo: configuracion.mensajeWhatsappTipo,
          comisionGlobalPorcentaje: configuracion.comisionGlobalPorcentaje,
          whatsappNegocio: configuracion.whatsappNegocio,
        }}
      />

      <GestorEtapas etapas={etapas} />

      <GestorListaSimple
        titulo="Motivos de pérdida"
        descripcion="La lista que aparece al marcar un cliente como Perdido."
        placeholder="Nuevo motivo…"
        items={motivos.map((m) => ({ id: m.id, texto: m.texto, archivado: m.archivado }))}
        crear={crearMotivoPerdida}
        alternarArchivado={alternarArchivadoMotivoPerdida}
      />

      <GestorListaSimple
        titulo="Métodos de pago"
        descripcion="Las opciones disponibles al registrar un cobro."
        placeholder="Nuevo método…"
        items={metodos.map((m) => ({ id: m.id, texto: m.nombre, archivado: m.archivado }))}
        crear={crearMetodoPago}
        alternarArchivado={alternarArchivadoMetodoPago}
      />
    </div>
  );
}
