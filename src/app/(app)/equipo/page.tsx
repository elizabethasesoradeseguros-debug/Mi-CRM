import type { Metadata } from "next";
import { UserCog } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { obtenerAvancePorVendedor } from "@/lib/metas";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { formatoMoneda } from "@/lib/moneda";
import { SemaforoAvance } from "@/app/(app)/admin/actividad/_componentes/SemaforoAvance";

export const metadata: Metadata = { title: "Equipo" };

export default async function PaginaEquipo() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  // Aislamiento por rol de verdad: un vendedor solo ve su propio avance, no
  // el de sus compañeros (ver 4.bis-C).
  const vendedorIds = sesion.user.rol === "VENDEDOR" ? [sesion.user.id] : undefined;

  const [avance, configuracion] = await Promise.all([
    obtenerAvancePorVendedor(vendedorIds),
    obtenerConfiguracion(),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-texto">Equipo</h1>
        <p className="text-texto-suave">Tu gente y sus metas</p>
      </div>

      {avance.length === 0 ? (
        <EstadoVacio icono={<UserCog />} titulo="Todavía no hay nadie más" descripcion="Cuando el admin dé de alta a tu equipo, aparecerán aquí." />
      ) : (
        <div className="space-y-3">
          {avance.map((v) => (
            <Tarjeta key={v.id} padding="md" className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className="flex size-11 items-center justify-center rounded-full text-lg font-semibold text-stone-900"
                  style={{ backgroundColor: v.avatarColor }}
                  aria-hidden="true"
                >
                  {v.nombre.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold text-texto">{v.nombre}</p>
                  <p className="text-sm text-texto-suave">
                    {formatoMoneda(v.ganadoMonto, configuracion.moneda)} este mes · {v.ganadoClientes} cliente(s) ganado(s)
                    {v.metaMensualMonto ? ` de ${formatoMoneda(v.metaMensualMonto, configuracion.moneda)}` : ""}
                  </p>
                  {(v.clientesEnRiesgo > 0 || v.pagosVencidos > 0) && (
                    <p className="text-sm text-advertencia">
                      {v.clientesEnRiesgo > 0 ? `${v.clientesEnRiesgo} cliente(s) en riesgo` : ""}
                      {v.clientesEnRiesgo > 0 && v.pagosVencidos > 0 ? " · " : ""}
                      {v.pagosVencidos > 0 ? `${v.pagosVencidos} pago(s) vencido(s)` : ""}
                    </p>
                  )}
                </div>
              </div>
              <SemaforoAvance porcentaje={v.porcentaje} semaforo={v.semaforo} />
            </Tarjeta>
          ))}
        </div>
      )}
    </div>
  );
}
