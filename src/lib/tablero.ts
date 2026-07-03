import { startOfMonth, endOfMonth, subMonths, getDaysInMonth } from "date-fns";
import { es } from "date-fns/locale";
import { format } from "date-fns";
import { prisma } from "@/lib/prisma";
import { filtroPorRol, type UsuarioSesion } from "@/lib/permisos";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { obtenerAvancePorVendedor, type AvanceVendedor, type Semaforo } from "@/lib/metas";
import { estatusEfectivo } from "@/lib/pagos";

// Tablero del mes (función 11, "el panel del dueño"): todo lo que se calcula
// aquí respeta el aislamiento por rol — un vendedor ve solo lo suyo, admin y
// lector ven todo (ver src/lib/permisos.ts).

function finComparable(mesBase: Date, diaHoy: number): Date {
  const diasEnMes = getDaysInMonth(mesBase);
  const dia = Math.min(diaHoy, diasEnMes);
  return new Date(mesBase.getFullYear(), mesBase.getMonth(), dia, 23, 59, 59, 999);
}

function cambioPorcentual(actual: number, anterior: number): number | null {
  if (anterior === 0) return actual > 0 ? 100 : null;
  return Math.round(((actual - anterior) / anterior) * 100);
}

export interface MetricaComparada {
  actual: number;
  anterior: number;
  cambioPct: number | null;
}

export interface FilaOrigen {
  canal: string;
  leads: number;
  dinero: number;
  cambioPct: number | null;
}

export interface FilaMotivoPerdida {
  motivo: string;
  cantidad: number;
}

export interface FilaMesCrecimiento {
  clave: string;
  etiqueta: string;
  ingresos: number;
  clientesGanados: number;
}

export interface FilaEtapaCalor {
  id: string;
  nombre: string;
  color: string;
  totalClientes: number;
  valorTotal: number;
  promedioDias: number;
  intensidad: number; // 0-1, para el color de fondo del mapa de calor
}

export interface DatosTablero {
  moneda: string;
  metaGeneral: {
    tipoDinero: boolean;
    avance: number;
    meta: number;
    porcentaje: number;
    diasRestantes: number;
  } | null;
  numeros: {
    nuevosInteresados: MetricaComparada;
    citasAgendadas: MetricaComparada;
    propuestasEnviadas: MetricaComparada;
    clientesGanados: MetricaComparada;
    ingresosCobrados: MetricaComparada;
    pagosPendientesCantidad: number;
    pagosPendientesMonto: number;
    pagosVencidosCantidad: number;
    pagosVencidosMonto: number;
  };
  tasaCierrePct: number | null;
  valorEmbudo: number;
  pronostico: {
    valorPonderado: number;
    meta: number | null;
    semaforo: Semaforo | null;
    frase: string;
  };
  crecimiento6Meses: FilaMesCrecimiento[];
  suficienteHistorial: boolean;
  origenes: FilaOrigen[];
  motivosPerdida: FilaMotivoPerdida[];
  ranking: (AvanceVendedor & { medalla: string | null; comision: number | null })[];
  mostrarComision: boolean;
  mapaCalorEtapas: FilaEtapaCalor[];
}

