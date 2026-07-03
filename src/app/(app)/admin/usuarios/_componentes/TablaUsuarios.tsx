"use client";

import { useState, useTransition } from "react";
import { Pencil, KeyRound, UserX, UserCheck, ArrowRightLeft, CheckCircle2 } from "lucide-react";
import { Tarjeta } from "@/components/ui/Tarjeta";
import { Insignia } from "@/components/ui/Insignia";
import { Boton } from "@/components/ui/Boton";
import { Modal } from "@/components/ui/Modal";
import { Seleccion } from "@/components/ui/Campo";
import { useToast } from "@/components/ui/ToastProvider";
import { BotonCopiar } from "@/components/BotonCopiar";
import { NOMBRES_ROL } from "@/lib/constantes";
import {
  actualizarUsuario,
  alternarActivoUsuario,
  resetearContrasenaUsuario,
  reasignarCarteraCompleta,
} from "@/app/acciones/admin";
import { FormularioUsuario } from "./FormularioUsuario";

export interface FilaUsuario {
  id: string;
  nombre: string;
  correo: string;
  rol: string;
  activo: boolean;
  avatarColor: string;
  metaMensualMonto: number | null;
  metaMensualClientes: number | null;
  comisionPorcentaje: number | null;
  clientesActivos: number;
}

export function TablaUsuarios({
  usuarios,
  miId,
}: {
  usuarios: FilaUsuario[];
  miId: string;
}) {
  return (
    <div className="space-y-3">
      {usuarios.map((usuario) => (
        <FilaUsuarioItem key={usuario.id} usuario={usuario} esYo={usuario.id === miId} otros={usuarios.filter((u) => u.id !== usuario.id && u.activo)} />
      ))}
    </div>
  );
}

