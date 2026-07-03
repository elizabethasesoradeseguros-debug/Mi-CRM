import type { Metadata } from "next";
import Link from "next/link";
import { Search, UserPlus, Users, Star, Upload, Download, RotateCcw, Trash2, SlidersHorizontal } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { filtroPorRol } from "@/lib/permisos";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { ClienteLink } from "@/components/ClienteLink";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { Entrada, Seleccion } from "@/components/ui/Campo";
import { Boton } from "@/components/ui/Boton";
import { ChipFiltro } from "@/components/listas/ChipFiltro";
import { ControlesPaginacion } from "@/components/listas/ControlesPaginacion";
import { BarraVistasGuardadas } from "@/components/listas/BarraVistasGuardadas";
import { TablaClientesSeleccionable } from "./_componentes/TablaClientesSeleccionable";
import { conQuery } from "@/lib/query";
import { medianocheUtcDe } from "@/lib/fechas";
import { TEMPERATURA_INFO, TEMPERATURAS } from "@/lib/constantes";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Clientes" };

const POR_PAGINA = 25;

const ORDENES = [
  { valor: "reciente", etiqueta: "Más reciente" },
  { valor: "nombre", etiqueta: "Nombre (A–Z)" },
  { valor: "valor", etiqueta: "Valor (mayor primero)" },
  { valor: "proximaAccion", etiqueta: "Próxima acción (más urgente primero)" },
] as const;

interface ParametrosBusqueda {
  q?: string;
  pagina?: string;
  etiqueta?: string;
  etapa?: string;
  temperatura?: string;
  origen?: string;
  vendedor?: string;
  estatusPago?: string;
  valorMin?: string;
  valorMax?: string;
  accionVencida?: string;
  orden?: string;
}

