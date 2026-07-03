import { forwardRef } from "react";
import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { InfoTooltip } from "@/components/ui/InfoTooltip";

interface CampoProps {
  etiqueta: string;
  idCampo?: string;
  ayuda?: string;
  error?: string;
  info?: string;
  requerido?: boolean;
  children: (idCampo: string) => ReactNode;
}

// Envoltura estándar de campo de formulario: etiqueta, ícono "i" con consejo
// (3.12), texto de ayuda (3.5) y mensaje de error en rojo, en español claro.
export function Campo({
  etiqueta,
  idCampo,
  ayuda,
  error,
  info,
  requerido,
  children,
}: CampoProps) {
  const idGenerado = useId();
  const id = idCampo ?? idGenerado;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center gap-1.5">
        <label htmlFor={id} className="text-sm font-medium text-texto">
          {etiqueta}
          {requerido && <span className="text-peligro"> *</span>}
        </label>
        {info && <InfoTooltip>{info}</InfoTooltip>}
      </div>
      {children(id)}
      {ayuda && !error && <p className="text-sm text-texto-suave">{ayuda}</p>}
      {error && (
        <p className="text-sm font-medium text-peligro" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const CLASES_BASE_ENTRADA =
  "area-toque w-full rounded-xl border bg-superficie px-3.5 py-2.5 text-base text-texto placeholder:text-texto-suave transition-colors disabled:cursor-not-allowed disabled:opacity-50";

function clasesEntrada(conError: boolean | undefined, className: string | undefined) {
  return cn(
    CLASES_BASE_ENTRADA,
    conError ? "border-peligro" : "border-borde-fuerte focus:border-marca",
    className
  );
}

export const Entrada = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { conError?: boolean }
>(function Entrada({ className, conError, ...resto }, ref) {
  return <input ref={ref} className={clasesEntrada(conError, className)} {...resto} />;
});

export const AreaTexto = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { conError?: boolean }
>(function AreaTexto({ className, conError, ...resto }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(clasesEntrada(conError, className), "min-h-24 resize-y")}
      {...resto}
    />
  );
});

export const Seleccion = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & { conError?: boolean }
>(function Seleccion({ className, conError, ...resto }, ref) {
  return (
    <select ref={ref} className={clasesEntrada(conError, className)} {...resto} />
  );
});
