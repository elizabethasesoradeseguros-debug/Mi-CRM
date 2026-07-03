# Notas del proyecto — Mi CRM

Bitácora corta, en español, de los problemas reales que aparecieron mientras se construyó
el CRM y cómo se resolvieron. No es documentación técnica para programadores; es para que
tú (o quien te ayude después) entienda qué pasó si algo se ve raro.

## Auditoría 1 (Ingeniería / protección de datos)
- **Encontrado:** crear un cliente o registrar un pago guardaba la nota en el historial y
  el registro de auditoría en pasos separados, no en una sola operación. Si algo fallaba a
  medio camino podía quedar información a medias.
- **Arreglado:** ahora todo eso pasa junto, en una sola transacción — o se guarda todo, o
  no se guarda nada.

## Auditoría 2 (Asistente de IA)
- **Revisado:** las 5 funciones de IA (redactar, clasificar temperatura, sugerir próxima
  acción, resumir, manejar objeción) funcionan con la llave de Anthropic puesta, y caen
  solas a plantillas locales si falta la llave o si el servicio de IA falla. No se encontró
  ningún problema.

## Auditoría 3 (UX / UI)
- **Encontrado:** el componente de "esqueleto de carga" (los bloques grises animados que
  deben verse mientras algo carga) estaba construido pero no se usaba en ninguna pantalla.
- **Arreglado:** se agregó como pantalla de carga compartida de toda la parte privada del
  CRM, así nunca se ve una pantalla en blanco al cambiar de sección.
- **Revisado y confirmado sin problema:** el buscador global, el diseño en celular, los
  anillos de foco de accesibilidad, y que el nombre del cliente abre su expediente desde
  cualquier lista (embudo, pagos, seguimiento, agenda, etc.).

## Auditoría 4 (Comercial)
- **Revisado y confirmado sin problema:** "Hoy te toca", alertas de seguimiento vencido,
  el flujo completo de Marcar Ganado (con su animación y mensaje de celebración) y Marcar
  Perdido (pide motivo obligatorio), el embudo sumando dinero por etapa, la liga de agenda
  y meta individual de cada vendedor, y el ranking del equipo. No se encontraron problemas
  reales, solo se probó todo en vivo para confirmarlo.

## Auditoría 5 (Marketing)
- **Encontrado:** la landing pública tiene un botón de "Escríbenos ya por WhatsApp" en la
  confirmación, pero solo aparece si el negocio tiene un número de WhatsApp configurado —
  y los datos de ejemplo no traían ninguno, así que el botón nunca se veía de entrada.
- **Arreglado:** se agregó un número de WhatsApp de ejemplo a la configuración inicial. Tú
  debes reemplazarlo por tu número real en **Panel admin → Negocio** antes de publicar.
- **Revisado y confirmado sin problema:** que cada lead cae al embudo con su canal marcado
  (probado con Facebook), el panel "Comparte y crece" con ligas por canal, QR descargable y
  botones de compartir, y que el tablero muestra el crecimiento de 6 meses.

## Antes de la entrega final
- Se configuró `npm run build` para que en Vercel, además de compilar, cree las tablas
  (`prisma migrate deploy`) y siembre los datos de ejemplo solo si la base está vacía —
  así el CRM nunca se abre con una pantalla de error por falta de tablas.
- Se regresó tu contraseña temporal a modo "debes cambiarla" para que la cambies tú misma
  la primera vez que entres de verdad.
