"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

// Autoguardado de borrador (sección 3.18): en formularios largos, guarda lo
// capturado en el navegador para no perderlo si se va el internet o se
// recarga la página por accidente. No sustituye el guardado real del
// servidor — es solo una red de seguridad local.
export function useBorradorAutomatico(clave: string, formRef: RefObject<HTMLFormElement | null>) {
  const [huboBorrador, setHuboBorrador] = useState(false);
  const borrador = useRef<Record<string, string> | null>(null);
  // Evita que un autoguardado con debounce en vuelo (de la última tecla
  // antes de enviar) reviva el borrador después de limpiarBorrador() — el
  // envío puede tardar más que el debounce en redirigir a otra pantalla.
  const congelado = useRef(false);
  const llave = `crm_borrador_${clave}`;

  useEffect(() => {
    const guardado = window.localStorage.getItem(llave);
    if (guardado) {
      try {
        borrador.current = JSON.parse(guardado);
        setHuboBorrador(true);
      } catch {
        window.localStorage.removeItem(llave);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [llave]);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;
    let temporizador: number;
    function guardar() {
      window.clearTimeout(temporizador);
      temporizador = window.setTimeout(() => {
        if (!form || congelado.current) return;
        const datos = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
        window.localStorage.setItem(llave, JSON.stringify(datos));
      }, 800);
    }
    form.addEventListener("input", guardar);
    form.addEventListener("change", guardar);
    return () => {
      form.removeEventListener("input", guardar);
      form.removeEventListener("change", guardar);
      window.clearTimeout(temporizador);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [llave, formRef]);

  function aplicarBorrador() {
    const form = formRef.current;
    if (!form || !borrador.current) return;
    for (const [nombre, valor] of Object.entries(borrador.current)) {
      const campo = form.elements.namedItem(nombre);
      if (
        campo instanceof HTMLInputElement ||
        campo instanceof HTMLSelectElement ||
        campo instanceof HTMLTextAreaElement
      ) {
        campo.value = String(valor);
      }
    }
    setHuboBorrador(false);
  }

  function descartarBorrador() {
    window.localStorage.removeItem(llave);
    setHuboBorrador(false);
  }

  function limpiarBorrador() {
    congelado.current = true;
    window.localStorage.removeItem(llave);
  }

  return { huboBorrador, aplicarBorrador, descartarBorrador, limpiarBorrador };
}
