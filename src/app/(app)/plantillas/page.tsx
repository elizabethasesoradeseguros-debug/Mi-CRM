import type { Metadata } from "next";
import { MessageSquareText } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { EstadoVacio } from "@/components/ui/EstadoVacio";
import { TarjetaPlantilla } from "./_componentes/TarjetaPlantilla";
import { BotonNuevaPlantilla } from "./_componentes/BotonNuevaPlantilla";

export const metadata: Metadata = { title: "Mis plantillas" };

export default async function PaginaPlantillas() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const plantillas = await prisma.plantillaMensaje.findMany({
    where:
      sesion.user.rol === "ADMIN"
        ? {}
        : { OR: [{ esDelSistema: true }, { creadaPorId: sesion.user.id }] },
    orderBy: [{ esFavorita: "desc" }, { categoria: "asc" }, { nombre: "asc" }],
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-texto">Mis plantillas</h1>
          <p className="text-texto-suave">Mensajes que cierran, listos para mandar en segundos</p>
        </div>
        <BotonNuevaPlantilla />
      </div>

      {plantillas.length === 0 ? (
        <EstadoVacio
          icono={<MessageSquareText />}
          titulo="Aún no tienes plantillas"
          descripcion="Crea tu primer mensaje reutilizable con el botón de arriba."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {plantillas.map((plantilla) => (
            <TarjetaPlantilla
              key={plantilla.id}
              plantilla={plantilla}
              puedeEditar={
                sesion.user.rol === "ADMIN" ||
                (!plantilla.esDelSistema && plantilla.creadaPorId === sesion.user.id)
              }
            />
          ))}
        </div>
      )}
    </div>
  );
}
