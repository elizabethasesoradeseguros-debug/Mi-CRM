import type { Metadata } from "next";
import Image from "next/image";
import { Download, Share2, Camera, MessageCircle } from "lucide-react";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import { obtenerConfiguracion } from "@/lib/configuracion";
import { obtenerUrlBase } from "@/lib/url";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { BotonCopiar } from "@/components/BotonCopiar";
import { InfoTooltip } from "@/components/ui/InfoTooltip";

export const metadata: Metadata = { title: "Comparte y crece" };

const CANALES = [
  { clave: "instagram", etiqueta: "Instagram" },
  { clave: "whatsapp", etiqueta: "WhatsApp" },
  { clave: "facebook", etiqueta: "Facebook" },
  { clave: "volante", etiqueta: "Volante / impreso" },
];

export default async function PaginaComparte() {
  const sesion = await auth();
  if (!sesion?.user) redirect("/login");

  const [configuracion, urlBase] = await Promise.all([obtenerConfiguracion(), obtenerUrlBase()]);
  const ligaLanding = urlBase;
  const textoWhatsapp = encodeURIComponent(`Te comparto la liga para agendar con ${configuracion.nombreNegocio}: ${ligaLanding}`);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-texto">Comparte y crece</h1>
        <p className="text-texto-suave">Difunde tu landing y mide qué canal vende</p>
      </div>

      <Tarjeta>
        <div className="mb-3 flex items-center gap-1.5">
          <h2 className="font-semibold text-texto">Tu liga pública</h2>
          <InfoTooltip>Esta es la página que ve cualquier interesado. Compártela donde quieras.</InfoTooltip>
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <code className="flex-1 truncate rounded-xl border border-borde-fuerte bg-borde/10 px-3 py-2 text-sm text-texto">
            {ligaLanding}
          </code>
          <div className="flex flex-wrap gap-2">
            <BotonCopiar texto={ligaLanding} />
            <a
              href={`https://wa.me/?text=${textoWhatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="area-toque inline-flex items-center gap-1.5 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-medium text-texto hover:bg-borde/40"
            >
              <MessageCircle className="size-4" aria-hidden="true" /> WhatsApp
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(ligaLanding)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="area-toque inline-flex items-center gap-1.5 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-medium text-texto hover:bg-borde/40"
            >
              <Share2 className="size-4" aria-hidden="true" /> Facebook
            </a>
            <a
              href={`/api/qr?texto=${encodeURIComponent(ligaLanding)}&nombre=landing`}
              className="area-toque inline-flex items-center gap-1.5 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-medium text-texto hover:bg-borde/40"
            >
              <Download className="size-4" aria-hidden="true" /> Descargar QR
            </a>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-4">
          <Image
            src={`/api/qr?texto=${encodeURIComponent(ligaLanding)}&nombre=landing`}
            alt="Código QR de tu landing"
            width={120}
            height={120}
            unoptimized
            className="rounded-lg border border-borde"
          />
          <p className="text-sm text-texto-suave">
            Imprime este QR en volantes, tarjetas o tu mostrador para que te agenden con solo escanear.
          </p>
        </div>
      </Tarjeta>

      <Tarjeta>
        <div className="mb-3 flex items-center gap-1.5">
          <h2 className="font-semibold text-texto">Ligas marcadas por canal</h2>
          <InfoTooltip>
            Usa una liga distinta en cada red. Cuando alguien entre por ahí, vas a ver en tu Tablero
            qué canal te trae más clientes.
          </InfoTooltip>
        </div>
        <ul className="divide-y divide-borde">
          {CANALES.map((canal) => {
            const liga = `${ligaLanding}/?canal=${canal.clave}`;
            return (
              <li key={canal.clave} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-texto">{canal.etiqueta}</p>
                  <code className="text-xs text-texto-suave">{liga}</code>
                </div>
                <div className="flex gap-2">
                  <BotonCopiar texto={liga} etiqueta="Copiar" />
                  <a
                    href={`/api/qr?texto=${encodeURIComponent(liga)}&nombre=${canal.clave}`}
                    className="area-toque inline-flex items-center gap-1.5 rounded-xl border border-borde-fuerte px-3 py-2 text-sm font-medium text-texto hover:bg-borde/40"
                  >
                    <Download className="size-4" aria-hidden="true" /> QR
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      </Tarjeta>

      <Tarjeta className="flex items-start gap-3">
        <Camera className="mt-0.5 size-5 shrink-0 text-acento-comparte" aria-hidden="true" />
        <p className="text-sm text-texto-suave">
          Para Instagram: copia tu liga marcada de arriba y pégala en el link de tu bio o en tus
          historias con la etiqueta de enlace.
        </p>
      </Tarjeta>
    </div>
  );
}
