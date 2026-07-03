"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { obtenerPasosTour } from "@/lib/tour";
import type { Rol } from "@/lib/constantes";
import { RecorridoGuiado } from "./RecorridoGuiado";

export function LanzadorTour({
  rol,
  onboardingCompletado,
  onboardingOmitido,
}: {
  rol: Rol;
  onboardingCompletado: boolean;
  onboardingOmitido: boolean;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const relanzar = searchParams.get("tour") === "1";
  const [activo, setActivo] = useState(false);
  // El layout no se vuelve a montar al navegar, así que para que "Relanzar
  // tutorial" también funcione una segunda vez (después de haber terminado
  // o saltado el tour una vez) forzamos un remontaje limpio de
  // RecorridoGuiado cambiando su key cada vez que se relanza.
  const [claveSesion, setClaveSesion] = useState(0);
  const enCambioDeContrasena = pathname === "/cambiar-contrasena";

  useEffect(() => {
    if (relanzar) {
      setActivo(true);
      setClaveSesion((k) => k + 1);
      // Limpia el parámetro de la URL para que no se vuelva a lanzar solo
      // con recargar la página.
      router.replace(pathname);
      return;
    }
    if (!onboardingCompletado && !onboardingOmitido) {
      setActivo(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [relanzar]);

  if (!activo || enCambioDeContrasena) return null;
  return <RecorridoGuiado key={claveSesion} pasos={obtenerPasosTour(rol)} />;
}
