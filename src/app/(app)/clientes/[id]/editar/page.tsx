import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { puede } from "@/lib/permisos";
import { actualizarCliente } from "@/app/acciones/clientes";
import { FormularioCliente } from "../../_componentes/FormularioCliente";
import { PAISES_TELEFONO } from "@/lib/telefono";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cliente = await prisma.cliente.findUnique({ where: { id }, select: { nombreCompleto: true } });
  return { title: cliente ? `Editar ${cliente.nombreCompleto}` : "Editar cliente" };
}

function separarTelefono(telefono: string) {
  for (const pais of [...PAISES_TELEFONO].sort((a, b) => b.codigo.length - a.codigo.length)) {
    if (telefono.startsWith(pais.codigo)) {
      let resto = telefono.slice(pais.codigo.length);
      if (pais.codigo === "52" && resto.startsWith("1")) resto = resto.slice(1);
      return { lada: pais.codigo, nacional: resto };
    }
  }
  return { lada: "52", nacional: telefono };
}

function aFechaInput(fecha: Date | null): string {
  return fecha ? fecha.toISOString().slice(0, 10) : "";
}

export default async function PaginaEditarCliente({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const [cliente, etapas, vendedores] = await Promise.all([
    prisma.cliente.findUnique({ where: { id }, include: { empresa: true } }),
    prisma.etapaEmbudo.findMany({ where: { archivada: false }, orderBy: { orden: "asc" }, select: { id: true, nombre: true } }),
    sesion.user.rol === "ADMIN"
      ? prisma.usuario.findMany({ where: { activo: true, eliminadoEn: null }, orderBy: { nombre: "asc" }, select: { id: true, nombre: true } })
      : Promise.resolve(undefined),
  ]);

  if (!cliente || cliente.eliminadoEn) notFound();
  if (!puede(sesion.user, "editar", { vendedorId: cliente.vendedorId })) {
    redirect(`/clientes/${id}`);
  }

  const { lada, nacional } = separarTelefono(cliente.telefono);
  const accionConId = actualizarCliente.bind(null, cliente.id);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link href={`/clientes/${id}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-texto-suave hover:text-texto">
        <ArrowLeft className="size-4" aria-hidden="true" /> Volver a la ficha
      </Link>
      <div>
        <h1 className="text-2xl font-semibold text-texto">Editar a {cliente.nombreCompleto}</h1>
      </div>

      <FormularioCliente
        accion={accionConId}
        etapas={etapas}
        vendedores={vendedores}
        textoBoton="Guardar cambios"
        claveBorrador={`cliente-editar-${cliente.id}`}
        valoresIniciales={{
          nombreCompleto: cliente.nombreCompleto,
          ladaTelefono: lada,
          telefonoNacional: nacional,
          correo: cliente.correo ?? undefined,
          puestoCargo: cliente.puestoCargo ?? undefined,
          origenCanal: cliente.origenCanal,
          etapaId: cliente.etapaId ?? undefined,
          valorEstimado: cliente.valorEstimado,
          temperatura: cliente.temperatura,
          objecionPrincipal: cliente.objecionPrincipal ?? undefined,
          proximaAccion: cliente.proximaAccion ?? undefined,
          proximaAccionFecha: aFechaInput(cliente.proximaAccionFecha),
          tipoPoliza: cliente.tipoPoliza ?? undefined,
          beneficiarios: cliente.beneficiarios ?? undefined,
          fechaCumpleanos: aFechaInput(cliente.fechaCumpleanos),
          fechaRenovacion: aFechaInput(cliente.fechaRenovacion),
          presupuesto: cliente.presupuesto,
          vehiculoModelo: cliente.vehiculoModelo ?? undefined,
          documentosRecibidos: cliente.documentosRecibidos ?? undefined,
          zonaUbicacion: cliente.zonaUbicacion ?? undefined,
          deteccionNecesidades: cliente.deteccionNecesidades ?? undefined,
          notasGenerales: cliente.notasGenerales ?? undefined,
          empresaNombre: cliente.empresa?.nombre,
          empresaGiro: cliente.empresa?.giroIndustria ?? undefined,
          empresaSitioWeb: cliente.empresa?.sitioWebORedes ?? undefined,
          empresaDireccion: cliente.empresa?.direccion ?? undefined,
          empresaTamano: cliente.empresa?.tamanoEmpleados ?? undefined,
          empresaRfc: cliente.empresa?.rfc ?? undefined,
          empresaNotas: cliente.empresa?.notas ?? undefined,
          vendedorId: cliente.vendedorId,
        }}
      />
    </div>
  );
}
