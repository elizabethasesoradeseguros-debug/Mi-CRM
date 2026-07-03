"use server";

// Buscador global (función 15): una sola barra que encuentra clientes,
// empresas, teléfonos, correos, notas, citas, pagos y etiquetas/objeciones.
// Respeta permisos por rol y excluye la Papelera. Insensible a mayúsculas y,
// dentro de lo razonable, a acentos ("jose" encuentra "José") — SQLite no
// trae una colación que ignore acentos, así que se hace una segunda pasada
// en el servidor (no en el navegador) sobre un lote acotado de candidatos.

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";

const LOTE_CANDIDATOS = 400;
const TOPE_POR_GRUPO = 6;

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

export interface ResultadoBusqueda {
  id: string;
  titulo: string;
  subtitulo: string;
  href: string;
}

export interface GrupoResultados {
  tipo: "clientes" | "citas" | "pagos" | "notas";
  etiqueta: string;
  resultados: ResultadoBusqueda[];
}

export async function buscarGlobal(consulta: string): Promise<GrupoResultados[]> {
  const sesion = await auth();
  if (!sesion?.user) return [];

  const termino = consulta.trim();
  if (termino.length < 2) return [];
  const terminoNormalizado = normalizar(termino);
  const filtroRol = filtroPorRol(sesion.user);

  const [clientesCandidatos, citasCandidatas, pagosCandidatos, notasCandidatas] = await Promise.all([
    prisma.cliente.findMany({
      where: { eliminadoEn: null, ...filtroRol },
      include: { empresa: true, etiquetas: { include: { etiqueta: true } } },
      orderBy: { actualizadoEn: "desc" },
      take: LOTE_CANDIDATOS,
    }),
    prisma.cita.findMany({
      where: { eliminadoEn: null, ...filtroRol },
      include: { cliente: { select: { id: true, nombreCompleto: true } } },
      orderBy: { inicio: "desc" },
      take: LOTE_CANDIDATOS,
    }),
    prisma.pago.findMany({
      where: { eliminadoEn: null, cliente: filtroRol },
      include: { cliente: { select: { id: true, nombreCompleto: true } } },
      orderBy: { creadoEn: "desc" },
      take: LOTE_CANDIDATOS,
    }),
    prisma.interaccionTimeline.findMany({
      where: { cliente: { eliminadoEn: null, ...filtroRol } },
      include: { cliente: { select: { id: true, nombreCompleto: true } } },
      orderBy: { fecha: "desc" },
      take: LOTE_CANDIDATOS,
    }),
  ]);

  const coincide = (...campos: (string | null | undefined)[]) =>
    campos.some((campo) => campo && normalizar(campo).includes(terminoNormalizado));

  const clientes: ResultadoBusqueda[] = clientesCandidatos
    .filter((c) =>
      coincide(
        c.nombreCompleto,
        c.telefono,
        c.telefonoDisplay,
        c.correo,
        c.objecionPrincipal,
        c.empresa?.nombre,
        ...c.etiquetas.map((et) => et.etiqueta.nombre)
      )
    )
    .slice(0, TOPE_POR_GRUPO)
    .map((c) => ({
      id: c.id,
      titulo: c.nombreCompleto,
      subtitulo: [c.telefonoDisplay, c.empresa?.nombre].filter(Boolean).join(" · "),
      href: `/clientes/${c.id}`,
    }));

  const citas: ResultadoBusqueda[] = citasCandidatas
    .filter((cita) => coincide(cita.titulo, cita.cliente?.nombreCompleto))
    .slice(0, TOPE_POR_GRUPO)
    .map((cita) => ({
      id: cita.id,
      titulo: cita.titulo,
      subtitulo: `${cita.cliente?.nombreCompleto ?? "Sin cliente"} · ${new Date(cita.inicio).toLocaleDateString("es-MX")}`,
      href: cita.clienteId ? `/clientes/${cita.clienteId}` : "/agenda",
    }));

  const pagos: ResultadoBusqueda[] = pagosCandidatos
    .filter((pago) => coincide(pago.concepto, pago.cliente.nombreCompleto, pago.metodoTexto, String(pago.folio)))
    .slice(0, TOPE_POR_GRUPO)
    .map((pago) => ({
      id: pago.id,
      titulo: `Pago #${pago.folio} — ${pago.cliente.nombreCompleto}`,
      subtitulo: pago.concepto ?? pago.metodoTexto,
      href: `/pagos/${pago.id}/recibo`,
    }));

  const notas: ResultadoBusqueda[] = notasCandidatas
    .filter((n) => coincide(n.descripcion, n.cliente.nombreCompleto))
    .slice(0, TOPE_POR_GRUPO)
    .map((n) => ({
      id: n.id,
      titulo: n.descripcion.slice(0, 80),
      subtitulo: n.cliente.nombreCompleto,
      href: `/clientes/${n.clienteId}`,
    }));

  const grupos: GrupoResultados[] = [
    { tipo: "clientes", etiqueta: "Clientes", resultados: clientes },
    { tipo: "citas", etiqueta: "Citas", resultados: citas },
    { tipo: "pagos", etiqueta: "Pagos", resultados: pagos },
    { tipo: "notas", etiqueta: "Notas", resultados: notas },
  ];
  return grupos.filter((grupo) => grupo.resultados.length > 0);
}
