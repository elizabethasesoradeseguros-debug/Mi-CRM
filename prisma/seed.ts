// Datos de ejemplo del CRM (sección 5 del PROMPT-ORIGINAL.md): crea la
// cuenta admin, los datos de referencia (etapas, métodos de pago, motivos de
// pérdida, plantillas) y un paquete completo de clientes, citas, pagos,
// etiquetas, un archivo y 6 meses de historial de Villahermosa, Tabasco,
// para que el CRM se vea vivo desde el primer minuto.
//
// Regla de oro: si ya hay datos reales (usuarios / clientes), NO se vuelve a
// crear la cuenta admin ni se siembran los datos de ejemplo — nunca se pisa
// información real. Los datos de referencia sí se completan siempre que
// falten (son configuración, no información de un cliente real).
import "dotenv/config";
import bcrypt from "bcryptjs";
import { subMonths } from "date-fns";
import { prisma } from "../src/lib/prisma";
import { ETAPAS_EMBUDO_DEFAULT, METODOS_PAGO_DEFAULT, MOTIVOS_PERDIDA_DEFAULT } from "../src/lib/constantes";
import { generarSlug } from "../src/lib/slug";
import { numeroWhatsapp, numeroBonito } from "../src/lib/telefono";
import { medianocheUtcDe } from "../src/lib/fechas";

const COSTO_HASH = 12;
const CORREO_ADMIN = "elizabethasesoradeseguros@gmail.com";
const CONTRASENA_ADMIN_TEMPORAL = "Elizabeth#2026";

async function crearCuentaAdmin() {
  const usuariosExistentes = await prisma.usuario.count();
  if (usuariosExistentes > 0) {
    console.log("Ya hay usuarios — no se vuelve a crear la cuenta admin.");
    return;
  }

  const hash = await bcrypt.hash(CONTRASENA_ADMIN_TEMPORAL, COSTO_HASH);
  await prisma.usuario.create({
    data: {
      nombre: "Elizabeth López León",
      correo: CORREO_ADMIN,
      contrasenaHash: hash,
      rol: "ADMIN",
      debeCambiarContrasena: true,
      ligaAgendaSlug: generarSlug("Elizabeth López León"),
    },
  });

  console.log("Listo: se creó tu cuenta admin.");
  console.log(`  Correo:      ${CORREO_ADMIN}`);
  console.log(`  Contraseña:  ${CONTRASENA_ADMIN_TEMPORAL} (cámbiala al entrar)`);
}

async function asegurarConfiguracionNegocio() {
  const existente = await prisma.configuracionNegocio.findFirst();
  if (existente) return;

  await prisma.configuracionNegocio.create({
    data: {
      nombreNegocio: "Elizabeth López León",
      giroIndustria: "Seguros y asesoría financiera",
      colorMarca: "#e8b763",
      husoHorario: "America/Mexico_City",
      metaMensualMonto: 500000,
      metaMensualClientes: 10,
      mensajeWhatsappTipo:
        "Hola {nombre}, gracias por tu interés. ¿Te late si agendamos una llamada para platicarte cómo te puedo ayudar?",
      // Placeholder para que la landing muestre el botón de WhatsApp desde
      // el primer arranque; Elizabeth lo reemplaza por el suyo real en
      // Admin > Negocio antes de publicar.
      whatsappNegocio: "529931234567",
    },
  });
  console.log("Listo: se creó la configuración del negocio.");
}

async function asegurarEtapasEmbudo() {
  const existentes = await prisma.etapaEmbudo.count();
  if (existentes > 0) return;

  const colores = ["#94a3b8", "#3b82f6", "#8b5cf6", "#f59e0b"];
  for (const [indice, nombre] of ETAPAS_EMBUDO_DEFAULT.entries()) {
    await prisma.etapaEmbudo.create({
      data: { nombre, orden: indice, color: colores[indice] ?? "#6366f1" },
    });
  }
  console.log(`Listo: se crearon ${ETAPAS_EMBUDO_DEFAULT.length} etapas del embudo.`);
}

async function asegurarMetodosPago() {
  const existentes = await prisma.metodoPago.count();
  if (existentes > 0) return;

  for (const [indice, nombre] of METODOS_PAGO_DEFAULT.entries()) {
    await prisma.metodoPago.create({ data: { nombre, orden: indice } });
  }
  console.log(`Listo: se crearon ${METODOS_PAGO_DEFAULT.length} métodos de pago.`);
}

