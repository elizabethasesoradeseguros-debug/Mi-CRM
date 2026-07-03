import type { Metadata } from "next";
import { Users2 } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { FormularioAgendar } from "@/components/publico/FormularioAgendar";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const vendedor = await prisma.usuario.findUnique({ where: { ligaAgendaSlug: slug } });
  const configuracion = await obtenerConfiguracion();
  if (!vendedor) return { title: "Agenda una cita" };

  const titulo = `Agenda con ${vendedor.nombre} — ${configuracion.nombreNegocio}`;
  const descripcion = `Elige un horario y agenda tu llamada con ${vendedor.nombre}.`;
  return {
    title: titulo,
    description: descripcion,
    openGraph: { title: titulo, description: descripcion, type: "website" },
    twitter: { card: "summary_large_image", title: titulo, description: descripcion },
  };
}

export default async function PaginaAgendaVendedor({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ canal?: string }>;
}) {
  const [{ slug }, { canal }, configuracion] = await Promise.all([
    params,
    searchParams,
    obtenerConfiguracion(),
  ]);

  const vendedor = await prisma.usuario.findUnique({ where: { ligaAgendaSlug: slug } });

  if (!vendedor || !vendedor.ligaAgendaActiva || !vendedor.activo || vendedor.eliminadoEn) {
    return (
      <main className="flex min-h-dvh items-center justify-center bg-fondo px-4">
        <EstadoVacio
          icono={<Users2 />}
          titulo="Esta liga ya no está disponible"
          descripcion="Puede que la persona ya no esté activa. Contacta al negocio directamente."
        />
      </main>
    );
  }

  return (
    <main className="flex min-h-dvh flex-col items-center bg-fondo px-4 py-16">
      <div className="flex size-16 items-center justify-center rounded-full font-bold text-2xl text-stone-900" style={{ backgroundColor: vendedor.avatarColor }}>
        {vendedor.nombre.charAt(0).toUpperCase()}
      </div>
      <h1 className="mt-4 text-2xl font-bold text-texto">{vendedor.nombre}</h1>
      <p className="mt-1 text-texto-suave">Agenda una llamada conmigo</p>
      <p className="text-sm text-texto-suave">{configuracion.nombreNegocio}</p>

      <div className="vidrio mt-8 w-full max-w-lg rounded-tarjeta p-6 shadow-elevada">
        <FormularioAgendar
          vendedorId={vendedor.id}
          nombreVendedorMostrado={vendedor.nombre}
          origen={`Agenda ${vendedor.nombre}`}
          utmCanal={canal}
          whatsappNegocio={configuracion.whatsappNegocio}
        />
      </div>
    </main>
  );
}
