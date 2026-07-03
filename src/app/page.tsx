import type { Metadata } from "next";
import { CheckCircle2, ShieldCheck, Users2, Star } from "lucide-react";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { obtenerVendedorPrincipal } from "@/lib/vendedorPrincipal";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { FormularioAgendar } from "@/components/publico/FormularioAgendar";

export async function generateMetadata(): Promise<Metadata> {
  const configuracion = await obtenerConfiguracion();
  const titulo = `${configuracion.nombreNegocio} — Agenda tu cita`;
  const descripcion = `${configuracion.giroIndustria}. Agenda una llamada gratuita y te ayudamos a elegir la mejor opción para ti.`;
  return {
    title: titulo,
    description: descripcion,
    openGraph: { title: titulo, description: descripcion, type: "website" },
    twitter: { card: "summary_large_image", title: titulo, description: descripcion },
  };
}

const TESTIMONIOS = [
  {
    nombre: "Rosa M.",
    texto: "Me explicó todo clarísimo y en 20 minutos ya tenía mi póliza de gastos médicos lista.",
  },
  {
    nombre: "Carlos T.",
    texto: "Le urgía a mi familia el seguro de vida y nos atendió el mismo día. Muy recomendada.",
  },
  {
    nombre: "Daniela R.",
    texto: "El plan de retiro que me armó quedó perfecto para lo que ganaba y lo que quería ahorrar.",
  },
];

export default async function PaginaInicio({
  searchParams,
}: {
  searchParams: Promise<{ canal?: string }>;
}) {
  const [configuracion, vendedor, { canal }] = await Promise.all([
    obtenerConfiguracion(),
    obtenerVendedorPrincipal(),
    searchParams,
  ]);

  if (!vendedor) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-fondo px-4">
        <EstadoVacio
          icono={<Users2 />}
          titulo="Estamos por abrir"
          descripcion="Vuelve pronto — estamos terminando de preparar todo."
        />
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-fondo">
      {/* Encabezado — arriba del todo, una sola llamada a la acción (función 1) */}
      <section className="mx-auto flex max-w-5xl flex-col items-center gap-8 px-4 pb-12 pt-16 text-center sm:pt-24">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-marca text-2xl font-bold text-stone-900">
          {configuracion.nombreNegocio.charAt(0).toUpperCase()}
        </div>
        <div className="space-y-3">
          <h1 className="text-3xl font-bold leading-tight text-texto sm:text-5xl">
            Protege lo que más te importa con {configuracion.nombreNegocio}
          </h1>
          <p className="mx-auto max-w-xl text-lg text-texto-suave">
            Seguros de vida, gastos médicos, auto y planes de retiro y educacionales, hechos a tu
            medida en {configuracion.husoHorario.includes("Mexico") ? "Villahermosa, Tabasco" : "tu ciudad"}.
          </p>
        </div>
        <a
          href="#agendar"
          className="area-toque inline-flex items-center justify-center rounded-xl bg-marca px-8 py-4 text-lg font-bold text-stone-900 shadow-elevada transition-transform hover:brightness-95 active:scale-[0.99]"
        >
          Agenda tu cita
        </a>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-texto-suave">
          <span className="flex items-center gap-1.5">
            <CheckCircle2 className="size-4 text-exito" aria-hidden="true" /> +500 clientes atendidos
          </span>
          <span className="flex items-center gap-1.5">
            <ShieldCheck className="size-4 text-exito" aria-hidden="true" /> Asesoría sin costo
          </span>
          <span className="flex items-center gap-1.5">
            <Star className="size-4 fill-advertencia text-advertencia" aria-hidden="true" /> 4.9/5 de satisfacción
          </span>
        </div>
      </section>

      {/* Calendario + formulario corto, visible sin bajar mucho */}
      <section id="agendar" className="mx-auto max-w-lg scroll-mt-8 px-4 pb-16">
        <div className="vidrio rounded-tarjeta p-6 shadow-elevada">
          <h2 className="mb-1 text-center text-xl font-bold text-texto">Agenda tu llamada gratuita</h2>
          <p className="mb-5 text-center text-sm text-texto-suave">
            Sin compromiso. Te contactamos en menos de 24 horas.
          </p>
          <FormularioAgendar
            vendedorId={vendedor.id}
            nombreVendedorMostrado={configuracion.nombreNegocio}
            origen="Landing"
            utmCanal={canal}
            whatsappNegocio={configuracion.whatsappNegocio}
          />
        </div>
      </section>

      {/* Prueba de confianza */}
      <section className="mx-auto max-w-5xl px-4 pb-20">
        <h2 className="mb-6 text-center text-2xl font-bold text-texto">
          Lo que dicen quienes ya confiaron en nosotros
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {TESTIMONIOS.map((t) => (
            <div key={t.nombre} className="rounded-tarjeta border border-borde bg-superficie p-5 shadow-suave">
              <div className="mb-2 flex gap-0.5 text-advertencia">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="size-4 fill-advertencia" aria-hidden="true" />
                ))}
              </div>
              <p className="text-sm text-texto">&ldquo;{t.texto}&rdquo;</p>
              <p className="mt-3 text-sm font-semibold text-texto-suave">— {t.nombre}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-borde py-6 text-center text-sm text-texto-suave">
        {configuracion.nombreNegocio} · {configuracion.giroIndustria}
      </footer>
    </main>
  );
}
