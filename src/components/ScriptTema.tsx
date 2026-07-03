// Script mínimo que se ejecuta ANTES de pintar la página para evitar el
// parpadeo de tema (sección 3.9). El servidor ya resuelve "claro"/"oscuro"
// directo en el HTML; este script solo hace falta para "automático", porque
// el servidor no puede saber la preferencia del sistema operativo del
// visitante.
const CODIGO = `
(function () {
  try {
    var raiz = document.documentElement;
    if (raiz.dataset.tema !== "automatico") return;
    var prefiereOscuro = window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (prefiereOscuro) raiz.classList.add("dark");
  } catch (e) {}
})();
`;

export function ScriptTema() {
  // eslint-disable-next-line react/no-danger
  return <script dangerouslySetInnerHTML={{ __html: CODIGO }} />;
}
