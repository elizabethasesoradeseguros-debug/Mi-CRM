import type { Metadata } from "next";
import {
  Target,
  TrendingUp,
  Compass,
  MapPinned,
  XCircle,
  Trophy,
  Flame,
  Sparkles,
} from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { obtenerDatosTablero } from "@/lib/tablero";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Insignia } from "@/components/ui/Insignia";
import { InfoTooltip } from "@/components/ui/InfoTooltip";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { formatoMoneda } from "@/lib/moneda";
import { GraficaCrecimiento } from "./_componentes/GraficaCrecimiento";
import { MapaCalorEmbudo } from "./_componentes/MapaCalorEmbudo";
import { TablaRanking } from "./_componentes/TablaRanking";
import { MetricaGrande } from "./_componentes/MetricaGrande";

export const metadata: Metadata = { title: "Tablero" };

const TONE_SEMAFORO = { verde: "exito", ambar: "advertencia", rojo: "peligro" } as const;

export default async function PaginaTablero() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const datos = await obtenerDatosTablero(sesion.user);
  const numeroEntero = (v: number) => v.toLocaleString("es-MX");
  const dinero = (v: number) => formatoMoneda(v, datos.moneda);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-texto">Tablero</h1>
        <p className="text-texto-suave">¿Vas a cerrar el mes?</p>
      </div>

      {datos.metaGeneral && (
        <Tarjeta padding="lg">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <p className="flex items-center gap-1.5 font-semibold text-texto">
              <Target className="size-4 text-marca" aria-hidden="true" /> Meta del mes
            </p>
            <span className="text-sm text-texto-suave">
              {datos.metaGeneral.porcentaje}% · faltan {datos.metaGeneral.diasRestantes} día(s)
            </span>
          </div>
          <div className="mb-2 h-3 overflow-hidden rounded-full bg-borde">
            <div
              className="h-full rounded-full bg-marca transition-all"
              style={{ width: `${datos.metaGeneral.porcentaje}%` }}
            />
          </div>
          <p className="text-sm text-texto-suave">
            Vas en{" "}
            {datos.metaGeneral.tipoDinero
              ? dinero(datos.metaGeneral.avance)
              : `${numeroEntero(datos.metaGeneral.avance)} cliente(s)`}{" "}
            de{" "}
            {datos.metaGeneral.tipoDinero
              ? dinero(datos.metaGeneral.meta)
              : `${numeroEntero(datos.metaGeneral.meta)} cliente(s)`}
          </p>
        </Tarjeta>
      )}

      {datos.pronostico.meta !== null && (
        <Tarjeta padding="lg">
          <div className="mb-1 flex items-center gap-1.5">
            <Compass className="size-4 text-marca" aria-hidden="true" />
            <p className="font-semibold text-texto">Pronóstico de cierre del mes</p>
            <InfoTooltip>
              Suma el valor de tu embudo activo ponderado por qué tan avanzada está cada etapa, y lo compara
              contra tu meta.
            </InfoTooltip>
            {datos.pronostico.semaforo && (
              <Insignia tone={TONE_SEMAFORO[datos.pronostico.semaforo]} className="ml-auto">
                {datos.pronostico.semaforo === "verde" ? "Vas a llegar" : datos.pronostico.semaforo === "ambar" ? "Ajustado" : "Te falta"}
              </Insignia>
            )}
          </div>
          <p className="text-sm text-texto-suave">{datos.pronostico.frase}</p>
        </Tarjeta>
      )}

      {/* Bento grid de números grandes (función 11) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <MetricaGrande etiqueta="Nuevos interesados" metrica={datos.numeros.nuevosInteresados} formatoValor={numeroEntero} />
        <MetricaGrande etiqueta="Citas agendadas" metrica={datos.numeros.citasAgendadas} formatoValor={numeroEntero} />
        <MetricaGrande etiqueta="Propuestas enviadas" metrica={datos.numeros.propuestasEnviadas} formatoValor={numeroEntero} />
        <MetricaGrande etiqueta="Clientes ganados" metrica={datos.numeros.clientesGanados} formatoValor={numeroEntero} />
        <MetricaGrande etiqueta="Ingresos cobrados" metrica={datos.numeros.ingresosCobrados} formatoValor={dinero} />
        <Tarjeta padding="md">
          <p className="text-sm text-texto-suave">Pagos pendientes / vencidos</p>
          <p className="mt-1 text-2xl font-bold text-texto">
            {datos.numeros.pagosPendientesCantidad} <span className="text-base font-normal text-texto-suave">({dinero(datos.numeros.pagosPendientesMonto)})</span>
          </p>
          {datos.numeros.pagosVencidosCantidad > 0 && (
            <p className="mt-1 text-xs font-medium text-peligro">
              {datos.numeros.pagosVencidosCantidad} vencido(s) · {dinero(datos.numeros.pagosVencidosMonto)}
            </p>
          )}
        </Tarjeta>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Tarjeta padding="md">
          <p className="text-sm text-texto-suave">Tasa de cierre del mes</p>
          <p className="mt-1 text-2xl font-bold text-texto">
            {datos.tasaCierrePct === null ? "—" : `${datos.tasaCierrePct}%`}
          </p>
        </Tarjeta>
        <Tarjeta padding="md">
          <p className="text-sm text-texto-suave">Valor del embudo (dinero vivo)</p>
          <p className="mt-1 text-2xl font-bold text-texto">{dinero(datos.valorEmbudo)}</p>
        </Tarjeta>
      </div>

      {/* Crecimiento mes a mes */}
      <Tarjeta padding="lg">
        <div className="mb-3 flex items-center gap-1.5">
          <TrendingUp className="size-5 text-marca" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-texto">Crecimiento — últimos 6 meses</h2>
        </div>
        {!datos.suficienteHistorial && (
          <p className="mb-2 text-sm text-texto-suave">Aún juntando historial, esto se llena solo 🌱</p>
        )}
        <GraficaCrecimiento datos={datos.crecimiento6Meses} moneda={datos.moneda} />
      </Tarjeta>

      {/* De dónde llegan mis clientes */}
      <Tarjeta padding="lg">
        <div className="mb-3 flex items-center gap-1.5">
          <MapPinned className="size-5 text-marca" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-texto">De dónde llegan mis clientes</h2>
        </div>
        {datos.origenes.length === 0 ? (
          <EstadoVacio icono={<MapPinned />} titulo="Sin leads este mes todavía" />
        ) : (
          <ul className="divide-y divide-borde">
            {datos.origenes.map((o) => (
              <li key={o.canal} className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-sm">
                <span className="font-medium text-texto">{o.canal}</span>
                <span className="text-texto-suave">
                  {o.leads} lead(s) · {dinero(o.dinero)}
                  {o.cambioPct !== null && (
                    <span className={o.cambioPct >= 0 ? "ml-2 text-exito" : "ml-2 text-peligro"}>
                      {o.cambioPct >= 0 ? "▲" : "▼"} {Math.abs(o.cambioPct)}%
                    </span>
                  )}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Tarjeta>

      {/* Por qué perdemos ventas */}
      <Tarjeta padding="lg">
        <div className="mb-3 flex items-center gap-1.5">
          <XCircle className="size-5 text-peligro" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-texto">Por qué perdemos ventas</h2>
        </div>
        {datos.motivosPerdida.length === 0 ? (
          <EstadoVacio icono={<Sparkles />} titulo="Sin pérdidas este mes 🎉" />
        ) : (
          <ul className="space-y-2">
            {datos.motivosPerdida.map((m) => {
              const maximo = Math.max(...datos.motivosPerdida.map((x) => x.cantidad));
              return (
                <li key={m.motivo}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-texto">{m.motivo}</span>
                    <span className="text-texto-suave">{m.cantidad}</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-borde">
                    <div className="h-full rounded-full bg-peligro" style={{ width: `${(m.cantidad / maximo) * 100}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Tarjeta>

      {sesion.user.rol !== "VENDEDOR" && (
        <Tarjeta padding="lg">
          <div className="mb-3 flex items-center gap-1.5">
            <Trophy className="size-5 text-acento-completados" aria-hidden="true" />
            <h2 className="text-lg font-semibold text-texto">Ranking del equipo</h2>
          </div>
          <TablaRanking ranking={datos.ranking} mostrarComision={datos.mostrarComision} moneda={datos.moneda} />
        </Tarjeta>
      )}

      {/* Mapa de calor del embudo */}
      <Tarjeta padding="lg">
        <div className="mb-3 flex items-center gap-1.5">
          <Flame className="size-5 text-acento-embudo" aria-hidden="true" />
          <h2 className="text-lg font-semibold text-texto">Mapa de calor del embudo</h2>
          <InfoTooltip>Entre más caliente el color, más días llevan esos clientes sin avanzar de etapa.</InfoTooltip>
        </div>
        <MapaCalorEmbudo etapas={datos.mapaCalorEtapas} moneda={datos.moneda} />
      </Tarjeta>
    </div>
  );
}
