"use client";

import { useState } from "react";
import { UserPlus, CheckCircle2 } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { Boton } from "@/components/ui/Boton";
import { BotonCopiar } from "@/components/BotonCopiar";
import { crearUsuario } from "@/app/acciones/admin";
import { FormularioUsuario } from "./FormularioUsuario";

export function ModalNuevoUsuario() {
  const [abierto, setAbierto] = useState(false);
  const [creado, setCreado] = useState<{ nombre: string; contrasena: string } | null>(null);

  function cerrar() {
    setAbierto(false);
    setCreado(null);
  }

  return (
    <>
      <Boton iconoIzquierda={<UserPlus className="size-4" aria-hidden="true" />} onClick={() => setAbierto(true)}>
        Nuevo usuario
      </Boton>

      <Modal
        abierto={abierto}
        onCerrar={cerrar}
        titulo={creado ? "Usuario creado" : "Dar de alta un usuario"}
        descripcion={creado ? undefined : "Se genera una contraseña temporal que deberá cambiar al entrar."}
      >
        {creado ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-xl bg-exito/10 p-3 text-sm text-texto">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-exito" aria-hidden="true" />
              <span>
                Ya puedes darle a <strong>{creado.nombre}</strong> estos datos para que entre por primera
                vez. Esta contraseña <strong>no se vuelve a mostrar</strong>.
              </span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-borde-fuerte bg-superficie px-4 py-3">
              <span className="font-mono text-lg font-semibold text-texto">{creado.contrasena}</span>
              <BotonCopiar texto={creado.contrasena} etiqueta="Copiar contraseña" />
            </div>
            <Boton anchoCompleto onClick={cerrar}>
              Listo
            </Boton>
          </div>
        ) : (
          <FormularioUsuario
            accion={crearUsuario}
            textoBoton="Dar de alta"
            onExito={(estado) => {
              if (estado.contrasenaGenerada && estado.nombreUsuario) {
                setCreado({ nombre: estado.nombreUsuario, contrasena: estado.contrasenaGenerada });
              }
            }}
          />
        )}
      </Modal>
    </>
  );
}