export async function obtenerDatosTablero(usuario: UsuarioSesion): Promise<DatosTablero> {
  const hoy = new Date();
  const inicioMesActual = startOfMonth(hoy);
  const mesAnteriorBase = subMonths(hoy, 1);
  const inicioMesAnterior = startOfMonth(mesAnteriorBase);
  const finMesAnteriorComparable = finComparable(mesAnteriorBase, hoy.getDate());

  const configuracion = await obtenerConfiguracion();
  const filtroCliente = filtroPorRol(usuario);
  const filtroVendedorCita = usuario.rol === "VENDEDOR" ? { vendedorId: usuario.id } : {};

  // --- Números grandes del mes, comparados contra el mismo punto del mes pasado ---
  const [
    nuevosActual,
    nuevosAnterior,
    citasActual,
    citasAnterior,
    ganadosActual,
    ganadosAnterior,
    ingresosActual,
    ingresosAnterior,
    perdidosMes,
  ] = await Promise.all([
    prisma.cliente.count({ where: { ...filtroCliente, eliminadoEn: null, creadoEn: { gte: inicioMesActual, lte: hoy } } }),
    prisma.cliente.count({ where: { ...filtroCliente, eliminadoEn: null, creadoEn: { gte: inicioMesAnterior, lte: finMesAnteriorComparable } } }),
    prisma.cita.count({ where: { ...filtroVendedorCita, eliminadoEn: null, creadoEn: { gte: inicioMesActual, lte: hoy } } }),
    prisma.cita.count({ where: { ...filtroVendedorCita, eliminadoEn: null, creadoEn: { gte: inicioMesAnterior, lte: finMesAnteriorComparable } } }),
    prisma.cliente.findMany({ where: { ...filtroCliente, eliminadoEn: null, estadoCartera: "GANADO", actualizadoEn: { gte: inicioMesActual, lte: hoy } }, select: { valorEstimado: true } }),
    prisma.cliente.count({ where: { ...filtroCliente, eliminadoEn: null, estadoCartera: "GANADO", actualizadoEn: { gte: inicioMesAnterior, lte: finMesAnteriorComparable } } }),
    prisma.pago.aggregate({ where: { eliminadoEn: null, cliente: filtroCliente, estatus: "PAGADO", fechaPago: { gte: inicioMesActual, lte: hoy } }, _sum: { monto: true } }),
    prisma.pago.aggregate({ where: { eliminadoEn: null, cliente: filtroCliente, estatus: "PAGADO", fechaPago: { gte: inicioMesAnterior, lte: finMesAnteriorComparable } }, _sum: { monto: true } }),
    prisma.cliente.count({ where: { ...filtroCliente, eliminadoEn: null, estadoCartera: "PERDIDO", actualizadoEn: { gte: inicioMesActual, lte: hoy } } }),
  ]);

  // "Propuestas enviadas": mejor esfuerzo — busca una etapa cuyo nombre
  // sugiera propuesta (las etapas son configurables por el negocio) y cuenta
  // cuántos clientes pasaron por ella este mes según la línea de tiempo.
  const etapaPropuesta = await prisma.etapaEmbudo.findFirst({
    where: { nombre: { contains: "ropuesta" } },
  });
  let propuestasActual = 0;
  let propuestasAnterior = 0;
  if (etapaPropuesta) {
    const [pa, pb] = await Promise.all([
      prisma.interaccionTimeline.count({
        where: {
          tipo: "CAMBIO_ETAPA",
          descripcion: { contains: etapaPropuesta.nombre },
          fecha: { gte: inicioMesActual, lte: hoy },
          ...(usuario.rol === "VENDEDOR" ? { cliente: filtroCliente } : {}),
        },
      }),
      prisma.interaccionTimeline.count({
        where: {
          tipo: "CAMBIO_ETAPA",
          descripcion: { contains: etapaPropuesta.nombre },
          fecha: { gte: inicioMesAnterior, lte: finMesAnteriorComparable },
          ...(usuario.rol === "VENDEDOR" ? { cliente: filtroCliente } : {}),
        },
      }),
    ]);
    propuestasActual = pa;
    propuestasAnterior = pb;
  }

  const ingresosMontoActual = ingresosActual._sum.monto ?? 0;
  const ingresosMontoAnterior = ingresosAnterior._sum.monto ?? 0;

  const pagosPendientesInfo = await prisma.pago.findMany({
    where: { eliminadoEn: null, cliente: filtroCliente, estatus: "PENDIENTE" },
    select: { monto: true, estatus: true, fechaVencimiento: true },
  });
  const vencidosReales = pagosPendientesInfo.filter((p) => estatusEfectivo(p) === "VENCIDO");

  // --- Tasa de cierre y valor del embudo activo ---
  const [ganadosMesConteo, perdidosMesConteo, embudoActivo] = await Promise.all([
    prisma.cliente.count({ where: { ...filtroCliente, eliminadoEn: null, estadoCartera: "GANADO", actualizadoEn: { gte: inicioMesActual, lte: hoy } } }),
    prisma.cliente.count({ where: { ...filtroCliente, eliminadoEn: null, estadoCartera: "PERDIDO", actualizadoEn: { gte: inicioMesActual, lte: hoy } } }),
    prisma.cliente.findMany({
      where: { ...filtroCliente, eliminadoEn: null, estadoCartera: "ACTIVO" },
      select: { valorEstimado: true, etapaId: true, etapa: { select: { orden: true } } },
    }),
  ]);
  const totalTocados = ganadosMesConteo + perdidosMesConteo;
  const tasaCierrePct = totalTocados > 0 ? Math.round((ganadosMesConteo / totalTocados) * 100) : null;
  const valorEmbudo = embudoActivo.reduce((s, c) => s + c.valorEstimado, 0);

  // --- Pronóstico ponderado por probabilidad de cada etapa ---
  const etapasOrdenadas = await prisma.etapaEmbudo.findMany({ where: { archivada: false }, orderBy: { orden: "asc" } });
  const totalEtapas = etapasOrdenadas.length;
  const probabilidadPorEtapaId = new Map<string, number>();
  etapasOrdenadas.forEach((etapa, indice) => {
    const probabilidad = totalEtapas > 1 ? 0.2 + 0.7 * (indice / (totalEtapas - 1)) : 0.5;
    probabilidadPorEtapaId.set(etapa.id, probabilidad);
  });
  const valorPonderado = embudoActivo.reduce((suma, cliente) => {
    const probabilidad = cliente.etapaId ? (probabilidadPorEtapaId.get(cliente.etapaId) ?? 0.3) : 0.2;
    return suma + cliente.valorEstimado * probabilidad;
  }, 0);

  const metaParaPronostico = usuario.rol === "VENDEDOR" ? null : configuracion.metaMensualMonto;
  let semaforoPronostico: Semaforo | null = null;
  let fraseProstico = "Aún no hay suficiente información del embudo para pronosticar.";
  if (metaParaPronostico) {
    const faltante = Math.max(0, metaParaPronostico - ingresosMontoActual);
    const diasEnMes = getDaysInMonth(hoy);
    const diasRestantesMes = Math.max(1, diasEnMes - hoy.getDate());
    if (valorPonderado + ingresosMontoActual >= metaParaPronostico) {
      semaforoPronostico = "verde";
      fraseProstico = "🟢 Vas a llegar a tu meta con lo que ya tienes en el embudo.";
    } else if (valorPonderado + ingresosMontoActual >= metaParaPronostico * 0.7) {
      semaforoPronostico = "ambar";
      fraseProstico = `🟡 Ajustado — necesitas cerrar $${Math.round(faltante).toLocaleString("es-MX")} más en ${diasRestantesMes} día(s).`;
    } else {
      semaforoPronostico = "rojo";
      fraseProstico = `🔴 Te falta — necesitas cerrar $${Math.round(faltante).toLocaleString("es-MX")} más en ${diasRestantesMes} día(s).`;
    }
  }

  // --- Meta del mes vs. real (general del negocio, o personal si es vendedor) ---
  let metaGeneral: DatosTablero["metaGeneral"] = null;
  {
    const metaMonto = usuario.rol === "VENDEDOR" ? null : configuracion.metaMensualMonto;
    const metaClientes = usuario.rol === "VENDEDOR" ? null : configuracion.metaMensualClientes;
    const diasEnMes = getDaysInMonth(hoy);
    const diasRestantes = Math.max(0, diasEnMes - hoy.getDate());
    if (metaMonto) {
      metaGeneral = {
        tipoDinero: true,
        avance: ingresosMontoActual,
        meta: metaMonto,
        porcentaje: Math.min(100, Math.round((ingresosMontoActual / metaMonto) * 100)),
        diasRestantes,
      };
    } else if (metaClientes) {
      metaGeneral = {
        tipoDinero: false,
        avance: ganadosMesConteo,
        meta: metaClientes,
        porcentaje: Math.min(100, Math.round((ganadosMesConteo / metaClientes) * 100)),
        diasRestantes,
      };
    }
  }

  // --- Crecimiento de los últimos 6 meses (nunca vacío: siempre se dibujan los 6 puntos) ---
  const crecimiento6Meses: FilaMesCrecimiento[] = [];
  for (let i = 5; i >= 0; i--) {
    const mesBase = subMonths(hoy, i);
    const inicio = startOfMonth(mesBase);
    const fin = i === 0 ? hoy : endOfMonth(mesBase);
    const [ingresosMes, ganadosMes] = await Promise.all([
      prisma.pago.aggregate({ where: { eliminadoEn: null, cliente: filtroCliente, estatus: "PAGADO", fechaPago: { gte: inicio, lte: fin } }, _sum: { monto: true } }),
      prisma.cliente.count({ where: { ...filtroCliente, eliminadoEn: null, estadoCartera: "GANADO", actualizadoEn: { gte: inicio, lte: fin } } }),
    ]);
    crecimiento6Meses.push({
      clave: format(mesBase, "yyyy-MM"),
      etiqueta: format(mesBase, "MMM", { locale: es }),
      ingresos: ingresosMes._sum.monto ?? 0,
      clientesGanados: ganadosMes,
    });
  }
  const suficienteHistorial = crecimiento6Meses.filter((m) => m.ingresos > 0 || m.clientesGanados > 0).length >= 2;

  // --- De dónde llegan mis clientes (origen/canal), comparado vs. mes anterior ---
  const [clientesOrigenActual, clientesOrigenAnterior] = await Promise.all([
    prisma.cliente.findMany({ where: { ...filtroCliente, eliminadoEn: null, creadoEn: { gte: inicioMesActual, lte: hoy } }, select: { origenCanal: true, valorEstimado: true } }),
    prisma.cliente.findMany({ where: { ...filtroCliente, eliminadoEn: null, creadoEn: { gte: inicioMesAnterior, lte: finMesAnteriorComparable } }, select: { origenCanal: true } }),
  ]);
  const conteoAnteriorPorCanal = new Map<string, number>();
  for (const c of clientesOrigenAnterior) {
    conteoAnteriorPorCanal.set(c.origenCanal, (conteoAnteriorPorCanal.get(c.origenCanal) ?? 0) + 1);
  }
  const acumuladoPorCanal = new Map<string, { leads: number; dinero: number }>();
  for (const c of clientesOrigenActual) {
    const actual = acumuladoPorCanal.get(c.origenCanal) ?? { leads: 0, dinero: 0 };
    actual.leads += 1;
    actual.dinero += c.valorEstimado;
    acumuladoPorCanal.set(c.origenCanal, actual);
  }
  const origenes: FilaOrigen[] = Array.from(acumuladoPorCanal.entries())
    .map(([canal, datos]) => ({
      canal,
      leads: datos.leads,
      dinero: datos.dinero,
      cambioPct: cambioPorcentual(datos.leads, conteoAnteriorPorCanal.get(canal) ?? 0),
    }))
    .sort((a, b) => b.leads - a.leads);

  // --- Por qué perdemos ventas ---
  const perdidos = await prisma.cliente.findMany({
    where: { ...filtroCliente, eliminadoEn: null, estadoCartera: "PERDIDO", actualizadoEn: { gte: inicioMesActual, lte: hoy } },
    select: { motivoPerdidaTexto: true, motivoPerdida: { select: { texto: true } } },
  });
  const conteoMotivos = new Map<string, number>();
  for (const p of perdidos) {
    const texto = p.motivoPerdida?.texto ?? p.motivoPerdidaTexto ?? "Sin especificar";
    conteoMotivos.set(texto, (conteoMotivos.get(texto) ?? 0) + 1);
  }
  const motivosPerdida: FilaMotivoPerdida[] = Array.from(conteoMotivos.entries())
    .map(([motivo, cantidad]) => ({ motivo, cantidad }))
    .sort((a, b) => b.cantidad - a.cantidad);

  // --- Ranking del equipo (solo tiene sentido para admin/lector) ---
  let ranking: DatosTablero["ranking"] = [];
  let mostrarComision = false;
  if (usuario.rol !== "VENDEDOR") {
    const avance = await obtenerAvancePorVendedor();
    const ordenado = [...avance].sort((a, b) => b.ganadoMonto - a.ganadoMonto);
    const medallas = ["🥇", "🥈", "🥉"];
    ranking = await Promise.all(
      ordenado.map(async (v, indice) => {
        const usuarioCompleto = await prisma.usuario.findUnique({ where: { id: v.id }, select: { comisionPorcentaje: true } });
        const porcentajeComision = usuarioCompleto?.comisionPorcentaje ?? configuracion.comisionGlobalPorcentaje ?? null;
        const comision = porcentajeComision ? (v.ganadoMonto * porcentajeComision) / 100 : null;
        if (comision !== null) mostrarComision = true;
        return { ...v, medalla: indice < 3 ? medallas[indice] : null, comision };
      })
    );
  }

  // --- Mapa de calor del embudo ---
  const clientesActivosConEtapa = await prisma.cliente.findMany({
    where: { ...filtroCliente, eliminadoEn: null, estadoCartera: "ACTIVO" },
    select: { etapaId: true, valorEstimado: true, etapaCambiadaEn: true },
  });
  const mapaCalorEtapas: FilaEtapaCalor[] = etapasOrdenadas.map((etapa) => {
    const clientesDeEtapa = clientesActivosConEtapa.filter((c) => c.etapaId === etapa.id);
    const totalClientes = clientesDeEtapa.length;
    const valorTotal = clientesDeEtapa.reduce((s, c) => s + c.valorEstimado, 0);
    const promedioDias =
      totalClientes > 0
        ? Math.round(
            clientesDeEtapa.reduce((s, c) => s + (hoy.getTime() - c.etapaCambiadaEn.getTime()) / (1000 * 60 * 60 * 24), 0) /
              totalClientes
          )
        : 0;
    const intensidad = Math.min(1, promedioDias / (configuracion.umbralEstancamientoDias * 2 || 14));
    return { id: etapa.id, nombre: etapa.nombre, color: etapa.color, totalClientes, valorTotal, promedioDias, intensidad };
  });

  return {
    moneda: configuracion.moneda,
    metaGeneral,
    numeros: {
      nuevosInteresados: { actual: nuevosActual, anterior: nuevosAnterior, cambioPct: cambioPorcentual(nuevosActual, nuevosAnterior) },
      citasAgendadas: { actual: citasActual, anterior: citasAnterior, cambioPct: cambioPorcentual(citasActual, citasAnterior) },
      propuestasEnviadas: { actual: propuestasActual, anterior: propuestasAnterior, cambioPct: cambioPorcentual(propuestasActual, propuestasAnterior) },
      clientesGanados: { actual: ganadosActual.length, anterior: ganadosAnterior, cambioPct: cambioPorcentual(ganadosActual.length, ganadosAnterior) },
      ingresosCobrados: { actual: ingresosMontoActual, anterior: ingresosMontoAnterior, cambioPct: cambioPorcentual(ingresosMontoActual, ingresosMontoAnterior) },
      pagosPendientesCantidad: pagosPendientesInfo.length,
      pagosPendientesMonto: pagosPendientesInfo.reduce((s, p) => s + p.monto, 0),
      pagosVencidosCantidad: vencidosReales.length,
      pagosVencidosMonto: vencidosReales.reduce((s, p) => s + p.monto, 0),
    },
    tasaCierrePct,
    valorEmbudo,
    pronostico: { valorPonderado, meta: metaParaPronostico, semaforo: semaforoPronostico, frase: fraseProstico },
    crecimiento6Meses,
    suficienteHistorial,
    origenes,
    motivosPerdida,
    ranking,
    mostrarComision,
    mapaCalorEtapas,
  };
}
