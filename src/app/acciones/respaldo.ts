"use server";

import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { registrarAuditoria } from "@/lib/auditoria";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { generarContrasenaTemporal } from "@/lib/contrasenas";

const COSTO_HASH = 12;

export interface EstadoRestauracion {
  error?: string;
  ok?: boolean;
  resumen?: string;
}

// Restaurar desde respaldo (4.bis-A): lee el .json de "Respaldar todo" y
// recarga los datos. Corre 100% en el servidor, valida que quien lo pide sea
// admin, y va TODO dentro de una transacción: o se guarda todo, o nada (ver
// 4.bis-I). Los usuarios restaurados quedan sin contraseña utilizable (el
// respaldo nunca guarda contraseñas) y deben resetearla desde el panel admin.
export async function restaurarRespaldo(
  _estadoAnterior: EstadoRestauracion,
  formData: FormData
): Promise<EstadoRestauracion> {
  const sesion = await auth();
  if (!sesion?.user || sesion.user.rol !== "ADMIN") {
    return { error: "Solo el administrador puede restaurar un respaldo." };
  }

  const archivo = formData.get("archivo");
  if (!(archivo instanceof File) || archivo.size === 0) {
    return { error: "Elige el archivo .json de tu respaldo." };
  }
  if (!archivo.name.toLowerCase().endsWith(".json")) {
    return { error: "El respaldo debe ser un archivo .json." };
  }

  let datos: Record<string, unknown>;
  try {
    const texto = await archivo.text();
    datos = JSON.parse(texto);
  } catch {
    return { error: "Ese archivo no es un .json válido." };
  }

  if (!Array.isArray(datos.clientes) || !Array.isArray(datos.usuarios)) {
    return { error: "Ese archivo no tiene la forma de un respaldo de este CRM." };
  }

  const contadores = {
    usuarios: 0,
    etapas: 0,
    motivos: 0,
    metodos: 0,
    etiquetas: 0,
    empresas: 0,
    clientes: 0,
    citas: 0,
    pagos: 0,
    interacciones: 0,
    plantillas: 0,
  };

  try {
    await prisma.$transaction(
      async (tx) => {
        for (const u of asArray(datos.usuarios)) {
          const existente = await tx.usuario.findUnique({ where: { id: String(u.id) } });
          if (existente) {
            await tx.usuario.update({
              where: { id: String(u.id) },
              data: {
                nombre: String(u.nombre),
                rol: String(u.rol),
                activo: Boolean(u.activo),
                metaMensualMonto: numeroOJson(u.metaMensualMonto),
                metaMensualClientes: numeroOJson(u.metaMensualClientes),
                comisionPorcentaje: numeroOJson(u.comisionPorcentaje),
              },
            });
          } else {
            const hashTemporal = await bcrypt.hash(generarContrasenaTemporal(), COSTO_HASH);
            await tx.usuario.create({
              data: {
                id: String(u.id),
                nombre: String(u.nombre),
                correo: String(u.correo),
                contrasenaHash: hashTemporal,
                rol: String(u.rol),
                activo: Boolean(u.activo),
                debeCambiarContrasena: true,
                ligaAgendaSlug: u.ligaAgendaSlug ? String(u.ligaAgendaSlug) : undefined,
                metaMensualMonto: numeroOJson(u.metaMensualMonto),
                metaMensualClientes: numeroOJson(u.metaMensualClientes),
                comisionPorcentaje: numeroOJson(u.comisionPorcentaje),
              },
            });
          }
          contadores.usuarios += 1;
        }

        const configuracionArray = asArray(datos.configuracionNegocio);
        if (configuracionArray.length > 0) {
          const configuracionActual = await obtenerConfiguracion();
          const c = configuracionArray[0];
          await tx.configuracionNegocio.update({
            where: { id: configuracionActual.id },
            data: {
              nombreNegocio: String(c.nombreNegocio ?? configuracionActual.nombreNegocio),
              giroIndustria: String(c.giroIndustria ?? configuracionActual.giroIndustria),
              colorMarca: String(c.colorMarca ?? configuracionActual.colorMarca),
              moneda: String(c.moneda ?? configuracionActual.moneda),
              husoHorario: String(c.husoHorario ?? configuracionActual.husoHorario),
              horarioInicio: String(c.horarioInicio ?? configuracionActual.horarioInicio),
              horarioFin: String(c.horarioFin ?? configuracionActual.horarioFin),
              duracionCitaMinutos: Number(c.duracionCitaMinutos ?? configuracionActual.duracionCitaMinutos),
              metaMensualMonto: Number(c.metaMensualMonto ?? configuracionActual.metaMensualMonto),
              metaMensualClientes: Number(c.metaMensualClientes ?? configuracionActual.metaMensualClientes),
              umbralEstancamientoDias: Number(
                c.umbralEstancamientoDias ?? configuracionActual.umbralEstancamientoDias
              ),
            },
          });
        }

        for (const e of asArray(datos.etapasEmbudo)) {
          await tx.etapaEmbudo.upsert({
            where: { id: String(e.id) },
            update: { nombre: String(e.nombre), orden: Number(e.orden), color: String(e.color), archivada: Boolean(e.archivada) },
            create: { id: String(e.id), nombre: String(e.nombre), orden: Number(e.orden), color: String(e.color), archivada: Boolean(e.archivada) },
          });
          contadores.etapas += 1;
        }

        for (const m of asArray(datos.motivosPerdida)) {
          await tx.motivoPerdida.upsert({
            where: { id: String(m.id) },
            update: { texto: String(m.texto), orden: Number(m.orden), archivado: Boolean(m.archivado) },
            create: { id: String(m.id), texto: String(m.texto), orden: Number(m.orden), archivado: Boolean(m.archivado) },
          });
          contadores.motivos += 1;
        }

        for (const m of asArray(datos.metodosPago)) {
          await tx.metodoPago.upsert({
            where: { id: String(m.id) },
            update: { nombre: String(m.nombre), orden: Number(m.orden), archivado: Boolean(m.archivado) },
            create: { id: String(m.id), nombre: String(m.nombre), orden: Number(m.orden), archivado: Boolean(m.archivado) },
          });
          contadores.metodos += 1;
        }

        for (const e of asArray(datos.etiquetas)) {
          await tx.etiqueta.upsert({
            where: { id: String(e.id) },
            update: { nombre: String(e.nombre), color: String(e.color) },
            create: { id: String(e.id), nombre: String(e.nombre), color: String(e.color) },
          });
          contadores.etiquetas += 1;
        }

        for (const e of asArray(datos.empresas)) {
          await tx.empresa.upsert({
            where: { id: String(e.id) },
            update: { nombre: String(e.nombre), giroIndustria: textoOJson(e.giroIndustria), sitioWebORedes: textoOJson(e.sitioWebORedes), direccion: textoOJson(e.direccion), tamanoEmpleados: textoOJson(e.tamanoEmpleados), rfc: textoOJson(e.rfc), notas: textoOJson(e.notas) },
            create: { id: String(e.id), nombre: String(e.nombre), giroIndustria: textoOJson(e.giroIndustria), sitioWebORedes: textoOJson(e.sitioWebORedes), direccion: textoOJson(e.direccion), tamanoEmpleados: textoOJson(e.tamanoEmpleados), rfc: textoOJson(e.rfc), notas: textoOJson(e.notas) },
          });
          contadores.empresas += 1;
        }

        for (const c of asArray(datos.clientes)) {
          const campos = {
            nombreCompleto: String(c.nombreCompleto),
            telefono: String(c.telefono),
            telefonoDisplay: String(c.telefonoDisplay),
            correo: textoOJson(c.correo),
            origenCanal: String(c.origenCanal ?? "Manual"),
            estadoCartera: String(c.estadoCartera ?? "ACTIVO"),
            etapaId: textoOJson(c.etapaId),
            valorEstimado: Number(c.valorEstimado ?? 0),
            temperatura: String(c.temperatura ?? "TIBIO"),
            objecionPrincipal: textoOJson(c.objecionPrincipal),
            motivoPerdidaId: textoOJson(c.motivoPerdidaId),
            tipoPoliza: textoOJson(c.tipoPoliza),
            empresaId: textoOJson(c.empresaId),
            vendedorId: String(c.vendedorId),
          };
          await tx.cliente.upsert({
            where: { id: String(c.id) },
            update: campos,
            create: { id: String(c.id), ...campos },
          });
          contadores.clientes += 1;
        }

        for (const ce of asArray(datos.clienteEtiquetas)) {
          await tx.clienteEtiqueta.upsert({
            where: { clienteId_etiquetaId: { clienteId: String(ce.clienteId), etiquetaId: String(ce.etiquetaId) } },
            update: {},
            create: { clienteId: String(ce.clienteId), etiquetaId: String(ce.etiquetaId) },
          });
        }

        for (const c of asArray(datos.citas)) {
          const campos = {
            clienteId: textoOJson(c.clienteId),
            vendedorId: String(c.vendedorId),
            titulo: String(c.titulo ?? "Llamada de asesoría"),
            inicio: new Date(String(c.inicio)),
            fin: new Date(String(c.fin)),
            estado: String(c.estado ?? "PROGRAMADA"),
            origen: String(c.origen ?? "Manual"),
            notas: textoOJson(c.notas),
          };
          await tx.cita.upsert({
            where: { id: String(c.id) },
            update: campos,
            create: { id: String(c.id), ...campos },
          });
          contadores.citas += 1;
        }

        for (const p of asArray(datos.pagos)) {
          const campos = {
            clienteId: String(p.clienteId),
            folio: Number(p.folio),
            monto: Number(p.monto),
            metodoId: textoOJson(p.metodoId),
            metodoTexto: String(p.metodoTexto ?? "Transferencia"),
            estatus: String(p.estatus ?? "PENDIENTE"),
            concepto: textoOJson(p.concepto),
            fechaPago: p.fechaPago ? new Date(String(p.fechaPago)) : null,
            fechaVencimiento: p.fechaVencimiento ? new Date(String(p.fechaVencimiento)) : null,
            registradoPorId: String(p.registradoPorId),
          };
          await tx.pago.upsert({
            where: { id: String(p.id) },
            update: campos,
            create: { id: String(p.id), ...campos },
          });
          contadores.pagos += 1;
        }

        for (const i of asArray(datos.interacciones)) {
          const campos = {
            clienteId: String(i.clienteId),
            tipo: String(i.tipo ?? "NOTA"),
            descripcion: String(i.descripcion ?? ""),
            fecha: new Date(String(i.fecha)),
            autorId: String(i.autorId),
          };
          await tx.interaccionTimeline.upsert({
            where: { id: String(i.id) },
            update: campos,
            create: { id: String(i.id), ...campos },
          });
          contadores.interacciones += 1;
        }

        for (const p of asArray(datos.plantillas)) {
          const campos = {
            nombre: String(p.nombre),
            canal: String(p.canal ?? "WHATSAPP"),
            categoria: String(p.categoria ?? "general"),
            asunto: textoOJson(p.asunto),
            cuerpo: String(p.cuerpo ?? ""),
            esFavorita: Boolean(p.esFavorita),
            esDelSistema: Boolean(p.esDelSistema),
            creadaPorId: textoOJson(p.creadaPorId),
          };
          await tx.plantillaMensaje.upsert({
            where: { id: String(p.id) },
            update: campos,
            create: { id: String(p.id), ...campos },
          });
          contadores.plantillas += 1;
        }
      },
      { timeout: 30000 }
    );
  } catch (error) {
    return {
      error: `No se pudo restaurar: ${error instanceof Error ? error.message : "revisa que el archivo sea un respaldo válido"}.`,
    };
  }

  await registrarAuditoria({
    usuarioId: sesion.user.id,
    accion: "edito",
    entidadTipo: "Respaldo",
    detalle: `Restauró un respaldo: ${contadores.clientes} cliente(s), ${contadores.pagos} pago(s), ${contadores.citas} cita(s), ${contadores.usuarios} usuario(s)`,
  });

  revalidatePath("/", "layout");

  return {
    ok: true,
    resumen: `Listo: ${contadores.clientes} cliente(s), ${contadores.pagos} pago(s), ${contadores.citas} cita(s), ${contadores.interacciones} nota(s), ${contadores.usuarios} usuario(s). Los usuarios restaurados nuevos necesitan que les resetees la contraseña desde "Usuarios".`,
  };
}

function asArray(valor: unknown): Record<string, unknown>[] {
  return Array.isArray(valor) ? (valor as Record<string, unknown>[]) : [];
}

function textoOJson(valor: unknown): string | null {
  return valor === null || valor === undefined || valor === "" ? null : String(valor);
}

function numeroOJson(valor: unknown): number | null {
  return valor === null || valor === undefined || valor === "" ? null : Number(valor);
}