async function asegurarMotivosPerdida() {
  const existentes = await prisma.motivoPerdida.count();
  if (existentes > 0) return;

  for (const [indice, texto] of MOTIVOS_PERDIDA_DEFAULT.entries()) {
    await prisma.motivoPerdida.create({ data: { texto, orden: indice } });
  }
  console.log(`Listo: se crearon ${MOTIVOS_PERDIDA_DEFAULT.length} motivos de pérdida.`);
}

async function asegurarPlantillasSistema() {
  const existentes = await prisma.plantillaMensaje.count({ where: { esDelSistema: true } });
  if (existentes > 0) return;

  const plantillas: {
    nombre: string;
    canal: "WHATSAPP" | "CORREO";
    categoria: string;
    asunto?: string;
    cuerpo: string;
  }[] = [
    {
      nombre: "Reactivar un frío",
      canal: "WHATSAPP",
      categoria: "reactivar-frio",
      cuerpo:
        "Hola {nombre} 👋 Soy {vendedor}. Hace tiempo platicamos sobre tu {etapa} y no quiero que te quedes sin protección. ¿Seguimos en esto o prefieres que te contacte más adelante?",
    },
    {
      nombre: "Vencer \"está caro\"",
      canal: "WHATSAPP",
      categoria: "vencer-caro",
      cuerpo:
        "Entiendo, {nombre}. Justo por eso tenemos opciones a meses sin intereses para que quede en {valor} sin que te pegue de un solo golpe. ¿Te late que te arme la opción en pagos?",
    },
    {
      nombre: "Vencer \"lo voy a pensar\"",
      canal: "WHATSAPP",
      categoria: "lo-voy-a-pensar",
      cuerpo:
        "Claro que sí, {nombre}, tómate tu tiempo. Solo para ayudarte a decidir mejor: ¿qué es lo que te genera más duda — el precio, la cobertura o el momento? Así te explico justo eso.",
    },
    {
      nombre: "Confirmar cita",
      canal: "WHATSAPP",
      categoria: "confirmar-cita",
      cuerpo:
        "Hola {nombre}, te escribo para confirmar tu cita conmigo ({vendedor}). ¿Sigue en pie? Cualquier cosa, avísame y la movemos sin problema.",
    },
    {
      nombre: "Recuperar pago vencido",
      canal: "WHATSAPP",
      categoria: "pago-vencido",
      cuerpo:
        "Hola {nombre}, te comento que tu pago de {valor} ya venció. ¿Lo puedes cubrir hoy o prefieres que te mande una liga de pago para que sea más fácil?",
    },
    {
      nombre: "Cerrar con urgencia",
      canal: "WHATSAPP",
      categoria: "urgencia",
      cuerpo:
        "{nombre}, esta condición que platicamos aplica solo por tiempo limitado. No quiero que la pierdas — ¿lo cerramos hoy para asegurarte esta oferta?",
    },
    {
      nombre: "Bajar precio sin regalar",
      canal: "WHATSAPP",
      categoria: "bajar-precio",
      cuerpo:
        "{nombre}, en vez de bajar la cobertura, te propongo dejarlo a meses sin intereses o ajustar el paquete para que te quede cómodo sin perder lo importante. ¿Cuál prefieres?",
    },
    {
      nombre: "Pedir el sí final",
      canal: "WHATSAPP",
      categoria: "pedir-si",
      cuerpo:
        "{nombre}, creo que ya vimos todo lo importante sobre tu {etapa}. ¿Lo dejamos cerrado hoy?",
    },
    {
      nombre: "Post-venta / bienvenida",
      canal: "WHATSAPP",
      categoria: "post-venta",
      cuerpo:
        "¡Bienvenido, {nombre}! 🎉 Gracias por tu confianza. Cualquier duda sobre tu póliza, aquí estoy — soy {vendedor} y te voy a acompañar en todo el proceso.",
    },
    {
      nombre: "Pedir referidos",
      canal: "WHATSAPP",
      categoria: "referidos",
      cuerpo:
        "Hola {nombre}, me da gusto que todo esté funcionando bien. Si conoces a alguien que también le pueda interesar protegerse, se lo voy a atender igual de bien que a ti. ¿Me pasas su contacto?",
    },
    {
      nombre: "Primer contacto (correo)",
      canal: "CORREO",
      categoria: "general",
      asunto: "Sobre tu interés en {etapa}",
      cuerpo:
        "Hola {nombre},\n\nGracias por tu interés. Soy {vendedor} y me encantaría platicarte cómo te puedo ayudar.\n\n¿Tienes 15 minutos esta semana para una llamada?\n\nSaludos.",
    },
  ];

  for (const plantilla of plantillas) {
    await prisma.plantillaMensaje.create({
      data: { ...plantilla, esDelSistema: true },
    });
  }
  console.log(`Listo: se crearon ${plantillas.length} plantillas del sistema.`);
}