function FilaUsuarioItem({
  usuario,
  esYo,
  otros,
}: {
  usuario: FilaUsuario;
  esYo: boolean;
  otros: FilaUsuario[];
}) {
  const [editando, setEditando] = useState(false);
  const [confirmandoDesactivar, setConfirmandoDesactivar] = useState(false);
  const [contrasenaGenerada, setContrasenaGenerada] = useState<string | null>(null);
  const [moviendoCartera, setMoviendoCartera] = useState(false);
  const [destinoId, setDestinoId] = useState("");
  const [pendiente, iniciarTransicion] = useTransition();
  const toast = useToast();

  return (
    <Tarjeta padding="md" className="flex flex-wrap items-center gap-4">
      <div
        className="flex size-11 shrink-0 items-center justify-center rounded-full text-lg font-semibold text-stone-900"
        style={{ backgroundColor: usuario.avatarColor }}
        aria-hidden="true"
      >
        {usuario.nombre.charAt(0).toUpperCase()}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-semibold text-texto">
            {usuario.nombre} {esYo && <span className="text-sm font-normal text-texto-suave">(tú)</span>}
          </p>
          <Insignia tone={usuario.rol === "ADMIN" ? "marca" : "neutral"}>{NOMBRES_ROL[usuario.rol as keyof typeof NOMBRES_ROL] ?? usuario.rol}</Insignia>
          <Insignia tone={usuario.activo ? "exito" : "peligro"}>{usuario.activo ? "Activo" : "Desactivado"}</Insignia>
        </div>
        <p className="truncate text-sm text-texto-suave">{usuario.correo}</p>
        <p className="text-sm text-texto-suave">
          {usuario.clientesActivos} cliente(s)
          {usuario.metaMensualMonto ? ` · meta $${usuario.metaMensualMonto.toLocaleString("es-MX")}` : ""}
          {usuario.comisionPorcentaje ? ` · comisión ${usuario.comisionPorcentaje}%` : ""}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Boton variante="secundario" tamano="sm" iconoIzquierda={<Pencil className="size-4" />} onClick={() => setEditando(true)}>
          Editar
        </Boton>
        <Boton
          variante="secundario"
          tamano="sm"
          iconoIzquierda={<KeyRound className="size-4" />}
          cargando={pendiente}
          onClick={() =>
            iniciarTransicion(async () => {
              try {
                const resultado = await resetearContrasenaUsuario(usuario.id);
                setContrasenaGenerada(resultado.contrasenaTemporal);
              } catch {
                toast.error("No se pudo resetear la contraseña.");
              }
            })
          }
        >
          Resetear contraseña
        </Boton>
        {!esYo && (
          <Boton
            variante="secundario"
            tamano="sm"
            iconoIzquierda={usuario.activo ? <UserX className="size-4" /> : <UserCheck className="size-4" />}
            onClick={() => (usuario.activo ? setConfirmandoDesactivar(true) : accionarActivo())}
          >
            {usuario.activo ? "Desactivar" : "Activar"}
          </Boton>
        )}
        {usuario.clientesActivos > 0 && otros.length > 0 && (
          <Boton
            variante="secundario"
            tamano="sm"
            iconoIzquierda={<ArrowRightLeft className="size-4" />}
            onClick={() => setMoviendoCartera(true)}
          >
            Mover cartera
          </Boton>
        )}
      </div>

      {/* Editar */}
      <Modal abierto={editando} onCerrar={() => setEditando(false)} titulo={`Editar a ${usuario.nombre}`}>
        <FormularioUsuario
          accion={actualizarUsuario.bind(null, usuario.id)}
          valoresIniciales={usuario}
          textoBoton="Guardar cambios"
          onExito={() => {
            toast.exito("Usuario actualizado.");
            setEditando(false);
          }}
        />
      </Modal>

      {/* Confirmar desactivar */}
      <Modal
        abierto={confirmandoDesactivar}
        onCerrar={() => setConfirmandoDesactivar(false)}
        titulo={`¿Desactivar a ${usuario.nombre}?`}
        descripcion="No podrá iniciar sesión hasta que lo vuelvas a activar. Sus clientes y su historial se quedan intactos."
        pie={
          <>
            <Boton variante="secundario" onClick={() => setConfirmandoDesactivar(false)}>
              Cancelar
            </Boton>
            <Boton variante="peligro" cargando={pendiente} onClick={accionarActivo}>
              Sí, desactivar
            </Boton>
          </>
        }
      >
        <p className="text-sm text-texto-suave">Podrás activarlo de nuevo cuando quieras.</p>
      </Modal>

      {/* Contraseña generada */}
      <Modal
        abierto={contrasenaGenerada !== null}
        onCerrar={() => setContrasenaGenerada(null)}
        titulo="Contraseña temporal generada"
        descripcion="Compártela con el usuario. No se vuelve a mostrar."
      >
        {contrasenaGenerada && (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-xl bg-exito/10 p-3 text-sm text-texto">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-exito" aria-hidden="true" />
              <span>{usuario.nombre} deberá cambiarla en cuanto inicie sesión.</span>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-borde-fuerte bg-superficie px-4 py-3">
              <span className="font-mono text-lg font-semibold text-texto">{contrasenaGenerada}</span>
              <BotonCopiar texto={contrasenaGenerada} etiqueta="Copiar" />
            </div>
            <Boton anchoCompleto onClick={() => setContrasenaGenerada(null)}>
              Listo
            </Boton>
          </div>
        )}
      </Modal>

      {/* Mover cartera */}
      <Modal
        abierto={moviendoCartera}
        onCerrar={() => setMoviendoCartera(false)}
        titulo={`Mover la cartera de ${usuario.nombre}`}
        descripcion={`Sus ${usuario.clientesActivos} cliente(s) pasarán a otro vendedor, sin perder historial.`}
        pie={
          <>
            <Boton variante="secundario" onClick={() => setMoviendoCartera(false)}>
              Cancelar
            </Boton>
            <Boton
              cargando={pendiente}
              disabled={!destinoId}
              onClick={() =>
                iniciarTransicion(async () => {
                  try {
                    const resultado = await reasignarCarteraCompleta(usuario.id, destinoId);
                    toast.exito(`Se movieron ${resultado.reasignados} cliente(s).`);
                    setMoviendoCartera(false);
                  } catch (error) {
                    toast.error(error instanceof Error ? error.message : "No se pudo mover la cartera.");
                  }
                })
              }
            >
              Mover cartera
            </Boton>
          </>
        }
      >
        <Seleccion value={destinoId} onChange={(e) => setDestinoId(e.target.value)}>
          <option value="">Elige un vendedor…</option>
          {otros.map((o) => (
            <option key={o.id} value={o.id}>
              {o.nombre}
            </option>
          ))}
        </Seleccion>
      </Modal>
    </Tarjeta>
  );

  function accionarActivo() {
    iniciarTransicion(async () => {
      try {
        await alternarActivoUsuario(usuario.id);
        toast.exito(`${usuario.nombre} ${usuario.activo ? "fue desactivado" : "fue activado"}.`);
        setConfirmandoDesactivar(false);
      } catch (error) {
        toast.error(error instanceof Error ? error.message : "No se pudo completar la acción.");
      }
    });
  }
}