export default async function PaginaClientes({
  searchParams,
}: {
  searchParams: Promise<ParametrosBusqueda>;
}) {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const sp = await searchParams;
  const busqueda = (sp.q ?? "").trim();
  const pagina = Math.max(1, Number(sp.pagina) || 1);
  const orden = ORDENES.some((o) => o.valor === sp.orden) ? sp.orden! : "reciente";
  const esAdmin = sesion.user.rol === "ADMIN";

  const filtroBase = {
    eliminadoEn: null,
    estadoCartera: { not: "ARCHIVADO" },
    ...filtroPorRol(sesion.user),
    ...(busqueda
      ? {
          OR: [
            { nombreCompleto: { contains: busqueda } },
            { telefono: { contains: busqueda } },
            { correo: { contains: busqueda } },
            { empresa: { nombre: { contains: busqueda } } },
          ],
        }
      : {}),
    ...(sp.etiqueta ? { etiquetas: { some: { etiquetaId: sp.etiqueta } } } : {}),
    ...(sp.etapa ? { etapaId: sp.etapa } : {}),
    ...(sp.temperatura ? { temperatura: sp.temperatura } : {}),
    ...(sp.origen ? { origenCanal: sp.origen } : {}),
    ...(esAdmin && sp.vendedor ? { vendedorId: sp.vendedor } : {}),
    ...(sp.estatusPago === "VENCIDO"
      ? { pagos: { some: { eliminadoEn: null, estatus: "PENDIENTE", fechaVencimiento: { lt: new Date() } } } }
      : sp.estatusPago
        ? { pagos: { some: { eliminadoEn: null, estatus: sp.estatusPago } } }
        : {}),
    ...(sp.valorMin ? { valorEstimado: { gte: Number(sp.valorMin) } } : {}),
    ...(sp.valorMax ? { valorEstimado: { lte: Number(sp.valorMax) } } : {}),
    ...(sp.accionVencida === "1" ? { proximaAccionFecha: { lt: medianocheUtcDe() } } : {}),
  };

  const ordenPrisma =
    orden === "nombre"
      ? { nombreCompleto: "asc" as const }
      : orden === "valor"
        ? { valorEstimado: "desc" as const }
        : orden === "proximaAccion"
          ? { proximaAccionFecha: "asc" as const }
          : { actualizadoEn: "desc" as const };

  const [
    clientes,
    total,
    configuracion,
    favoritos,
    etapas,
    etiquetas,
    vendedores,
    origenes,
    vistasGuardadasCrudas,
  ] = await Promise.all([
    prisma.cliente.findMany({
      where: filtroBase,
      include: { empresa: true, vendedor: { select: { nombre: true } } },
      orderBy: ordenPrisma,
      skip: (pagina - 1) * POR_PAGINA,
      take: POR_PAGINA,
    }),
    prisma.cliente.count({ where: filtroBase }),
    obtenerConfiguracion(),
    prisma.clienteFavorito.findMany({
      where: { usuarioId: sesion.user.id, cliente: { eliminadoEn: null, estadoCartera: { not: "ARCHIVADO" } } },
      include: { cliente: true },
      orderBy: { creadoEn: "desc" },
    }),
    prisma.etapaEmbudo.findMany({ where: { archivada: false }, orderBy: { orden: "asc" } }),
    prisma.etiqueta.findMany({ orderBy: { nombre: "asc" } }),
    esAdmin
      ? prisma.usuario.findMany({ where: { activo: true, eliminadoEn: null }, orderBy: { nombre: "asc" } })
      : Promise.resolve(undefined),
    prisma.cliente.findMany({
      where: { eliminadoEn: null, ...filtroPorRol(sesion.user) },
      distinct: ["origenCanal"],
      select: { origenCanal: true },
      orderBy: { origenCanal: "asc" },
    }),
    prisma.vistaGuardada.findMany({
      where: { usuarioId: sesion.user.id, pantalla: "clientes" },
      orderBy: { creadoEn: "desc" },
    }),
  ]);

  const filasClientes = clientes.map((c) => ({
    id: c.id,
    nombreCompleto: c.nombreCompleto,
    valorEstimado: c.valorEstimado,
    temperatura: c.temperatura,
    proximaAccionFecha: c.proximaAccionFecha,
    estadoCartera: c.estadoCartera,
    empresaNombre: c.empresa?.nombre ?? null,
    telefonoDisplay: c.telefonoDisplay,
  }));

  const spPlano: Record<string, string | undefined> = {
    q: sp.q,
    etiqueta: sp.etiqueta,
    etapa: sp.etapa,
    temperatura: sp.temperatura,
    origen: sp.origen,
    vendedor: sp.vendedor,
    estatusPago: sp.estatusPago,
    valorMin: sp.valorMin,
    valorMax: sp.valorMax,
    accionVencida: sp.accionVencida,
    orden: sp.orden,
  };

  const vistasGuardadas = vistasGuardadasCrudas.map((v) => {
    let query = "";
    try {
      query = (JSON.parse(v.filtrosJson) as { query?: string }).query ?? "";
    } catch {
      query = "";
    }
    return { id: v.id, nombre: v.nombre, query };
  });

  const nombreEtapa = etapas.find((e) => e.id === sp.etapa)?.nombre;
  const nombreVendedor = vendedores?.find((v) => v.id === sp.vendedor)?.nombre;
  const hayFiltrosActivos =
    sp.etapa || sp.temperatura || sp.origen || sp.vendedor || sp.estatusPago || sp.valorMin || sp.valorMax || sp.accionVencida;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-texto">Clientes</h1>
          <p className="text-texto-suave">Todas tus personas en un solo lugar</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/clientes/reactivar">
            <Boton variante="secundario" iconoIzquierda={<RotateCcw className="size-4" />}>Para reactivar</Boton>
          </Link>
          <Link href="/clientes/importar">
            <Boton variante="secundario" iconoIzquierda={<Upload className="size-4" />}>Importar</Boton>
          </Link>
          <a href="/api/exportar/clientes">
            <Boton variante="secundario" iconoIzquierda={<Download className="size-4" />}>Exportar</Boton>
          </a>
          <Link href="/papelera">
            <Boton variante="secundario" iconoIzquierda={<Trash2 className="size-4" />}>Papelera</Boton>
          </Link>
          <Link href="/clientes/nuevo">
            <Boton iconoIzquierda={<UserPlus className="size-4" />}>Agregar cliente</Boton>
          </Link>
        </div>
      </div>

      {favoritos.length > 0 && (
        <div className="rounded-tarjeta border border-advertencia/30 bg-advertencia/5 p-4">
          <p className="mb-2 flex items-center gap-1.5 font-semibold text-texto">
            <Star className="size-4 fill-advertencia text-advertencia" aria-hidden="true" /> Mis favoritos
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-1">
            {favoritos.map((f) => (
              <ClienteLink key={f.clienteId} id={f.cliente.id} nombre={f.cliente.nombreCompleto} className="text-sm" />
            ))}
          </div>
        </div>
      )}

      <form className="flex gap-2" action="/clientes">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-texto-suave" aria-hidden="true" />
          <Entrada name="q" defaultValue={busqueda} placeholder="Busca por nombre, teléfono, correo o empresa…" className="pl-10" />
        </div>
        <Boton type="submit" variante="secundario">Buscar</Boton>
      </form>

      <details className="rounded-tarjeta border border-borde">
        <summary className="area-toque flex cursor-pointer list-none items-center gap-1.5 px-4 py-3 text-sm font-medium text-texto">
          <SlidersHorizontal className="size-4" aria-hidden="true" /> Filtros y orden
        </summary>
        <form action="/clientes" className="grid grid-cols-1 gap-3 border-t border-borde p-4 sm:grid-cols-2 lg:grid-cols-4">
          <input type="hidden" name="q" value={busqueda} />
          <Seleccion name="etapa" defaultValue={sp.etapa ?? ""}>
            <option value="">Cualquier etapa</option>
            {etapas.map((e) => (
              <option key={e.id} value={e.id}>{e.nombre}</option>
            ))}
          </Seleccion>
          <Seleccion name="temperatura" defaultValue={sp.temperatura ?? ""}>
            <option value="">Cualquier temperatura</option>
            {TEMPERATURAS.map((t) => (
              <option key={t} value={t}>{TEMPERATURA_INFO[t].emoji} {TEMPERATURA_INFO[t].etiqueta}</option>
            ))}
          </Seleccion>
          <Seleccion name="origen" defaultValue={sp.origen ?? ""}>
            <option value="">Cualquier origen</option>
            {origenes.map((o) => (
              <option key={o.origenCanal} value={o.origenCanal}>{o.origenCanal}</option>
            ))}
          </Seleccion>
          {esAdmin && (
            <Seleccion name="vendedor" defaultValue={sp.vendedor ?? ""}>
              <option value="">Cualquier vendedor</option>
              {vendedores?.map((v) => (
                <option key={v.id} value={v.id}>{v.nombre}</option>
              ))}
            </Seleccion>
          )}
          <Seleccion name="estatusPago" defaultValue={sp.estatusPago ?? ""}>
            <option value="">Cualquier estatus de pago</option>
            <option value="PENDIENTE">Con pago pendiente</option>
            <option value="VENCIDO">Con pago vencido</option>
            <option value="PAGADO">Con algún pago pagado</option>
          </Seleccion>
          <Entrada name="valorMin" type="number" min={0} placeholder="Valor mínimo" defaultValue={sp.valorMin ?? ""} />
          <Entrada name="valorMax" type="number" min={0} placeholder="Valor máximo" defaultValue={sp.valorMax ?? ""} />
          <Seleccion name="orden" defaultValue={orden}>
            {ORDENES.map((o) => (
              <option key={o.valor} value={o.valor}>{o.etiqueta}</option>
            ))}
          </Seleccion>
          <label className="area-toque flex items-center gap-2 text-sm text-texto">
            <input type="checkbox" name="accionVencida" value="1" defaultChecked={sp.accionVencida === "1"} />
            Con próxima acción vencida
          </label>
          <div className="col-span-full flex gap-2">
            <Boton type="submit" tamano="sm">Aplicar filtros</Boton>
            {(hayFiltrosActivos || busqueda) && (
              <Link href="/clientes">
                <Boton type="button" variante="secundario" tamano="sm">Limpiar filtros</Boton>
              </Link>
            )}
          </div>
        </form>
      </details>

      {hayFiltrosActivos && (
        <div className="flex flex-wrap items-center gap-2">
          {nombreEtapa && <ChipFiltro etiqueta={`Etapa: ${nombreEtapa}`} href={`/clientes${conQuery(spPlano, { etapa: null, pagina: null })}`} />}
          {sp.temperatura && (
            <ChipFiltro
              etiqueta={`Temperatura: ${TEMPERATURA_INFO[sp.temperatura as keyof typeof TEMPERATURA_INFO]?.etiqueta ?? sp.temperatura}`}
              href={`/clientes${conQuery(spPlano, { temperatura: null, pagina: null })}`}
            />
          )}
          {sp.origen && <ChipFiltro etiqueta={`Origen: ${sp.origen}`} href={`/clientes${conQuery(spPlano, { origen: null, pagina: null })}`} />}
          {nombreVendedor && <ChipFiltro etiqueta={`Vendedor: ${nombreVendedor}`} href={`/clientes${conQuery(spPlano, { vendedor: null, pagina: null })}`} />}
          {sp.estatusPago && <ChipFiltro etiqueta={`Pago: ${sp.estatusPago}`} href={`/clientes${conQuery(spPlano, { estatusPago: null, pagina: null })}`} />}
          {sp.valorMin && <ChipFiltro etiqueta={`Desde $${sp.valorMin}`} href={`/clientes${conQuery(spPlano, { valorMin: null, pagina: null })}`} />}
          {sp.valorMax && <ChipFiltro etiqueta={`Hasta $${sp.valorMax}`} href={`/clientes${conQuery(spPlano, { valorMax: null, pagina: null })}`} />}
          {sp.accionVencida === "1" && <ChipFiltro etiqueta="Acción vencida" href={`/clientes${conQuery(spPlano, { accionVencida: null, pagina: null })}`} />}
        </div>
      )}

      <BarraVistasGuardadas pantalla="clientes" basePath="/clientes" vistas={vistasGuardadas} />

      {etiquetas.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/clientes"
            className={cn(
              "rounded-full border px-3 py-1 text-sm font-medium",
              !sp.etiqueta ? "border-marca bg-marca/15 text-texto" : "border-borde-fuerte text-texto-suave hover:bg-borde/40"
            )}
          >
            Todas las etiquetas
          </Link>
          {etiquetas.map((etiqueta) => (
            <Link
              key={etiqueta.id}
              href={`/clientes${conQuery(spPlano, { etiqueta: etiqueta.id, pagina: null })}`}
              className={cn(
                "rounded-full border px-3 py-1 text-sm font-medium",
                sp.etiqueta === etiqueta.id ? "border-marca bg-marca/15 text-texto" : "border-borde-fuerte text-texto-suave hover:bg-borde/40"
              )}
              style={sp.etiqueta === etiqueta.id ? { borderColor: etiqueta.color } : undefined}
            >
              {etiqueta.nombre}
            </Link>
          ))}
        </div>
      )}

      {clientes.length === 0 ? (
        <EstadoVacio
          icono={<Users />}
          titulo={busqueda || hayFiltrosActivos ? "Ningún cliente con estos filtros" : "Aún no tienes clientes"}
          descripcion={
            busqueda || hayFiltrosActivos
              ? "Prueba quitar alguno."
              : "Agrega tu primer cliente para empezar a darle seguimiento."
          }
          accion={
            <Link href="/clientes/nuevo">
              <Boton iconoIzquierda={<UserPlus className="size-4" />}>+ Nuevo cliente</Boton>
            </Link>
          }
        />
      ) : (
        <TablaClientesSeleccionable
          clientes={filasClientes}
          moneda={configuracion.moneda}
          etapas={etapas}
          vendedores={vendedores}
          etiquetas={etiquetas}
          esAdmin={esAdmin}
        />
      )}

      <ControlesPaginacion basePath="/clientes" searchParams={spPlano} pagina={pagina} porPagina={POR_PAGINA} total={total} />
    </div>
  );
}