async function asegurarSlugsAgenda() {
  const usuariosSinSlug = await prisma.usuario.findMany({ where: { ligaAgendaSlug: null } });
  for (const usuario of usuariosSinSlug) {
    let slug = generarSlug(usuario.nombre);
    let intento = 1;
    while (await prisma.usuario.findUnique({ where: { ligaAgendaSlug: slug } })) {
      intento += 1;
      slug = `${generarSlug(usuario.nombre)}-${intento}`;
    }
    await prisma.usuario.update({ where: { id: usuario.id }, data: { ligaAgendaSlug: slug } });
  }
  if (usuariosSinSlug.length > 0) {
    console.log(`Listo: se generó la liga de agenda de ${usuariosSinSlug.length} usuario(s).`);
  }
}

// Fuerza el valor de un campo "@updatedAt" (Prisma lo pisa con la fecha
// actual en cada create/update normal) — solo para poblar el historial de
// ejemplo de 6 meses hacia atrás (sección 5), nunca se usa en la app real.
async function forzarActualizadoEnCliente(clienteId: string, fecha: Date) {
  await prisma.$executeRaw`UPDATE "Cliente" SET "actualizadoEn" = ${fecha} WHERE "id" = ${clienteId}`;
}

const PNG_1X1 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=";

interface ClienteEjemplo {
  nombreCompleto: string;
  telefonoNacional: string;
  correo: string;
  origenCanal: string;
  etapaNombre?: string;
  estadoCartera: "ACTIVO" | "GANADO" | "PERDIDO" | "ARCHIVADO";
  temperatura: "CALIENTE" | "TIBIO" | "FRIO";
  valorEstimado: number;
  tipoPoliza: string;
  objecionPrincipal?: string;
  zonaUbicacion: string;
  proximaAccionDias?: number; // negativo = vencida
  proximaAccionTexto?: string;
  etiquetas?: string[];
  nota: string;
  vendedor: "admin" | "carlos" | "ana";
  motivoPerdidaTexto?: string;
  empresa?: { nombre: string; giroIndustria: string };
}

async function crearDatosDeEjemplo() {
  const clientesExistentes = await prisma.cliente.count();
  if (clientesExistentes > 0) {
    console.log("Ya hay clientes — no se siembran datos de ejemplo (para no pisar información real).");
    return;
  }

  console.log("Sembrando datos de ejemplo de Villahermosa, Tabasco...");

  // --- Vendedores de muestra (función "aislamiento por rol" y ranking) ---
  const hashVendedor = await bcrypt.hash("Vendedor#2026", COSTO_HASH);
  const carlos = await prisma.usuario.upsert({
    where: { correo: "carlos.mendoza@ejemplo.com" },
    update: {},
    create: {
      nombre: "Carlos Mendoza Ruiz",
      correo: "carlos.mendoza@ejemplo.com",
      contrasenaHash: hashVendedor,
      rol: "VENDEDOR",
      debeCambiarContrasena: true,
      metaMensualMonto: 200000,
      metaMensualClientes: 5,
      comisionPorcentaje: 10,
      ligaAgendaSlug: generarSlug("Carlos Mendoza Ruiz"),
    },
  });
  const ana = await prisma.usuario.upsert({
    where: { correo: "ana.torres@ejemplo.com" },
    update: {},
    create: {
      nombre: "Ana Torres Jiménez",
      correo: "ana.torres@ejemplo.com",
      contrasenaHash: hashVendedor,
      rol: "VENDEDOR",
      debeCambiarContrasena: true,
      metaMensualMonto: 150000,
      metaMensualClientes: 4,
      comisionPorcentaje: 10,
      ligaAgendaSlug: generarSlug("Ana Torres Jiménez"),
    },
  });
  const admin = await prisma.usuario.findUniqueOrThrow({ where: { correo: CORREO_ADMIN } });
  const vendedorPorClave = { admin, carlos, ana };

  const etapas = await prisma.etapaEmbudo.findMany({ orderBy: { orden: "asc" } });
  const idEtapa = (nombre: string) => etapas.find((e) => e.nombre === nombre)?.id;
  const motivos = await prisma.motivoPerdida.findMany();
  const metodos = await prisma.metodoPago.findMany();
  const metodoPorNombre = (nombre: string) => metodos.find((m) => m.nombre === nombre) ?? metodos[0];

  // --- Etiquetas libres de ejemplo (función 16) ---
  const etiquetasBase: { nombre: string; color: string }[] = [
    { nombre: "VIP", color: "#f59e0b" },
    { nombre: "Referido", color: "#22c55e" },
    { nombre: "Pagó anticipo", color: "#3b82f6" },
  ];
  const etiquetaPorNombre: Record<string, string> = {};
  for (const e of etiquetasBase) {
    const creada = await prisma.etiqueta.upsert({ where: { nombre: e.nombre }, update: {}, create: e });
    etiquetaPorNombre[e.nombre] = creada.id;
  }

  const hoy = new Date();

  const CLIENTES_EJEMPLO: ClienteEjemplo[] = [
    {
      nombreCompleto: "María Fernanda Gómez Priego",
      telefonoNacional: "9931234501",
      correo: "mariafer.gomez@ejemplo.com",
      origenCanal: "Instagram",
      etapaNombre: "Nuevo",
      estadoCartera: "ACTIVO",
      temperatura: "CALIENTE",
      valorEstimado: 45000,
      tipoPoliza: "Seguro de Vida",
      zonaUbicacion: "Tabasco 2000",
      proximaAccionDias: -2,
      proximaAccionTexto: "Llamar para agendar cita y presentar cotización",
      etiquetas: ["VIP"],
      nota: "Escribió por Instagram pidiendo información de seguros de vida. Muy interesada.",
      vendedor: "admin",
    },
    {
      nombreCompleto: "José Luis Zurita Hernández",
      telefonoNacional: "9931234502",
      correo: "joseluis.zurita@ejemplo.com",
      origenCanal: "Facebook",
      etapaNombre: "Contactado",
      estadoCartera: "ACTIVO",
      temperatura: "TIBIO",
      valorEstimado: 120000,
      tipoPoliza: "Plan de Retiro",
      objecionPrincipal: "Está caro",
      zonaUbicacion: "Reforma",
      proximaAccionDias: 2,
      proximaAccionTexto: "Enviar opción a meses sin intereses",
      nota: "Le interesa el plan pero dice que el pago mensual está fuerte.",
      vendedor: "carlos",
    },
    {
      nombreCompleto: "Karla Patricia Magaña Cupido",
      telefonoNacional: "9931234503",
      correo: "karla.magana@ejemplo.com",
      origenCanal: "Recomendado",
      etapaNombre: "Cita agendada",
      estadoCartera: "ACTIVO",
      temperatura: "CALIENTE",
      valorEstimado: 65000,
      tipoPoliza: "Seguro de Gastos Médicos",
      zonaUbicacion: "Carrizal",
      proximaAccionDias: 1,
      proximaAccionTexto: "Confirmar cita de mañana",
      etiquetas: ["Referido"],
      nota: "La recomendó su prima. Ya tiene cita agendada para cotización a detalle.",
      vendedor: "admin",
      empresa: { nombre: "Grupo Comercial del Sureste", giroIndustria: "Comercio" },
    },
    {
      nombreCompleto: "Roberto Carlos de la Cruz",
      telefonoNacional: "9931234504",
      correo: "roberto.delacruz@ejemplo.com",
      origenCanal: "Landing",
      etapaNombre: "Propuesta enviada",
      estadoCartera: "ACTIVO",
      temperatura: "TIBIO",
      valorEstimado: 38000,
      tipoPoliza: "Seguro de Auto",
      objecionPrincipal: "Lo voy a pensar",
      zonaUbicacion: "Gaviotas",
      proximaAccionDias: -1,
      proximaAccionTexto: "Llamar para resolver dudas de la propuesta",
      nota: "Ya vio la propuesta completa, quedó de darnos respuesta y no ha contestado.",
      vendedor: "ana",
    },
    {
      nombreCompleto: "Alejandra Beltrán Córdova",
      telefonoNacional: "9931234505",
      correo: "alejandra.beltran@ejemplo.com",
      origenCanal: "Agenda Carlos Mendoza Ruiz",
      etapaNombre: "Nuevo",
      estadoCartera: "ACTIVO",
      temperatura: "FRIO",
      valorEstimado: 90000,
      tipoPoliza: "Plan Educacional",
      objecionPrincipal: "No es buen momento",
      zonaUbicacion: "Atasta",
      proximaAccionDias: 5,
      proximaAccionTexto: "Retomar contacto la próxima semana",
      nota: "Agendó sola desde la liga pública, pero pidió que la contactáramos más adelante.",
      vendedor: "carlos",
    },
    {
      nombreCompleto: "Miguel Ángel Jiménez Pérez",
      telefonoNacional: "9931234506",
      correo: "miguel.jimenez@ejemplo.com",
      origenCanal: "Instagram",
      etapaNombre: "Contactado",
      estadoCartera: "ACTIVO",
      temperatura: "TIBIO",
      valorEstimado: 55000,
      tipoPoliza: "Seguro de Vida",
      objecionPrincipal: "Tengo que consultarlo con mi pareja/socio",
      zonaUbicacion: "Indeco",
      proximaAccionDias: -3,
      proximaAccionTexto: "Preguntar si ya lo platicó en casa",
      etiquetas: ["Referido"],
      nota: "Dijo que lo iba a platicar con su esposa antes de decidir.",
      vendedor: "admin",
    },
    {
      nombreCompleto: "Fernanda Sosa Ramón",
      telefonoNacional: "9931234507",
      correo: "fernanda.sosa@ejemplo.com",
      origenCanal: "Recomendado",
      estadoCartera: "GANADO",
      temperatura: "CALIENTE",
      valorEstimado: 75000,
      tipoPoliza: "Seguro de Gastos Médicos",
      zonaUbicacion: "Centro",
      etiquetas: ["Pagó anticipo"],
      nota: "Cerró su Seguro de Gastos Médicos con anticipo y un abono. ¡Cliente feliz!",
      vendedor: "ana",
    },
    {
      nombreCompleto: "Juan Pablo Torruco Nieves",
      telefonoNacional: "9931234508",
      correo: "juanpablo.torruco@ejemplo.com",
      origenCanal: "Facebook",
      estadoCartera: "PERDIDO",
      temperatura: "FRIO",
      valorEstimado: 110000,
      tipoPoliza: "Plan de Retiro",
      zonaUbicacion: "Casa Blanca",
      nota: "Dijo que el precio no le cuadraba y se fue con la competencia.",
      vendedor: "admin",
      motivoPerdidaTexto: "Precio",
    },
    {
      nombreCompleto: "Lucía Bautista Mendoza",
      telefonoNacional: "9931234509",
      correo: "lucia.bautista@ejemplo.com",
      origenCanal: "Landing",
      estadoCartera: "ARCHIVADO",
      temperatura: "FRIO",
      valorEstimado: 30000,
      tipoPoliza: "Seguro de Auto",
      zonaUbicacion: "Reforma",
      nota: "Se archivó porque cambió de ciudad y ya no aplica la cobertura local.",
      vendedor: "carlos",
    },
    {
      nombreCompleto: "Diego Armando Ramos Cerino",
      telefonoNacional: "9931234510",
      correo: "diego.ramos@ejemplo.com",
      origenCanal: "Recomendado",
      etapaNombre: "Cita agendada",
      estadoCartera: "ACTIVO",
      temperatura: "CALIENTE",
      valorEstimado: 150000,
      tipoPoliza: "Seguro de Vida",
      zonaUbicacion: "Tabasco 2000",
      proximaAccionDias: 0,
      proximaAccionTexto: "Cita de cotización hoy por la tarde",
      nota: "Dueño de una constructora, quiere asegurar a los socios del negocio.",
      vendedor: "ana",
      empresa: { nombre: "Constructora del Grijalva", giroIndustria: "Construcción" },
    },
  ];

  const clientesCreados: Record<string, { id: string; telefono: string; nombreCompleto: string }> = {};

  for (const c of CLIENTES_EJEMPLO) {
    const telefono = numeroWhatsapp("52", c.telefonoNacional);
    const telefonoDisplay = numeroBonito("52", c.telefonoNacional);
    const vendedor = vendedorPorClave[c.vendedor];
    const motivoPerdida = c.motivoPerdidaTexto ? motivos.find((m) => m.texto === c.motivoPerdidaTexto) : undefined;

    let empresaId: string | undefined;
    if (c.empresa) {
      const empresa = await prisma.empresa.create({ data: c.empresa });
      empresaId = empresa.id;
    }

    const cliente = await prisma.cliente.create({
      data: {
        nombreCompleto: c.nombreCompleto,
        telefono,
        telefonoDisplay,
        correo: c.correo,
        origenCanal: c.origenCanal,
        estadoCartera: c.estadoCartera,
        etapaId: c.estadoCartera === "ACTIVO" ? idEtapa(c.etapaNombre ?? "Nuevo") : undefined,
        valorEstimado: c.valorEstimado,
        temperatura: c.temperatura,
        objecionPrincipal: c.objecionPrincipal,
        proximaAccion: c.proximaAccionTexto,
        proximaAccionFecha:
          c.proximaAccionDias !== undefined
            ? medianocheUtcDe(new Date(hoy.getTime() + c.proximaAccionDias * 86400000))
            : undefined,
        fechaUltimoContacto: c.estadoCartera === "ACTIVO" ? new Date(hoy.getTime() - 86400000) : undefined,
        tipoPoliza: c.tipoPoliza,
        zonaUbicacion: c.zonaUbicacion,
        notasGenerales: c.nota,
        motivoPerdidaId: motivoPerdida?.id,
        motivoPerdidaTexto: c.motivoPerdidaTexto,
        empresaId,
        vendedorId: vendedor.id,
      },
    });
    clientesCreados[c.nombreCompleto] = { id: cliente.id, telefono, nombreCompleto: c.nombreCompleto };

    await prisma.interaccionTimeline.create({
      data: {
        clienteId: cliente.id,
        tipo: "NOTA",
        descripcion: "Cliente agregado al CRM.",
        autorId: vendedor.id,
      },
    });
    if (c.nota) {
      await prisma.interaccionTimeline.create({
        data: { clienteId: cliente.id, tipo: "NOTA", descripcion: c.nota, autorId: vendedor.id },
      });
    }
    if (c.objecionPrincipal) {
      await prisma.interaccionTimeline.create({
        data: {
          clienteId: cliente.id,
          tipo: "OBJECION",
          descripcion: `Objeción registrada: ${c.objecionPrincipal}`,
          autorId: vendedor.id,
        },
      });
    }
    if (c.motivoPerdidaTexto) {
      await prisma.interaccionTimeline.create({
        data: {
          clienteId: cliente.id,
          tipo: "CAMBIO_ESTADO",
          descripcion: `Marcado como Perdido — motivo: ${c.motivoPerdidaTexto}`,
          autorId: vendedor.id,
        },
      });
    }
    if (c.estadoCartera === "GANADO") {
      await prisma.interaccionTimeline.create({
        data: { clienteId: cliente.id, tipo: "CAMBIO_ESTADO", descripcion: "Marcado como Ganado 🎉", autorId: vendedor.id },
      });
    }
    for (const nombreEtiqueta of c.etiquetas ?? []) {
      await prisma.clienteEtiqueta.create({
        data: { clienteId: cliente.id, etiquetaId: etiquetaPorNombre[nombreEtiqueta] },
      });
    }
  }
  console.log(`Listo: se crearon ${CLIENTES_EJEMPLO.length} clientes de ejemplo.`);

  // --- Citas de ejemplo (3-4, pasadas y futuras) ---
  const karla = clientesCreados["Karla Patricia Magaña Cupido"];
  const diego = clientesCreados["Diego Armando Ramos Cerino"];
  const mariaFer = clientesCreados["María Fernanda Gómez Priego"];
  const roberto = clientesCreados["Roberto Carlos de la Cruz"];

  const citas = [
    { cliente: karla, vendedor: admin, inicioHoras: 24 + 11, duracion: 45, estado: "PROGRAMADA", titulo: "Cotización de Gastos Médicos" },
    { cliente: diego, vendedor: ana, inicioHoras: 4, duracion: 45, estado: "CONFIRMADA", titulo: "Presentación Seguro de Vida — empresa" },
    { cliente: mariaFer, vendedor: admin, inicioHoras: -5 * 24, duracion: 30, estado: "COMPLETADA", titulo: "Primera llamada" },
    { cliente: roberto, vendedor: ana, inicioHoras: -10 * 24, duracion: 45, estado: "COMPLETADA", titulo: "Presentación de propuesta" },
  ];
  for (const cita of citas) {
    const inicio = new Date(hoy.getTime() + cita.inicioHoras * 3600000);
    const fin = new Date(inicio.getTime() + cita.duracion * 60000);
    await prisma.cita.create({
      data: {
        clienteId: cita.cliente.id,
        vendedorId: cita.vendedor.id,
        titulo: cita.titulo,
        inicio,
        fin,
        estado: cita.estado,
        origen: "Manual",
      },
    });
  }
  console.log(`Listo: se crearon ${citas.length} citas de ejemplo.`);

  // --- Pagos de ejemplo (4-6, con parcialidades y uno vencido) ---
  const fernanda = clientesCreados["Fernanda Sosa Ramón"];
  const miguel = clientesCreados["Miguel Ángel Jiménez Pérez"];
  const joseLuis = clientesCreados["José Luis Zurita Hernández"];
  let folio = 1;

  async function crearPago(datos: {
    cliente: { id: string };
    monto: number;
    metodoNombre: string;
    estatus: string;
    concepto: string;
    diasFechaPago?: number;
    diasVencimiento?: number;
  }) {
    const metodo = metodoPorNombre(datos.metodoNombre);
    await prisma.pago.create({
      data: {
        clienteId: datos.cliente.id,
        folio: folio++,
        monto: datos.monto,
        metodoId: metodo?.id,
        metodoTexto: metodo?.nombre ?? datos.metodoNombre,
        estatus: datos.estatus,
        concepto: datos.concepto,
        fechaPago:
          datos.diasFechaPago !== undefined
            ? medianocheUtcDe(new Date(hoy.getTime() + datos.diasFechaPago * 86400000))
            : undefined,
        fechaVencimiento:
          datos.diasVencimiento !== undefined
            ? medianocheUtcDe(new Date(hoy.getTime() + datos.diasVencimiento * 86400000))
            : undefined,
        registradoPorId: admin.id,
      },
    });
  }

  await crearPago({ cliente: fernanda, monto: 30000, metodoNombre: "Transferencia", estatus: "PAGADO", concepto: "Anticipo", diasFechaPago: -15 });
  await crearPago({ cliente: fernanda, monto: 45000, metodoNombre: "Meses sin intereses", estatus: "PAGADO", concepto: "Segundo abono", diasFechaPago: -2 });
  await crearPago({ cliente: karla, monto: 20000, metodoNombre: "Tarjeta", estatus: "PAGADO", concepto: "Anticipo", diasFechaPago: -1 });
  await crearPago({ cliente: diego, monto: 50000, metodoNombre: "Liga de pago (Stripe/Mercado Pago)", estatus: "PENDIENTE", concepto: "Primer pago", diasVencimiento: 7 });
  await crearPago({ cliente: miguel, monto: 18000, metodoNombre: "Transferencia", estatus: "PENDIENTE", concepto: "Anticipo", diasVencimiento: -4 });
  await crearPago({ cliente: joseLuis, monto: 40000, metodoNombre: "Meses sin intereses", estatus: "PENDIENTE", concepto: "Primera mensualidad", diasVencimiento: 10 });
  console.log("Listo: se crearon 6 pagos de ejemplo (incluye parcialidades y un vencido).");

  // --- Archivo de ejemplo (comprobante simulado) ---
  await prisma.archivo.create({
    data: {
      clienteId: fernanda.id,
      nombreArchivo: "comprobante_anticipo.png",
      etiqueta: "COMPROBANTE",
      tipoMime: "image/png",
      tamanoBytes: 95,
      datosBase64: PNG_1X1,
      subidoPorId: admin.id,
    },
  });
  console.log("Listo: se subió un archivo de ejemplo.");

  // --- Historial de 6 meses hacia atrás (tendencia creciente) para la
  // gráfica de crecimiento del tablero (función 11) ---
  const HISTORIAL_MESES = [
    { mesesAtras: 5, clientes: 1, ingreso: 60000 },
    { mesesAtras: 4, clientes: 1, ingreso: 78000 },
    { mesesAtras: 3, clientes: 2, ingreso: 145000 },
    { mesesAtras: 2, clientes: 2, ingreso: 168000 },
    { mesesAtras: 1, clientes: 2, ingreso: 205000 },
  ];
  const nombresHistoricos = [
    "Patricia Cerino Álvarez",
    "Eduardo Priego Sánchez",
    "Rosa Isela Domínguez",
    "Hugo Alberto Magaña",
    "Claudia Wade Torruco",
    "Fernando Cupido Ballinas",
    "Marisol Ramón Gutiérrez",
    "Antonio Nieves Bautista",
  ];
  let indiceNombre = 0;
  let folioHistorico = folio;
  const vendedoresRotacion = [admin, carlos, ana];

  for (const [indiceMes, mes] of HISTORIAL_MESES.entries()) {
    const mesBase = subMonths(hoy, mes.mesesAtras);
    const fechaDelMes = new Date(mesBase.getFullYear(), mesBase.getMonth(), 12);
    const montoPorCliente = Math.round(mes.ingreso / mes.clientes);

    for (let i = 0; i < mes.clientes; i++) {
      const nombre = nombresHistoricos[indiceNombre % nombresHistoricos.length];
      indiceNombre += 1;
      const telNacional = String(9930000000 + indiceNombre).slice(-10);
      const vendedor = vendedoresRotacion[indiceNombre % vendedoresRotacion.length];

      const clienteHistorico = await prisma.cliente.create({
        data: {
          nombreCompleto: nombre,
          telefono: numeroWhatsapp("52", telNacional),
          telefonoDisplay: numeroBonito("52", telNacional),
          origenCanal: ["Instagram", "Facebook", "Recomendado", "Landing"][indiceNombre % 4],
          estadoCartera: "GANADO",
          temperatura: "CALIENTE",
          valorEstimado: montoPorCliente,
          tipoPoliza: ["Seguro de Vida", "Seguro de Auto", "Plan de Retiro", "Seguro de Gastos Médicos"][indiceNombre % 4],
          zonaUbicacion: "Villahermosa",
          vendedorId: vendedor.id,
        },
      });
      await forzarActualizadoEnCliente(clienteHistorico.id, fechaDelMes);

      const metodo = metodoPorNombre("Transferencia");
      await prisma.pago.create({
        data: {
          clienteId: clienteHistorico.id,
          folio: folioHistorico++,
          monto: montoPorCliente,
          metodoId: metodo?.id,
          metodoTexto: metodo?.nombre ?? "Transferencia",
          estatus: "PAGADO",
          concepto: "Pago de póliza",
          fechaPago: fechaDelMes,
          registradoPorId: vendedor.id,
        },
      });
    }
    console.log(`Listo: historial de hace ${mes.mesesAtras} mes(es) — ${indiceMes + 1}/${HISTORIAL_MESES.length}.`);
  }
  console.log("Listo: se cargó el historial de los últimos 6 meses para la gráfica de crecimiento.");

  console.log("\n=== Datos de ejemplo listos ===");
  console.log("Vendedores de muestra (contraseña temporal para ambos: Vendedor#2026):");
  console.log(`  ${carlos.nombre} — ${carlos.correo}`);
  console.log(`  ${ana.nombre} — ${ana.correo}`);
}

async function main() {
  await crearCuentaAdmin();
  await asegurarConfiguracionNegocio();
  await asegurarEtapasEmbudo();
  await asegurarMetodosPago();
  await asegurarMotivosPerdida();
  await asegurarPlantillasSistema();
  await asegurarSlugsAgenda();
  await crearDatosDeEjemplo();
}

main()
  .catch((error) => {
    console.error("Fallo el sembrado:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
