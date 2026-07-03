# PROMPT MAESTRO — Mi sistema de clientes (CRM) hecho a la medida

> Nota para Claude Code: este es el pedido original y completo del dueño del
> negocio, tal cual me lo compartió. Es tu brief maestro. Síguelo punto por
> punto, incluidas las 5 auditorías finales de la sección 8. No lo resumas
> ni te saltes partes.

Quiero que actúes como un **equipo completo de producto de software** (ingeniero senior full-stack, especialista en seguridad y protección de datos, diseñador UX/UI, experto en IA, **experto comercial que ha cerrado miles de ventas y armado equipos de vendedores**, y marketer) y construyas **de principio a fin** un sistema para gestionar a mis clientes (un **CRM**) hecho a la medida de mi negocio, y que lo dejes **listo para publicarlo en internet**.

**El objetivo número uno de este sistema no es "guardar datos": es que yo VENDA MÁS y no se me caiga ningún cliente por falta de seguimiento.** Cada función que construyas tiene que justificarse con esa pregunta: *¿esto me ayuda a cerrar más y a no dejar enfriar a nadie?* Si una pantalla no ayuda a vender o a dar seguimiento, sobra.

**Yo no sé programar.** Por eso:
- Explícame **en español sencillo** cada paso, sin tecnicismos innecesarios.
- **Hazlo tú**: escribe todo el código, crea los archivos y deja todo funcionando.
- Si te falta un dato, **elige el valor más razonable y sigue** — no te trabes preguntándome cosas técnicas.
- **Nunca me dejes a medias:** si algo te falla, no te detengas a esperar mi ayuda; diagnostícalo, arréglalo solo y solo después cuéntame qué pasó en una línea.

### Reglas de oro para no romper en producción (cúmplelas SIEMPRE)
- **No inventes funciones que no existan** en las librerías que uses. Si dudas de una API, revisa la documentación oficial del paquete antes de escribir el código (en este proyecto, la documentación de Next.js vive en `node_modules/next/dist/docs/`; léela antes de programar porque esta versión puede tener cambios respecto a lo que conoces; respeta los avisos de deprecación).
- **Todo lo que escribas debe compilar.** Después de cada parte grande, corre `npm run build` y arregla cualquier error antes de seguir. No me entregues nada que no compile.
- **No me pidas crear cuentas de paga ni meter tarjeta.** Todo debe poder arrancar con planes gratuitos sin tarjeta.
- **Elige siempre la opción más simple que funcione en internet de verdad** (no solo en mi compu). Si una opción funciona local pero se rompe al publicar, NO la uses: usa la que aguante en producción desde el inicio.
- **Mis datos de clientes son el activo más valioso del negocio.** Nada de lo que construyas debe poder perder, exponer o filtrar esos datos. La protección de datos (sección 4.bis) no es opcional.

---

## 1. MI NEGOCIO (rellenado por mí)

- **Giro / industria:** Seguros y asesoría financiera
- **Nombre del negocio:** Elizabeth Lopez Leon
- **Qué vendo / ofrezco:** Seguros Vida, planes de retiro y educacionales,  Seguro de Gastos Medicos y Auto
- **Dónde estoy:** Villahermosa, Tabasco
- **Color principal de mi marca:** Dorado cálido (#e8b763)
- **Quién vende (equipo):** Solo yo por ahora
- **Mi meta de ventas del mes:** 500 mil con 10 clientes nuevos
- **Objeciones que más me dicen para no comprar:** Está caro · Lo voy a pensar · Tengo que consultarlo con mi pareja/socio · No es buen momento
- **Horario de citas:** de 09:00 a 18:00 — **duración de cada cita:** 45 minutos
- **Métodos de pago que uso:** Transferencia, Tarjeta, Liga de pago (Stripe/Mercado Pago), Meses sin intereses
- **Mi mensaje tipo de WhatsApp:** "Hola [nombre], gracias por tu interés. ¿Te late si agendamos una llamada para platicarte cómo te puedo ayudar?"

---

## 2. QUÉ TIENE QUE HACER EL SISTEMA (funciones OBLIGATORIAS — esto NO se negocia)

Construye un CRM completo que incluya **todas** estas funciones. **Toda función existe para una sola cosa: ayudarme a cerrar más ventas y a no dejar caer a ningún cliente.**

1. **Landing pública que CAPTURA (no solo que se ve bonita).** Una página rápida y de marca, pensada para **convertir al visitante en cita agendada**. Constrúyela así:
   - **Encabezado claro** con mi propuesta de valor en una frase (qué vendo y para quién), un subtítulo de apoyo, y **una sola llamada a la acción dominante** ("Agenda tu cita") con botón grande en mi color de marca, visible sin tener que bajar (above the fold).
   - **Calendario de citas a la vista** y **formulario corto** (mientras menos campos, más conversión: nombre, WhatsApp y, si acaso, correo). Cada campo de más cuesta conversión: no pidas nada que no necesites para contactar.
   - **Prueba de confianza visible:** espacio para testimonios, garantía, logos o números ("+500 clientes atendidos"). Déjalo con datos de ejemplo realistas de mi giro para que se vea lleno desde el inicio.
   - **Captura sin fricción:** cada interesado que llega por la landing entra **automáticamente** al embudo como "Nuevo", con su **origen marcado como "Landing"** y una **próxima acción ya puesta** ("Contactar en menos de 24 h").
   - **Anti-pérdida de leads (OBLIGATORIO):** si la base de datos falla justo al enviar el formulario, NO pierdas el lead: muéstrame un aviso suave y guarda el intento (reintenta al reconectar). Un interesado que escribió su WhatsApp y se perdió por un error es dinero tirado. Nunca tragues un envío en silencio.
   - **Aviso instantáneo de lead nuevo:** cuando entre un interesado por la landing, márcalo bien visible en el CRM (un punto rojo/contador "Tienes 1 nuevo interesado sin contactar") para que yo reaccione rápido. El primero que contacta, gana.
   - **Confirmación cálida al enviar:** un mensaje de gracias claro ("¡Listo! Te contactamos en menos de 24 horas") y, si agendó, los datos de su cita. Agrega un botón **"Escríbenos ya por WhatsApp"** (con mi número y un texto pre-armado) para los impacientes que quieren atención inmediata.
   - **Lista para compartir y verse impecable al pegar la liga** (ver función 9): título, descripción e imagen de previsualización cuidados para WhatsApp y redes.

2. **Agenda de citas con Google Calendar + Google Meet.** Cuando alguien agenda:
   - Se crea un **evento en Google Calendar**, se genera una **liga de Google Meet automática**, y se **invita al vendedor y al cliente** por correo.
   - Respeta mi horario de atención **de 09:00 a 18:00** y citas de **45 minutos** (no ofrezcas horarios ocupados ni fuera de horario).
   - **Vista de calendario mensual/semanal** además de la lista: cada cita es un bloque clicable con el nombre del cliente y la hora; al hacer clic en un hueco libre se abre el formulario para agendar ahí. Sombrea las horas fuera de horario y resalta el día de hoy. Usa una librería de calendario gratuita o constrúyelo con CSS grid (nada de paga).
   - **Degradación elegante (OBLIGATORIA):** si Google aún no está conectado, la cita **se guarda igual en mi base de datos** y el sistema me muestra un aviso amable ("Cita guardada. Conecta Google Calendar para crear el evento y el Meet automático"). El CRM **nunca** debe truncarse ni mostrar pantalla en blanco por no tener Google conectado.

3. **Expediente completo por cliente (la ficha de venta — clic en el nombre lo abre desde donde sea).**
   - **El NOMBRE del cliente es SIEMPRE un enlace clicable.** En cualquier lugar donde aparezca un nombre —lista de Clientes, tarjetas del Embudo, resultados del Buscador, "Hoy te toca", Pagos, Agenda, Completados, Perdidos, Archivados, ranking del equipo— al hacer clic o toque sobre el nombre se abre **su expediente completo con TODO su historial e información**. El nombre se ve claramente clicable (cursor "manita", subrayado al pasar) y con área de toque cómoda en celular (≥44px de alto). **Nunca un nombre "muerto" que no lleve a su ficha.** El expediente tiene siempre un botón claro **"← Volver"**.
   - **Casillas base (siempre):** Nombre completo, Teléfono/WhatsApp, Correo, Origen/canal, Etapa del embudo, Valor estimado, **Temperatura (🔥 Caliente / 🟡 Tibio / 🔵 Frío)**, **Objeción principal** (qué lo frena para comprar), Notas, **Próxima acción y fecha**, **vendedor dueño**.
   - **Casillas extra para mi negocio:** Tipo de póliza, Beneficiarios, Fecha de cumpleaños, Fecha de renovación, Presupuesto, Vehículo / modelo, Documentos recibidos, Zona o ubicación, Última compra, Detección de necesidades.
   - **Bloque "Empresa" (sección propia, campos opcionales):** nombre de la empresa, giro/industria, puesto/cargo del contacto, RFC o ID fiscal (solo texto, sin facturación de paga), sitio web o redes, dirección, tamaño/número de empleados y notas de la empresa. Si el cliente es persona física, no estorban. El **buscador global** debe encontrar por nombre de empresa y permitir ver a toda la gente de esa empresa.
   - **Bloque "Archivos / Documentos":** puedo **subir comprobantes de depósito, contratos, identificaciones y cotizaciones** (PDF, JPG, PNG). Cada archivo guarda el archivo en sí, una **etiqueta** (Comprobante / Contrato / Identificación / Cotización / Otro), **la fecha en que se subió** y **quién lo subió**. Puedo verlos, descargarlos y eliminarlos (con confirmación). Carga sencilla (botón grande "Subir archivo" o arrastrar-y-soltar, con barra de progreso y "Archivo guardado ✓"). Valida tipo y tamaño con aviso amable. **Cómo guardarlos sin que se pierdan al publicar:** ver sección 4.bis-G (NUNCA en una carpeta del proyecto de Vercel).
   - **Bloque "Pagos" dentro de la ficha:** muestra cada pago con su **monto, método, estatus y FECHA**, el **total cobrado a ese cliente vs. lo que falta**, y una barra de avance (útil para parcialidades / meses sin intereses).
   - **Encabezado de venta:** arriba de todo, bien visible, qué etapa es, qué tan caliente está, cuál es su objeción, **la fecha del último contacto** y **cuántos días llevo sin contactarlo** (en rojo si lleva demasiado), y **cuál es la próxima acción con su fecha**. Eso es lo que el vendedor necesita ver de un vistazo antes de marcar o escribir.

4. **Embudo por etapas tipo tablero (arrastrar y soltar) — SOLO muestra clientes ACTIVOS.**
   - Tarjetas que muevo entre columnas. Etapas en este orden: **Nuevo → Contactado → Cita agendada → Propuesta enviada → Cliente ganado → Perdido**.
   - **El tablero del embudo muestra ÚNICAMENTE clientes ACTIVOS** (no ganados, no perdidos, no archivados): así nunca se vuelve un basurero ilegible. Los demás viven en sus propias secciones (función 13).
   - Cada tarjeta muestra de un golpe: nombre (clicable → expediente), **valor estimado**, **temperatura (🔥/🟡/🔵)**, avatar/inicial, si tiene **próxima acción vencida** (resáltala en rojo) y si está **estancado** (badge "🕒 N días sin avanzar" cuando lleva mucho en la misma etapa, umbral configurable, default 7 días).
   - Cada columna suma **cuánto dinero hay en esa etapa** ("$ en Propuesta enviada: $120,000").
   - Arriba del embudo, accesos rápidos/contadores a las otras secciones: **"Completados (N)"**, **"Perdidos (N)"**, **"Archivados (N)"**, cada uno clicable. Los conteos y sumas del embudo se calculan **solo con activos**.

5. **Registro cronológico de toda interacción (con FECHAS visibles).** Línea de tiempo por cliente que guarda automáticamente: llamadas, mensajes, citas, pagos, cambios de etapa y de estado, **objeciones registradas**, archivos subidos, reasignaciones y notas. Cada evento muestra **su fecha y hora** en formato humano y en español ("Hoy 3:40 pm", "Ayer", "Lun 9 jun", "hace 3 días"), **quién lo hizo** (qué vendedor), en orden del más reciente arriba. Al registrar un contacto manual, el sistema pone la fecha automáticamente pero **me deja editarla**. Nada se pierde.

6. **Pagos y cobros con estatus, fecha y monto.** Registrar cada cobro con **monto, método (de Transferencia, Tarjeta, Liga de pago (Stripe/Mercado Pago), Meses sin intereses), estatus** (pendiente / pagado / vencido), **la FECHA en que se pagó** (editable) y la fecha de vencimiento si está pendiente. Soporta **pagos en parcialidades / abonos** para un mismo trato: muestra "Pagado $3,000 de $10,000 — falta $7,000" con barra. Un cliente cuenta como "terminó de pagar" **solo cuando la suma de abonos cubre el valor** (eso dispara la celebración de la función 13). El tablero suma lo cobrado del mes, **resalta los pagos vencidos** y separa cobrado parcial vs. lo que falta. Botón **"Generar recibo"** que arma un comprobante simple en PDF (vía impresión del navegador, sin librería de paga) con logo, cliente, concepto, monto, método, fecha y folio consecutivo.

7. **Seguimiento que no deja caer a NADIE (el corazón comercial del sistema).** Cada cliente tiene una **"próxima acción" con fecha**. Construye una sección de **Tareas / Seguimiento** que sea lo primero que yo quiera abrir cada mañana:
   - Una portada **"Mi día"** por usuario: sus recordatorios de hoy, sus acciones vencidas, a quién le toca contactar, sus citas del día, su avance hacia su meta personal y sus menciones nuevas.
   - Una vista **"Hoy te toca"** que liste a **quién contactar hoy**, ordenado por temperatura (primero los 🔥) y por valor.
   - Una alerta clara de **acciones VENCIDAS** (en rojo, arriba de todo). **Ningún cliente activo debe quedar sin próxima acción:** si se queda sin una, márcalo "🟠 Sin seguimiento — defínele una acción".
   - **Velocidad de respuesta al lead:** si un "Nuevo" lleva más de 24 h sin primer contacto, márcalo arriba como "⚠️ Lead frío por demora". En el dashboard, muestra el tiempo promedio de primer contacto del equipo.
   - **Recordatorios puntuales** (texto + fecha + hora) además de la próxima acción. Una **campanita 🔔 en la barra superior** con contador de recordatorios y menciones que vencen hoy o ya vencieron; al abrirla, lista con "Hecho" y "Posponer 1 día"; los vencidos en rojo. Todo dentro del CRM (sin correos ni SMS de paga).
   - Al completar una acción, el sistema **pide de inmediato la siguiente** ("¿Qué sigue con este cliente y para cuándo?") para que la cadena nunca se rompa.
   - Un contador visible: **"Llevas X clientes en riesgo de enfriarse"**.

8. **Botones de un clic para contactar (mensajes que cierran, no que saludan):**
   - Botón **"Enviar correo"** que abre el correo **pre-llenado** (`mailto:` con asunto y cuerpo armados según la etapa y la objeción del cliente).
   - Botón **"WhatsApp"** que abre el chat con el **mensaje ya armado** (`https://wa.me/<número>?text=<mensaje>`, con el texto pre-cargado a partir de mi mensaje tipo y el nombre del cliente ya sustituido). El número en formato internacional sin signos (ej. `5213312345678`), y el texto **codificado para URL** (que no se rompa con acentos ni emojis).
   - **Biblioteca de mensajes que cierran (constrúyela):** plantillas de seguimiento por etapa y por objeción, con tono de cierre: reactivar un frío, vencer "está caro", el "lo voy a pensar", confirmar cita, recuperar pago vencido, **cerrar con urgencia/escasez**, **bajar precio sin regalar** (meses sin intereses/paquete), **pedir el sí final** ("¿lo dejamos cerrado hoy?"), **post-venta/onboarding** al ganado y **pedir referidos**. El vendedor elige una, el sistema la rellena con los datos del cliente, y se manda en segundos.
   - **"Mis plantillas" editables por el usuario:** pantalla donde puedo crear, editar, duplicar y borrar mis propias plantillas usando variables que el sistema sustituye: `{nombre}`, `{empresa}`, `{etapa}`, `{valor}`, `{vendedor}`, `{objecion}`. Vista previa con datos reales antes de mandar; marcar favoritas. Se guardan en la base.

9. **Enlaces compartibles que ayudan a difundir ("Comparte y crece").** Genera **ligas listas para pegar** de la landing y de los formularios:
   - Panel **"Comparte y crece"** con la liga pública de mi landing **copiable con un solo botón** ("Copiar liga ✓") y **botones de compartir directo** a WhatsApp, Facebook, Instagram y "Copiar liga".
   - **Código QR descargable** como PNG ("Descargar QR") para volantes, mostrador o eventos.
   - **Previsualización cuidada al pegar la liga (Open Graph):** genera una imagen de previsualización de marca (mi color + nombre del negocio) y configúrala como imagen Open Graph y Twitter Card, con su título y descripción, para que en WhatsApp/Facebook/Instagram se vea una tarjeta profesional, no una liga pelona.
   - **Etiquetas de origen por liga (UTM simples):** generar variantes marcadas por canal (instagram, whatsapp, volante, facebook). **El canal viaja hasta el dashboard:** cuando un lead entra por una liga con etiqueta, guarda ese canal en su expediente y úsalo en el desglose "De dónde llegan mis clientes" del tablero. La cadena completa debe funcionar: liga marcada → lead con su canal → reporte por canal.
   - Cada lead que entre por cualquiera de estas ligas entra como "Nuevo", con su origen marcado y su próxima acción puesta.

10. **Cuentas, roles y panel de administrador (control de acceso REAL — ver 4.bis-C y K).**
    - Una **cuenta admin (yo)** que puede **dar de alta usuarios/vendedores**, cada uno con su acceso y **rol REAL** validado en el servidor. **ADMIN** ve y edita todo, gestiona usuarios, ve actividad del equipo, exporta/respalda y vacía papelera. **VENDEDOR** ve y edita SOLO sus clientes/pagos/citas y su propia meta; no ve datos de otros ni entra al panel admin (ni por URL directa). Opcional un rol **"solo lectura"** (un contador/socio que solo mira números).
    - **Aislamiento de datos por rol de verdad** (no escondiendo botones): cada consulta respeta el rol del usuario logueado. El admin puede **reasignar un cliente** a otro vendedor y **mover toda la cartera** de alguien que sale del equipo, sin perder historial (queda en la bitácora; al nuevo dueño le llega una mención).
    - Autenticación por **correo + contraseña hasheada** (bcrypt/argon2, nunca texto plano), con sesiones seguras. Crea ya mi usuario admin con los datos del seed (sección 5) y dime usuario y contraseña en el resumen final.
    - **Panel de administrador** robusto (sección solo para admin): gestión de usuarios (alta, desactivar, editar, asignar rol, resetear contraseña), **Configuración del negocio** en un solo lugar, **"Actividad del equipo"** (bitácora de auditoría + avance por vendedor), y accesos rápidos a Respaldar/Restaurar, Papelera, Archivados.

11. **Tablero del mes con METAS y CRECIMIENTO (el panel del dueño).**
    - **Meta del mes vs. real**, con **barra de avance** clara hacia **500 mil con 10 clientes nuevos** (ej. "Vas en $182,000 de $300,000 — 61% — faltan 11 días"). Si la meta es en clientes, mídela en clientes.
    - **Metas por vendedor:** cada vendedor tiene su propia meta mensual (en dinero o cierres), editable por el admin, con barra personal en "Mi día" y semáforo (verde/ámbar/rojo) en el panel de Equipo.
    - **Crecimiento mes a mes (clave — bien visible):** gráfica de barras/líneas de los **últimos 6 meses** de ingresos cobrados y clientes ganados, con comparación contra el mes anterior con flecha y % ("Ingresos: $182,000 ▲ +18% vs. mes pasado", verde si sube, rojo si baja). Junto a cada número grande, comparación contra **el mismo punto del mes pasado** ("Citas: 18 ▲ +20% vs. mismo día del mes anterior"). **Gráficas que nunca se ven vacías ni rotas:** si hay pocos datos, muestra los que haya con un texto suave ("Aún juntando historial, esto se llena solo"), nunca un cuadro en blanco.
    - Números grandes del mes: **nuevos interesados, citas agendadas, propuestas enviadas, clientes ganados, ingresos cobrados, pagos pendientes/vencidos**.
    - **Tasa de cierre** y **valor del embudo** (dinero vivo en negociación).
    - **Pronóstico de cierre del mes:** suma el valor del embudo activo ponderado por probabilidad de cada etapa y compáralo contra la meta, con semáforo (🟢 vas a llegar / 🟡 ajustado / 🔴 te falta) y la frase "necesitas cerrar $X más / N clientes más en N días".
    - **De dónde llegan mis clientes:** desglose por origen/canal con leads y dinero por cada uno, marcando con flecha y % qué canal subió o bajó vs. el mes anterior.
    - **Reporte "Por qué perdemos ventas":** conteo de pérdidas por motivo (alimentado por el motivo obligatorio al marcar Perdido).
    - **Ranking del equipo:** tabla ordenada por cierres/ingresos del mes con 🥇🥈🥉, % de meta por cada quien, clientes en riesgo y pagos vencidos por cobrar de cada uno. Si el negocio paga comisión (configurable global o por vendedor), muestra cuánto lleva ganado de comisión cada quien; si no se configura, esa tarjeta no aparece.
    - **Mapa de calor del embudo** y **bento grid** para los números clave.
    - El seed carga **datos de varios meses hacia atrás** (sección 5) para que estas gráficas se vean vivas desde el primer minuto.

12. **Asistente con IA dentro del sistema (tu copiloto de ventas — constrúyelo completo).**
    El CRM lleva un asistente de IA que hace **exactamente estas 5 cosas**, cada una con su propio botón claro dentro de la ficha del cliente:
    - **a) Redacta el mensaje que cierra.** Borrador (WhatsApp o correo) personalizado: nombre, etapa, última interacción, **objeción registrada** y mi mensaje tipo. Pensado para mover al cliente a la siguiente etapa. Yo lo reviso y lo mando con los botones de un clic.
    - **b) Clasifica la temperatura del cliente.** Lee el expediente y asigna **🔥/🟡/🔵 con una frase de porqué**.
    - **c) Sugiere la próxima acción.** Una acción concreta con fecha sugerida; si la apruebo, la guarda como la "próxima acción".
    - **d) Resume el expediente.** 3–5 líneas de toda la historia del cliente, incluyendo objeción y dónde quedó la última conversación.
    - **e) Maneja la objeción.** Dado lo que el cliente dijo, sugiere una respuesta concreta y el siguiente paso. (Sin llave, cae a plantilla por tipo de objeción de la función 8.)

    **Reglas técnicas del asistente de IA (cúmplelas para que no rompa):**
    - Usa la **API de Anthropic (Claude)** con un modelo vigente y económico para texto (consulta los IDs y precios actuales en la documentación oficial de Anthropic antes de fijarlo; **no inventes el nombre del modelo**). Pon el ID del modelo en **una sola constante** fácil de cambiar.
    - La llave va **solo** en la variable de entorno `ANTHROPIC_API_KEY`, leída en el **servidor** (nunca en el navegador, nunca en el código, nunca en GitHub).
    - **Degradación elegante OBLIGATORIA:** si `ANTHROPIC_API_KEY` no está, las 5 funciones **siguen funcionando con plantillas inteligentes locales**, con un aviso amable ("Activa el asistente de IA poniendo tu llave para respuestas más personalizadas"). El CRM **jamás** debe truncar, mostrar error rojo ni pantalla en blanco por la IA. Toda llamada va envuelta en manejo de errores: si la API falla o tarda, cae a la plantilla local.
    - En `.env.example` deja `ANTHROPIC_API_KEY=` con un comentario en español de dónde sacarla (console.anthropic.com → API Keys) y aclarando que **es opcional**.

13. **Cierre, celebración y limpieza del embudo (estados Ganado / Perdido / Archivado).**
    Cada cliente tiene un **estado de cartera**: **ACTIVO**, **GANADO/COMPLETADO**, **PERDIDO** o **ARCHIVADO**. Botones grandes con ícono + palabra en la ficha y en la tarjeta del embudo: "Marcar como ganado 🎉", "Marcar como perdido", "Archivar". Cada estado se muestra como **badge legible** (palabra + ícono Lucide + color, nunca solo color).
    - **GANADO / terminó de pagar:** dispara una **animación de celebración** breve (confeti/estrellas con Framer Motion, ~1.5–2 s, **respetando `prefers-reduced-motion`**: si está activo, solo un mensaje grande de éxito sin movimiento) con toast "¡Cerraste a [nombre]! 🎉 +$[valor]". Suma su monto a "ganado del mes" y **mueve la tarjeta a la sección "Clientes completados"** (sale del embudo activo). Esa sección suma el dinero total, permite buscar/ordenar por fecha o monto, abrir expediente y **reactivar** (recompra).
    - **PERDIDO:** pide **el motivo** desde una lista corta editable (precio, se fue con la competencia, no contestó, no era buen momento, no calificaba, otro + texto libre) y mueve al cliente a la sección **"Perdidos"** (tono neutro, sin celebración, sin regaños). Botón **"Reactivar"** que lo regresa al embudo como "Nuevo" con próxima acción de reenganche ya puesta. La sección muestra los **motivos más comunes de pérdida**.
    - **ARCHIVADO:** cualquier cliente, en cualquier estado, puede **archivarse** (con confirmación: "¿Archivar a [nombre]? Podrás restaurarlo cuando quieras"). Archivar lo saca de todas las vistas activas y de los conteos **sin borrar nada**, y lo manda a **"Archivados"**, donde hay un botón **"Restaurar"** que lo regresa a su estado y etapa anterior. **Archivar NO es borrar** (borrar es la Papelera, sección 4.bis-E, con doble confirmación).
    - **Transiciones animadas pero sobrias:** al perder/archivar, la tarjeta se desvanece del embudo (200–300 ms) y reaparece en su sección, para que yo **vea** a dónde se fue. Todo respeta `prefers-reduced-motion`.
    - Cada cambio de estado queda en la **bitácora de auditoría** y en la línea de tiempo del expediente con su **fecha** ("Marcado como Ganado el 14/jun/2026").
    - El menú principal añade accesos a **"Completados"**, **"Perdidos"** y **"Archivados"** (íconos Lucide `Trophy`, `XCircle`, `Archive` + su palabra), cada uno con su estado vacío cálido.

14. **Páginas públicas de agendamiento por vendedor (estilo Calendly simple).**
    - Cada usuario/vendedor tiene una **liga pública propia** (ej. `/agenda/maria`) con una página limpia de marca donde un interesado **solo puede agendar una cita con esa persona**: ve el nombre y avatar de la persona, una frase corta ("Agenda una llamada conmigo"), los **horarios libres** (respetando de 09:00 a 18:00 y 45 minutos, sin chocar con citas ya tomadas ni ofrecer fuera de horario) y un **formulario corto** (nombre, WhatsApp y, si acaso, correo). Hereda la identidad de marca y se ve impecable en celular y al pegar la liga (Open Graph cuidado).
    - Al agendar: la cita **se guarda en la agenda de ese vendedor**, el interesado **entra al embudo como "Nuevo" asignado a ESE vendedor**, con origen "Agenda [nombre]" y próxima acción "Confirmar cita" ya puesta. Si Google está conectado, crea evento + Meet e invita a ambos; si no, **degradación elegante** como la función 2. El visitante recibe **confirmación cálida** con los datos de su cita.
    - Una **pestaña "Páginas de agenda"** lista todas las ligas del equipo: activar/desactivar, **copiar de un clic**, **QR descargable**, y **cuántas citas le ha generado** su liga a cada vendedor.

15. **Buscador global (una sola barra que encuentra TODO).** Visible arriba en **todas** las pantallas (en celular, un ícono `Search` que abre la barra a pantalla completa). Atajo de teclado **"/" o Ctrl/Cmd+K** para abrirlo desde cualquier lado.
    - Una sola barra que busca a la vez en: **clientes** (nombre), **empresas**, **teléfonos/WhatsApp**, **correos**, **notas**, **citas**, **pagos** y **etiquetas/objeciones**. Busca conforme escribo (con un pequeño retardo/debounce) y muestra resultados **agrupados por tipo** ("Clientes", "Citas", "Pagos", "Notas") con su ícono y el **texto encontrado resaltado**.
    - Cada resultado es clicable y lleva **directo** a su lugar (cliente → su expediente completo; cita → la agenda; pago → el pago). Navegable con flechas del teclado y Enter. Muestra **búsquedas recientes**.
    - **Rápido y tolerante:** insensible a mayúsculas/minúsculas y, si puedes, a acentos ("jose" encuentra "José"). Corre en el servidor con consultas **indexadas** y **paginadas** (no traer todo de golpe). **Respeta los permisos** (un vendedor solo encuentra lo suyo) y **excluye la Papelera**.
    - **Sin resultados:** mensaje cálido ("No encontré nada con 'xxx'. Revisa cómo lo escribiste o crea un cliente nuevo") con botón "+ Nuevo".

16. **Acciones de productividad sobre los clientes (que se sienta producto, no demo):**
    - **Duplicar cliente** (copia datos base sin historial/pagos/archivos, sufijo " (copia)").
    - **Etiquetas libres de colores** que el admin crea y administra ("VIP", "Referido", "Pagó anticipo"); varias por cliente, filtrables en Clientes y embudo; se guardan en una tabla `Etiqueta`; al borrar una etiqueta solo se quita de los clientes.
    - **Favoritos** (estrella ☆/★ por usuario) con sección "⭐ Mis favoritos" arriba de la lista.
    - **Selección múltiple y acciones en lote** (cambiar etapa, asignar vendedor, etiquetar, archivar, exportar) con barra flotante y confirmación antes de lo destructivo.
    - **Importar clientes desde CSV/Excel** con vista previa, emparejado de columnas y prevención de duplicados; reporta "Se importaron 84, se omitieron 3 repetidos" (librería de parseo CSV gratuita).
    - **Prevención de duplicados al crear:** si ya existe alguien con el mismo teléfono o correo, aviso amable ("Ya tienes a Juan Pérez con este WhatsApp. ¿Abrir su ficha o crear uno nuevo?").
    - **Reactivación de fríos/perdidos:** vista "Para reactivar" que junta perdidos viejos y fríos sin movimiento, con botón "Reactivar".

17. **Actividad reciente (feed del equipo).** Sección "Actividad reciente" (admin ve todo, vendedor lo suyo) en orden cronológico: "Ana movió a Juan a Propuesta enviada", "Se ganó a Laura Méndez 🎉", con ícono Lucide, autor y "hace 5 min". Se alimenta de la bitácora de auditoría.

---

## 3. CÓMO DEBE VERSE Y SENTIRSE (diseño UX/UI 2026 — esto SÍ importa, hazlo de verdad)

> **El diseño no es decoración: es lo que hace que yo (y mi equipo, que no es de tecnología) lo usemos todos los días sin frustrarnos.** Un CRM que el equipo no usa no vende nada. Quiero que se vea como un producto que pagaría, no como una plantilla. Lo voy a usar mucho desde el **celular**, así que primero piensa en pantalla chica y luego en computadora.

### 3.1 Sensación general (la "vibra" del producto)
- Que se vea **profesional, moderno y caro**, NUNCA como una hoja de cálculo ni como un formulario aburrido.
- **Tendencias 2026 aplicadas con sobriedad (sin exagerar):**
  - **Vidrio translúcido sobrio (liquid glass):** tarjetas y barras con `backdrop-blur`, bordes finos semitransparentes y luz tenue. Úsalo en navegación, tarjetas del embudo, modales y panel del asistente IA, NO en todo a la vez.
  - **Tres modos de tema: claro, oscuro y automático (del sistema)**, con selector visible que **recuerda la preferencia por usuario**. Por defecto arranca en "Automático". (Detalle completo en 3.9.) El acento siempre es mi color de marca **Dorado cálido (#e8b763)**.
  - **Espaciado generoso y aire:** nada apretado. El "vacío" es parte del lujo.
  - **Bento grid en el Tablero** para los números clave (meta del mes, crecimiento, cierres, embudo).
  - **Microanimaciones con propósito** (Framer Motion): transiciones suaves al cambiar de sección, tarjetas que se elevan al pasar el cursor, conteo animado de los números del dashboard, movimiento natural al arrastrar tarjetas del embudo. **Nada que maree**; 150–250 ms, y respeta `prefers-reduced-motion`.

### 3.2 Tipografía grande y jerarquía clara (la veo desde el celular)
- **Tipografía grande, legible y con jerarquía obvia.** Texto base nunca menor a **16px**; títulos grandes y con peso; números del dashboard **muy grandes** (32–48px). Nada de letra chiquita gris ilegible. Pensado para **35–60 años**.
- Fuente limpia y moderna de Google Fonts (Inter, Geist o similar) vía `next/font`. Máximo dos pesos por pantalla.
- **Contraste alto siempre.** Evita gris claro sobre gris.

### 3.3 Identidad visual DIFERENCIADA por pestaña/sección (clave para orientarse)
Cada sección se siente **propia** (sé de un vistazo dónde estoy) pero todas comparten el mismo lenguaje visual. La diferenciación es por **ícono + color de acento secundario + encabezado con título grande y una frase corta de para qué sirve**. El color de marca **Dorado cálido (#e8b763)** es el acento principal de TODO; cada sección añade un **matiz propio** en armonía con la marca:

| Sección | Ícono Lucide | Matiz de acento propio | Frase guía (subtítulo) |
|---|---|---|---|
| **Tablero (Dashboard)** | `LayoutDashboard` | el color de marca puro | "¿Vas a cerrar el mes?" |
| **Clientes** | `Users` | azul sereno | "Todas tus personas en un solo lugar" |
| **Embudo** | `KanbanSquare` | morado/índigo | "Mueve a cada cliente hacia la venta" |
| **Agenda** | `CalendarDays` | verde | "Tus citas, organizadas solas" |
| **Pagos** | `Wallet` o `BadgeDollarSign` | esmeralda/dorado | "Lo que cobraste y lo que falta" |
| **Tareas / Seguimiento** | `ListChecks` | ámbar/naranja | "A quién toca contactar hoy" |
| **Completados** | `Trophy` | verde éxito | "Tu muro de victorias" |
| **Perdidos** | `XCircle` | gris neutro | "Aprende por qué y reactiva" |
| **Archivados** | `Archive` | gris piedra | "Guardados sin perder nada" |
| **Páginas de agenda** | `CalendarPlus` o `Link` | teal/verde-azulado | "Tu liga para que te agenden solos" |
| **Equipo** | `UserCog` | cian | "Tu gente y sus metas" |
| **Comparte y crece** | `Share2` | el color de marca con brillo | "Difunde tu landing y mide qué canal vende" |
| **Buscador global** | `Search` | el color de marca | "Encuentra lo que sea, al instante" |
| **Asistente IA** | `Sparkles` | el color de marca con brillo | "Tu copiloto para vender" |
| **Panel admin** | `ShieldCheck` | el color de marca | "Tu equipo, tus datos, tu negocio" |
| **Landing pública** | `Globe` | el color de marca puro | (cara al cliente, ver 3.7) |

- **Iconografía limpia y consistente tipo Claude:** usa **solo** la librería **Lucide** (trazo fino y uniforme), un mismo tamaño base por contexto, mismo grosor. **Nunca** mezcles estilos ni uses emojis como íconos de navegación (los emojis solo en las etiquetas de temperatura 🔥🟡🔵 y como detalle cálido en mensajes). **Cada ícono lleva SIEMPRE su texto** (nunca un ícono solo sin etiqueta en la navegación principal).
- El **matiz de cada sección** se ve en el ícono activo del menú, una línea/realce bajo el título y los detalles pequeños (badges, barras). El **fondo y las tarjetas se mantienen neutros** en todas las secciones; lo que cambia es el acento.

### 3.4 Estados de interacción (todo lo que toco debe "responder")
Define y aplica **todos** los estados visuales en botones, tarjetas, campos y enlaces:
- **Reposo:** claro y legible, área de toque ≥44×44px en celular.
- **Hover:** leve cambio de color/elevación; cursor "manita" en todo lo clicable.
- **Activo / al presionar:** un pequeño "hundimiento" que confirma el toque.
- **Foco (teclado):** anillo de foco visible y claro (no lo quites).
- **Cargando:** botones con spinner y texto "Guardando…" deshabilitados (sin doble clic); **skeletons** mientras cargan listas/tablero, nunca pantalla en blanco.
- **Deshabilitado:** atenuado y claramente no-clicable, con pista del porqué si aplica.
- **Vacío (empty state):** mensaje cálido + ícono + botón de qué hacer.
- **Éxito:** **toast** verde breve ("Cliente guardado ✓") y/o cambio visible inmediato.
- **Error / aviso:** mensajes en **lenguaje humano y en español**, en tono amable, qué pasó + qué hacer + botón "Reintentar". Los avisos de degradación elegante (sin Google, sin llave de IA, sin almacenamiento de archivos) van como **banners suaves informativos**, no como errores rojos alarmantes.

### 3.5 Navegación e intuición sin manual (CRÍTICO — debe entenderse solo)
- Una persona que **no es de tecnología** debe entender el sistema **sin que nadie le explique**. Esa es la prueba de fuego.
- **Navegación principal siempre visible:** en computadora, **barra lateral** con las secciones (ícono + nombre + sección activa resaltada con su matiz). En celular, **barra inferior** fija con las 4–5 acciones más usadas (Tablero, Clientes, Embudo, **Seguimiento**, +Nuevo) y un menú "Más" para el resto (incluido el botón Ayuda).
- **Botón "+ Nuevo" siempre a la mano** (flotante o destacado) para agregar cliente/cita/pago sin buscar dónde.
- **Lenguaje cotidiano, no técnico:** "Agregar cliente", "Agendar cita", "Registrar pago", "Cobrar", "Mover de etapa", "Compartir mi landing". Nada de jerga ("registro", "entidad", "instancia", "query").
- **Una acción principal clara por pantalla** (un botón protagonista en mi color de marca).
- **Íconos "i" de información (OBLIGATORIO):** junto a cada campo importante y al título de cada sección, un pequeño ícono "i" (Lucide `Info`) que al pasar el cursor o tocarlo muestra un tooltip/popover que explica en lenguaje cotidiano para qué sirve **y da un consejo de venta** (detalle en 3.12). Nunca un "i" que no haga nada.
- **Texto de ayuda bajo los campos** cuando haga falta ("Pon el WhatsApp con lada, ej. 33 1234 5678").
- **Confirmación antes de borrar SIEMPRE** (modal claro "¿Seguro que quieres eliminar a [nombre]? Esto no se puede deshacer"), diferenciando visualmente **borrar** (rojo, raro) de **archivar** (neutro, recomendado). Las confirmaciones dicen claro qué va a pasar ("Esto va a marcar a Juan como Ganado y lo moverá a Clientes completados. ¿Seguro?").
- **Tour guiado de bienvenida POR CADA USUARIO** y **botón "Ayuda / Tutorial" siempre visible** (detalle en 3.10 y 3.11).

### 3.6 Accesibilidad (que cualquiera pueda usarlo)
- Contraste **WCAG AA**, texto grande, áreas de toque amplias.
- Todo lo clicable alcanzable y operable **con teclado**, con foco visible.
- Íconos e imágenes con **texto alternativo**; nunca comuniques algo **solo con color** (acompaña con texto o ícono).
- Respeta `prefers-reduced-motion` y `prefers-color-scheme`.

### 3.7 La landing pública (cara al cliente — de marca y que CONVIERTA)
- Hereda la **misma identidad** (liquid glass sobrio, mi color de marca, tipografía grande) pero más limpia y enfocada a convertir: encabezado con propuesta de valor, **calendario visible**, formulario corto, prueba de confianza.
- **Una sola llamada a la acción** dominante ("Agenda tu cita"), perfecta en celular.
- Carga rápido y se ve impecable al compartirla (Open Graph cuidado).

### 3.8 Consistencia (un solo sistema de diseño)
- Construye **tokens/variables de diseño** (colores, tipografías, radios, sombras, espaciados) en un solo lugar (Tailwind / CSS) y úsalos en todo. Mi **color de marca Dorado cálido (#e8b763)** se cambia en **un solo sitio** y se actualiza todo el sistema.
- Mismos componentes reutilizables (botón, tarjeta, modal, campo, badge, toast, skeleton) en todas las pantallas.
- **Responsivo de verdad:** celular angosto, tablet y compu; nada se desborda, encima ni queda ilegible; las tablas se vuelven tarjetas apilables en celular.

---

> **Regla maestra de esta sección 3.9–3.20:** este CRM lo va a usar gente que **no es de tecnología** (35–60 años, muchos desde el celular). No dejes NADA a la interpretación. Cada botón, ícono, menú, animación y mensaje debe explicarse solo: **siempre ícono + palabra en español cotidiano**, ayudas visibles, confirmaciones claras y un camino obvio de "¿y ahora qué hago?". Si una pantalla necesita que alguien la explique, está mal hecha: rehazla. Construye TODO lo de abajo; ninguna parte es opcional.

### 3.9 Tres modos de tema: claro, oscuro y "del sistema" (obligatorio)
- Selector con **TRES opciones**, no dos: **☀️ Claro**, **🌙 Oscuro** y **🖥️ Automático (del sistema)**. "Automático" sigue `prefers-color-scheme` y cambia solo si el usuario cambia su sistema, sin recargar.
- **Dónde va:** visible en la barra superior (icono sol/luna) **y** en **Configuración → Apariencia**, con las tres opciones como botones grandes con su ícono Lucide (`Sun`, `Moon`, `Monitor`) **y su palabra debajo**. La opción activa, claramente marcada.
- **Memoria POR USUARIO:** guarda la preferencia **ligada a la cuenta** (en la base, en su perfil), no solo en el navegador; si entra desde otro dispositivo, ve su tema. Como respaldo inmediato usa también `localStorage` para que no haya **parpadeo** (aplica el tema antes de pintar la página).
- Los tres modos se ven impecables en TODAS las pantallas (incluida la landing, el expediente, el embudo y los modales). Contraste AA en los tres. Transición de tema suave (200 ms, desactivable con reduce-motion).

### 3.10 Onboarding de primer uso POR CADA USUARIO (tour guiado, no tarjetas sueltas)
- La primera vez que **cada usuario** entra (cada cuenta por separado, no solo el admin), lánzale un **tour guiado paso a paso con resaltado** (coach-marks): oscurece la pantalla y resalta el elemento del que habla (el menú, "+ Nuevo", "Hoy te toca", el buscador, el selector de tema, el botón Ayuda) con un globo de texto corto y botones grandes **"Siguiente"**, **"Atrás"** y **"Saltar tour"**.
- **Adaptado al rol:** al **admin**, Panel admin, alta de usuarios, equipo y "Comparte y crece"; al **vendedor**, "Hoy te toca", su embudo, el expediente y los botones de WhatsApp/correo. No le muestres a un vendedor cosas de admin.
- **Se puede saltar** en cualquier momento, y se **marca como completado por usuario en la base** (campo `onboardingCompletado`), para que no se repita. Lenguaje 100% de venta, no técnico.
- **Pasos sugeridos (mínimo 6):** 1) "Este es tu menú, aquí está todo." 2) "Aquí ves a **quién te toca contactar hoy** — ábrelo cada mañana." 3) "Este buscador encuentra **cualquier** cliente, teléfono o nota al instante." 4) "Con **+ Nuevo** agregas un cliente en segundos." 5) "Al hacer clic en el **nombre** de un cliente ves todo su expediente." 6) "Aquí cambias el tema, y aquí (botón Ayuda) puedes **volver a ver este tutorial** cuando quieras."
- Constrúyelo **sin librerías de paga** (componente propio con overlay, o una librería gratuita tipo `driver.js` verificando su API).

### 3.11 Botón "Tutorial / Ayuda" siempre visible (relanza el tour)
- Botón **"Ayuda / Tutorial"** (Lucide `HelpCircle`/`LifeBuoy` **+ la palabra "Ayuda"**) **siempre visible** en la barra superior (y en el menú "Más" en celular). Al tocarlo abre un panelito con: 1) **"Ver el tutorial de nuevo"** → relanza el tour de 3.10 desde el paso 1; 2) **"Atajos de teclado"** (3.19); 3) **"¿Cómo uso esto cada mañana?"** → el ritual diario (abrir "Hoy te toca", contactar calientes, registrar y dejar próxima acción). Nunca desaparece.

### 3.12 Íconos "i" de información con tooltip/popover y consejo
- Junto a **cada campo que pueda confundir** y al **título de cada sección**, un ícono "i" pequeño (Lucide `Info`, color tenue). Al pasar el cursor o tocarlo, un tooltip/popover que 1) explica para qué sirve en español sencillo, y 2) da un **consejo práctico de venta**. Ejemplos obligatorios:
  - **Temperatura:** "Qué tan cerca está de comprar. 🔥 Caliente = atiéndelo hoy. 🔵 Frío = a futuro. Consejo: gasta tu energía primero en los calientes."
  - **Objeción principal:** "La razón por la que NO te ha comprado. Anótala apenas la oigas: es lo que vas a vencer para cerrar."
  - **Próxima acción y fecha:** "El siguiente paso con este cliente y cuándo. Si lo dejas vacío, el cliente se te enfría. Siempre déjale una."
  - **Valor estimado:** "Cuánto dinero representa este cliente si cierra. Sirve para saber a quién priorizar."
  - **Embudo:** "Arrastra cada cliente a la etapa en la que va. Abajo de cada columna ves cuánto dinero hay ahí."
  - **Pagos vencidos:** "Ya te dijeron que sí pero no han pagado. Cobrar esto es la venta más fácil."
- El popover se cierra tocando fuera; es accesible por teclado (foco + Enter) y tiene texto alternativo. Todos los "i" dan información útil.

### 3.13 El nombre del cliente siempre abre su expediente (en toda vista)
- En **cualquier** lugar donde aparezca el nombre de un cliente (Clientes, Embudo, Buscador, "Hoy te toca", Completados, Perdidos, Archivados, tablero, pagos, agenda, ranking), el nombre es un **enlace clicable** (manita, subrayado al pasar, accesible por teclado) que abre su **expediente completo**. **No debe haber ningún nombre "muerto".** Verifícalo vista por vista.

### 3.14 Filtros, orden y paginación en TODAS las listas
- En Clientes, Pagos, Citas, Completados, Perdidos y Archivados, controles **claros con ícono + palabra**:
  - **Filtros** combinables: etapa, temperatura, origen/canal, vendedor (solo admin), estatus de pago, etiqueta, rango de valor, "con próxima acción vencida". Filtros activos como **chips quitables** ("Etapa: Propuesta ✕") y botón "Limpiar filtros". Se puede guardar como **"Vista guardada"** con nombre.
  - **Orden** por nombre (A–Z), valor, fecha de próxima acción (lo más urgente primero), más reciente.
  - **Paginación o scroll infinito** (de 20–25 en 25) para no cargar todo de golpe, con skeletons y contador "Mostrando 20 de 134". En el servidor con `skip`/`take` de Prisma.
  - **Columnas configurables** en Clientes (elegir y reordenar columnas, recordado por usuario; en celular se colapsa a tarjetas).
  - Estado vacío tras filtrar: "Ningún cliente con estos filtros. Prueba quitar alguno."

### 3.15 Perfil de usuario + Configuración (pantallas propias)
- **Mi perfil** (`User`): nombre, foto/inicial, correo, rol (solo lectura para el vendedor), **cambiar mi contraseña** (con confirmación, siempre hasheada). Muestra "Tu tutorial: completado / pendiente" con botón para relanzarlo.
- **Configuración del negocio** (`Settings`, solo admin para lo del negocio): **Apariencia** (los tres modos de tema), y todo lo editable **sin tocar código**: nombre, logo, color de marca (en un solo lugar → actualiza todo), **moneda principal** (MXN/USD/EUR/COP/ARS… con símbolo y separadores correctos; permite marcar moneda por pago, sin inventar tipo de cambio), **huso horario** del negocio (las fechas se guardan en UTC y se muestran en la zona del negocio para que una cita de las 5pm no se recorra al publicar), horario y duración de cita, **etapas del embudo** (agregar/renombrar/reordenar arrastrando/archivar; al quitar una etapa con clientes, obliga a moverlos primero), **métodos de pago**, **motivos de pérdida**, mensaje tipo de WhatsApp, **meta del mes** y **metas por vendedor**, **comisión** (global o por vendedor), **umbral de estancamiento**, y acceso a Respaldar/Exportar.
- **Menú de avatar** arriba a la derecha (clic en mi inicial → "Mi perfil", "Configuración", "Ayuda", "Cerrar sesión").

### 3.16 Densidad y favoritos
- Interruptor **"Vista compacta / cómoda"** (guardado por usuario): "cómoda" (más aire, celular y 35–60) y "compacta" (más filas, escritorio). Cambio inmediato, solo ajusta espaciados con una clase global.
- **Favoritos** (3.13 / función 16) con sección "⭐ Mis favoritos" por usuario.

### 3.17 Accesibilidad reforzada + atajos de teclado
- **Navegación completa por teclado:** recorrer y operar TODO con Tab/Shift+Tab/Enter/Esc. Esc cierra modales y el buscador. Trampas de foco en modales (el foco no se escapa).
- **Lectores de pantalla:** `aria-label` en botones de solo ícono, roles correctos en menús/listas/diálogos, `alt` en imágenes.
- **Atajos** (lístalos en Ayuda): `/` o `Ctrl/Cmd+K` abre el **buscador**; `N` abre **+ Nuevo**; `G` luego `H` va a **"Hoy te toca"**; `?` abre la lista de atajos. Opcionales, nunca estorban a quien usa mouse/dedo.

### 3.18 Estados de error de red y guardado automático
- En formularios largos (ficha, configuración), **guardar borrador automático** en el navegador para no perder lo capturado si se va el internet o se recarga. Si una acción falla por red, "Sin conexión — reintentando…" con botón **"Reintentar"**, en vez de perder el dato. Indicador discreto "Guardado ✓" cuando sí guardó.

### 3.19 Micro-UX que hace sentir "producto terminado"
- **Título de pestaña y favicon de marca:** `<title>` claro ("Hoy te toca (3) · Elizabeth Lopez Leon") y favicon en el color de marca.
- **Transiciones de página suaves** (150–250 ms, respeta reduce-motion), nunca un salto brusco.
- **"Deshacer" en acciones destructivas:** al borrar/archivar/mover de etapa, además de la confirmación, un toast con **"Deshacer"** por ~6 segundos.
- **Migas de pan / contexto:** sección activa resaltada con su matiz, título grande de la pantalla, y en el expediente un **"← Volver a clientes"**.
- **Página 404 y error 500 amables y de marca:** en español, con ícono Lucide y botón grande **"Volver al inicio"**, nunca la pantalla blanca de error técnico.
- **PWA básica instalable:** manifest + íconos para "Agregar a la pantalla de inicio" en celular y abrirlo como app a pantalla completa. Todo gratis con Next.js, sin tiendas de apps.

### 3.20 Etiquetas de estado y botones de cambio de estado
- **Activo / Ganado / Perdido / Archivado** como **badges legibles** (palabra + ícono Lucide + color), nunca solo color: verde palomita = Ganado, color de marca = Activo, neutro = Perdido, gris piedra = Archivado.
- **Empty states cálidos** en las secciones nuevas: "Aún no tienes clientes completados — cierra tu primera venta y aparecerá aquí 🎉", "No hay clientes perdidos", "No hay nada archivado", "Hoy no tienes pendientes 🎉".

---

## 4. LO TÉCNICO (decide tú lo más simple y robusto — NO me hagas contratar nada de paga)

- Usa **Next.js (App Router) + React + Tailwind CSS + TypeScript**. **Antes de programar, lee la documentación de Next.js incluida en el proyecto** (`node_modules/next/dist/docs/`) porque esta versión puede traer cambios respecto a lo que conoces; respeta los avisos de deprecación.
- Íconos con **Lucide** (único set, trazo uniforme tipo Claude); animaciones suaves con **Framer Motion** (respetando `prefers-reduced-motion`); arrastrar-y-soltar con **dnd-kit**; gráficas del dashboard con una librería ligera de React (por ejemplo **Recharts**); fuente vía **next/font**. Implementa **el sistema de diseño completo de la sección 3** con tokens/variables (color de marca en un solo lugar), componentes reutilizables (botón, tarjeta, modal, campo, badge, toast, skeleton) y todos los **estados de interacción**. Define el sistema una vez y reúsalo; no improvises estilos pantalla por pantalla.
- **Autenticación y sesiones:** usa una librería estándar (por ejemplo **Auth.js / NextAuth con credenciales**) en vez de inventar el login. Secreto de sesión en `AUTH_SECRET` (variable de entorno).
- **Validación de entrada:** usa **Zod** (o similar) para validar TODA entrada en el servidor.

### Base de datos (LEE ESTO CON CUIDADO — es donde más gente se rompe al publicar)
La base de datos debe **funcionar igual de bien en mi compu y publicada en internet**. **Tus datos de clientes son el activo más valioso del negocio: si se pierden al publicar, perdiste tu cartera.** Usa **Prisma** como capa de datos (ORM):
- **Para desarrollar local:** SQLite con un archivo dentro del proyecto está bien para probar.
- **PERO para publicar en Vercel, SQLite con archivo NO sirve**: el servidor de Vercel es de solo lectura y se reinicia, así que un archivo SQLite ahí se borra y pierde mis clientes. Para producción usa una de estas dos opciones **gratuitas y sin tarjeta**, configurada de punta a punta:
  - **Opción recomendada:** **Postgres gratis** (la integración de Vercel Postgres / **Neon** desde el panel de Vercel, plan free). Prisma se conecta con `DATABASE_URL`.
  - **Alternativa válida:** **SQLite en la nube tipo Turso/libSQL** (plan free).
- Prisma lee `DATABASE_URL` de variable de entorno. En `.env.example` deja `DATABASE_URL=` con un comentario en español en pasos numerados de cómo crear la base gratis y pegar la URL.
- **Migraciones:** `npx prisma migrate dev` en local; en producción **`npx prisma migrate deploy`** (que NO borra datos). **PROHIBIDO** `prisma migrate reset` o `db push --force` en producción.
- **Índices:** agrega índices a los campos por los que se busca y filtra (nombre, teléfono, correo, empresa, etapa, estado, vendedor dueño, fecha) para que la app no se ponga lenta con muchos clientes.

### Conexiones externas (Google, IA, almacenamiento de archivos) — todas opcionales para arrancar
- **Google Calendar / Meet:** instrucciones exactas y mínimas de qué activar en Google Cloud; credenciales en variables de entorno. El CRM debe **abrir y funcionar** aunque no esté conectado (la cita se guarda igual, función 2).
- **Almacenamiento de archivos** (función 3 / 4.bis-G): por defecto guarda archivos pequeños en la base; opcional un almacenamiento gratis (Vercel Blob free / Supabase Storage / Cloudflare R2) leído de variable de entorno, con degradación elegante.
- **Nunca pongas contraseñas, llaves ni `DATABASE_URL` reales dentro del código.** Todo va en variables de entorno. El `.env` real va en `.gitignore`; **solo** se sube `.env.example` (sin valores reales).

### Datos de ejemplo y calidad de código
- **Datos de ejemplo (seed):** deja ya cargados **8–12 clientes de muestra** repartidos en las etapas, con citas, pagos, **objeciones, temperaturas, orígenes/canales variados, etiquetas y próximas acciones** (algunas vencidas). **Reparte cierres y pagos a lo largo de los últimos 6 meses** para que la gráfica de crecimiento se vea con tendencia. Incluye algún cliente Ganado y algún Perdido (con motivo) para que las secciones nuevas se vean vivas. Script de seed re-ejecutable con `npx prisma db seed`. **El seed SOLO corre en base vacía o cuando yo lo pida**: antes de sembrar, revisa si hay datos reales y, si los hay, NO siembres y avísame.
- Código **ordenado y comentado en español**, archivos pequeños (200–400 líneas) y bien nombrados.

---

## 4.bis — PROTECCIÓN DE DATOS Y ROBUSTEZ (obligatorio, no se negocia)

> **Tus datos de clientes son el activo más valioso. Nada de lo de abajo es opcional.** Implementa TODO y verifícalo en la Auditoría 1.

### A) Respaldos y exportar todo
- En el Panel de Administrador, botón **"Respaldar todo"** que descargue TODA mi base (clientes, citas, pagos, notas, historial, usuarios **sin contraseñas**) en **.json completo** (para restaurar) y **.csv por cada lista principal** (clientes, pagos, citas) para Excel.
- Botón **"Restaurar desde respaldo"** que lea ese .json y recargue los datos, avisando claro antes ("Esto va a agregar/reemplazar datos, ¿seguro?").
- La exportación corre 100% en el servidor, valida que yo sea admin, y **nunca incluye contraseñas ni llaves**.
- Botón **"Exportar"** en Clientes y Pagos que descarga CSV respetando los filtros activos (lo que se ve, se exporta; nunca contraseñas). En la ficha, **"Imprimir / Guardar PDF"** con datos, historial, pagos y archivos (impresión del navegador, sin librería de paga).
- Documenta en `NOTAS-DEL-PROYECTO.md` cómo hacer un respaldo manual de la Postgres gratis (`pg_dump` o el export del panel de Neon).

### B) Contraseñas hasheadas de verdad
- Las contraseñas **NUNCA** se guardan en texto plano ni "encriptadas reversibles": se guardan **HASHEADAS con bcrypt (o argon2) con salt**, costo mínimo 12. Usa **`bcryptjs`** (no compila nativo, ok en Vercel).
- Al crear/cambiar: hashea antes de guardar. Al iniciar sesión: `bcrypt.compare`. Jamás devuelvas el hash al navegador, logs ni exportaciones. Exige mínimo 8 caracteres y muestra la fuerza de la contraseña.

### C) Control de acceso real en el servidor
- La autorización se valida **SIEMPRE en el servidor** (cada ruta de API / server action), nunca confiando en que el navegador "ocultó" un botón. Si un vendedor pide datos ajenos por URL directa, el servidor responde "no autorizado".
- Roles: **ADMIN** (todo, gestiona usuarios, ve actividad del equipo, exporta/respalda, vacía papelera) y **VENDEDOR** (solo sus clientes/pagos/citas y su meta; no ve otros, no entra al panel admin, no exporta toda la base). Opcional **solo lectura**.
- Crea una función central **`puede(usuario, acción, recurso)`** y úsala en TODAS las rutas. No repartas la lógica de permisos por todos lados.
- Sesiones seguras (cookie httpOnly, sameSite, secure en producción). Secreto en `AUTH_SECRET`.

### D) Registro de auditoría (bitácora)
- Tabla **`RegistroAuditoria`** que guarde automáticamente cada acción importante: **quién, qué (creó/editó/borró/archivó/restauró/exportó/inició sesión/cambió rol/reasignó), sobre qué (tipo e id), cuándo, y desde dónde (ip si está)**.
- En el Panel de Administrador, pestaña **"Actividad del equipo"** que liste la bitácora, filtrable por usuario y fecha, en lenguaje sencillo ("María editó al cliente Juan Pérez el 14 jun 3:20 pm"). La bitácora es **solo de lectura**; nadie la borra desde la interfaz.

### E) Papelera y restaurar (soft delete)
- Borrar **NUNCA** elimina de inmediato. Toda tabla principal (clientes, pagos, citas, notas) lleva campo **`eliminadoEn`** (fecha). "Borrar" solo pone esa fecha: desaparece de las listas pero queda recuperable.
- Sección **"Papelera"** con lo borrado de los últimos 30 días, botón **"Restaurar"** por elemento y **"Vaciar papelera"** (solo admin, doble confirmación).
- El embudo, las búsquedas y el dashboard **SIEMPRE excluyen** lo que está en la Papelera.
- **Papelera ≠ Archivados:** Papelera es para lo borrado/recuperable; Archivados/Completados/Perdidos es organización viva de la cartera (función 13).

### F) Estados del cliente y secciones (coordinado con función 13)
- Cada cliente tiene estado de cartera **ACTIVO / GANADO / PERDIDO / ARCHIVADO**. El **embudo muestra solo ACTIVOS**. Ganado → celebración + "Completados"; Perdido → "Perdidos"; Archivar/Restaurar disponible para cualquier cliente. Cada movimiento queda en la bitácora (D) y en la línea de tiempo con su fecha.

### G) Subir archivos que NO se pierden al publicar
- En la ficha puedo subir archivos (comprobantes, contratos, identificaciones, cotizaciones); cada uno guarda nombre/etiqueta, tipo, tamaño, **fecha de subida** y quién lo subió.
- **El disco de Vercel es de SOLO LECTURA y efímero:** guardar el archivo "en una carpeta del proyecto" se PIERDE al publicar. Por eso:
  - **Recomendación por defecto (funciona desde el minuto cero, sin que yo configure nada):** guardar archivos pequeños **dentro de la base** como dato binario/base64 ligado al cliente, con un **límite de tamaño sensato** (p. ej. 2–10 MB). Nunca guardes archivos grandes en la base.
  - **Opcional para archivos grandes:** un almacenamiento de objetos gratis (Vercel Blob free / Supabase Storage / Cloudflare R2) leído de variable de entorno, guardando en la base solo la **referencia/URL**. Si no está configurado, **degrada con elegancia** (banner suave "Activa el guardado de archivos") sin romper el resto del CRM.
- **Valida tipo y tamaño ANTES de aceptar** (solo pdf, jpg, png…), rechaza ejecutables. Los archivos son privados: solo el admin o el vendedor dueño los ve (no públicos por URL adivinable). Documenta en `.env.example` cómo activar el almacenamiento gratis, en español y por pasos.

### H) Nunca perder datos al publicar ni al actualizar (CRÍTICO)
- Producción en Postgres en la nube vía `DATABASE_URL`. Confirma en la Auditoría 1 que **NO quedó ningún SQLite-archivo** en producción.
- Migraciones de producción con **`prisma migrate deploy`** (no borra datos). **PROHIBIDO** `reset` o `db push --force`.
- El seed solo corre en base vacía o a propósito; **nunca pisa ni duplica datos reales**.
- Toda operación que toca varias tablas (crear cliente con su primera nota, registrar pago y actualizar etapa, restaurar respaldo) va dentro de una **TRANSACCIÓN**: o se guarda todo, o nada.
- Antes de un cambio de esquema riesgoso en producción, recuérdame respaldar (A) primero.

### I) Manejo de errores y validación robustos
- Valida TODA entrada en el servidor (Zod): teléfono, correo, montos (no negativos), fechas, longitudes. **Validación de teléfono y correo** con formato y lada (menú de país con banderas; muestra el número bonito `+52 33 1234 5678` y guárdalo también en formato internacional sin signos para WhatsApp). Si está mal, campo en rojo con mensaje claro.
- Ninguna falla tira la app a pantalla en blanco: usa **error boundaries** y páginas de error amables en español.
- Toda ruta de API responde con formato consistente (éxito + datos, o error + mensaje claro); registra el error detallado en el servidor pero **nunca** muestra detalles técnicos crudos al usuario.
- Si dos personas editan al mismo cliente, no se pisan en silencio (guarda fecha de última modificación y avisa si cambió).

### J) Secretos, cifrado y protección del login
- Todos los secretos (`DATABASE_URL`, `AUTH_SECRET`, `ANTHROPIC_API_KEY`, llaves de almacenamiento) **solo** en variables de entorno; `.env` real en `.gitignore`. Confirma en Auditoría 1 que ningún secreto quedó en el código ni en GitHub.
- Producción solo sobre HTTPS (Vercel lo da); cookies `secure`.
- Protege el login contra fuerza bruta: límite de intentos por usuario/ip (rate limit simple) y bloqueo temporal con mensaje amable. No reveles si un correo existe o no al iniciar sesión.
- Cabeceras de seguridad básicas (CSP razonable, X-Content-Type-Options). Opcional **bloqueo de sesión por inactividad** (pide contraseña de nuevo tras X minutos). Datos muy sensibles (identificaciones): mínimo acceso por rol + bitácora; idealmente cifrados en reposo con una llave de entorno.

### K) Panel de administrador robusto
- Gestión de usuarios: alta, desactivar (no borrar de golpe), editar, asignar rol, resetear contraseña (temporal hasheada, obliga a cambiarla).
- Configuración del negocio en un solo lugar (ver 3.15).
- "Actividad del equipo": bitácora (D) + resumen de avance por vendedor + ranking.
- Accesos rápidos a Respaldar/Restaurar (A), Papelera (E), Archivados (F). Todo el panel valida rol admin en el servidor.

**Paquetes sugeridos (todos gratis, sin tarjeta):** `bcryptjs` (hasheo), `next-auth` / Auth.js (sesiones), `zod` (validación), Postgres gratis (Neon / Vercel Postgres), archivos (en la base, o Vercel Blob / Supabase Storage), `pg_dump` / export de Neon (respaldo externo, solo documentar).

---

## 5. DATOS DE EJEMPLO PARA ARRANCAR (créalos tú)

Genera datos de muestra **coherentes con mi industria (Seguros y asesoría financiera) y lo que vendo (Seguros Vida, planes de retiro y educacionales,  Seguro de Gastos Medicos y Auto)**, que **demuestren el valor comercial desde que abro**:
- 8–12 clientes ficticios con nombres realistas de **Villahermosa, Tabasco**, repartidos entre las etapas **Nuevo → Contactado → Cita agendada → Propuesta enviada → Cliente ganado → Perdido**, con **estados variados** (la mayoría activos, al menos 1 Ganado, 1 Perdido con motivo, 1 Archivado).
- Para cada uno: teléfono y correo de ejemplo (claramente ficticios), **origen/canal variado** (Instagram, Facebook, recomendado, Landing, Agenda de un vendedor), datos de **empresa** en algunos, una nota, **una temperatura (🔥/🟡/🔵)**, alguna **etiqueta libre**, **una objeción típica de mi giro** (de Está caro · Lo voy a pensar · Tengo que consultarlo con mi pareja/socio · No es buen momento) y **una próxima acción con fecha** (deja 2–3 vencidas para que "Hoy te toca" y las alertas se vean en acción).
- 3–4 citas futuras y pasadas, y 4–6 pagos con distintos estatus, **fechas y métodos** de **Transferencia, Tarjeta, Liga de pago (Stripe/Mercado Pago), Meses sin intereses** (incluye al menos un **pago vencido** y un cliente con **parcialidades**). Al menos un cliente con sus archivos de ejemplo (un comprobante simulado).
- **Historial de los últimos 6 meses:** reparte clientes ganados e ingresos cobrados mes con mes (con variación, idealmente tendencia creciente) para que la gráfica de crecimiento se vea llena.
- Una **meta del mes de ejemplo** (500 mil con 10 clientes nuevos) con avance parcial cargado.
- 1 cuenta admin (yo) con contraseña hasheada y, si mi equipo es más de una persona, 1–2 vendedores de muestra con clientes a su nombre y su **meta individual**, para probar el aislamiento por rol y el ranking.

---

## 6. PUBLICAR EN INTERNET CON VERCEL (te lo explico como si nunca lo hubieras hecho)

Cuando el CRM ya funcione en mi compu, guíame para publicarlo. **Explícame qué es cada cosa antes de pedirme un clic, y dame los comandos EXACTOS para copiar y pegar. No asumas que sé nada de esto.**

**Qué es qué (explícamelo así de simple):**
- **GitHub** = una "caja fuerte" en internet donde se guarda el código de mi CRM.
- **Vercel** = el servicio gratis que toma ese código y lo convierte en una página de internet con su propia liga (ej. `mi-crm.vercel.app`).
- **Variable de entorno** = un dato secreto (como una contraseña) que se guarda aparte del código para que nadie lo vea.

**Paso 1 — Que compile.** Corre `npm run build`. Si hay errores, arréglalos tú y vuelve a correrlo hasta que pase limpio. No seguimos hasta que esté verde.

**Paso 2 — Crear mi cuenta de GitHub (si no tengo).** Abre **https://github.com/signup**, pon mi correo, contraseña y usuario. Confirma mi correo. Avísame cuando esté lista.

**Paso 3 — Subir mi CRM a GitHub.** Dame estos comandos exactos uno por uno y dime qué hace cada uno en una línea:
```
git init
git add .
git commit -m "Mi CRM"
```
Luego crea el repositorio en **https://github.com/new** (ponle nombre "mi-crm", déjalo Público o Privado, NO marques nada más, dale "Create repository"). Después:
```
git remote add origin <la liga que me dé GitHub>
git branch -M main
git push -u origin main
```
**CONFÍRMAME que el archivo `.env` NO se subió** (solo se debe ver `.env.example`). Si `.env` aparece en GitHub, deténte y arréglalo (agrégalo a `.gitignore`).

**Paso 4 — Crear mi cuenta de Vercel.** Abre **https://vercel.com/signup** y dale "Continue with GitHub". Acepta los permisos.

**Paso 5 — Importar mi proyecto.** En **https://vercel.com/new**, busca mi repositorio "mi-crm" y dale "Import". Si no aparece, dale "Adjust GitHub App Permissions" y dale acceso.

**Paso 6 — Crear la base de datos GRATIS (sin tarjeta).** En el panel de Vercel, pestaña **"Storage" → "Create Database"** → elige **Postgres (plan Free, sin tarjeta)** → "Create". Copia el valor de `DATABASE_URL` que te dé. (Alternativa: Neon o Turso, plan free.)

**Paso 7 — Pegar los datos secretos (variables de entorno).** En Vercel, antes de Deploy, busca **"Environment Variables"**. Pega una por una (nombre a la izquierda, valor a la derecha, "Add"):
- `DATABASE_URL` → (obligatoria) la liga del paso 6.
- `AUTH_SECRET` → (obligatoria) un texto secreto largo y aleatorio para las sesiones (genéramelo tú).
- `ANTHROPIC_API_KEY` → (opcional) si quiero el asistente con IA real.
- Las de **Google** y las de **almacenamiento de archivos** → (opcionales).
Dime EXACTAMENTE en qué pantalla está cada cosa y cómo se ve el botón. Recuérdame que sin las opcionales el CRM igual funciona.

**Paso 8 — Que las tablas se creen solas al publicar.** Configura el comando de build para que ejecute `prisma generate` y **`prisma migrate deploy`** automáticamente en el deploy, y para que **siembre los datos de ejemplo solo la primera vez** (en base vacía, sin pisar datos reales). Así, cuando abra mi liga, ya hay tablas y datos, no una pantalla de error. Si no se puede automático, dame el paso manual con el comando exacto.

**Paso 9 — Publicar.** Dale el botón azul **"Deploy"**. Espera 1–2 minutos. Cuando termine, Vercel me da mi liga pública (ej. `mi-crm.vercel.app`). Ábrela y verifica que entra.

**Paso 10 — Probar que de verdad sirve publicado.** Abre mi landing pública, llena el formulario y agenda una cita de prueba. Confirma que ese lead cae al embudo como "Nuevo" con su origen y su próxima acción. Prueba también una **página de agenda de un vendedor**. Luego enséñame cómo copiar mi liga desde el panel **"Comparte y crece"** para empezar a difundirla hoy.

**Paso 11 — Volver a publicar cuando cambie algo.** Cada vez que yo (o tú) cambie algo, basta con:
```
git add . && git commit -m "cambios" && git push
```
y Vercel republica solo en 1–2 minutos.

**Paso 12 (opcional) — Mi propio dominio.** Cómo conectar mi dominio (ej. `micrm.com`) después, en la pestaña **"Domains"** de Vercel.

---

## 7. SI ALGO FALLA (salvavidas para que yo nunca me atore)

Como no sé programar, cuando algo truene **arréglalo tú** y solo después dime en una línea qué pasó. Remedios a aplicar sin preguntarme:

- **No arranca con `npm run dev`** → corre `npm install`, luego `npx prisma generate`, luego `npx prisma migrate dev`, y reintenta.
- **`npm run build` da errores** → léelos, arréglalos uno por uno hasta que pase limpio.
- **"tabla no existe" o error de base** → `npx prisma migrate dev` (local) o `npx prisma migrate deploy` (producción); resiembra con `npx prisma db seed` si hace falta (solo en base vacía).
- **La IA no responde** → verifica que cae solo a las plantillas locales (función 12) y no rompe la pantalla.
- **Google Calendar marca error** → confirma que la cita se guarda igual y solo se muestra el aviso de "conecta Google".
- **Al publicar en Vercel se pierden los datos** → quedó SQLite con archivo; migra a la base en la nube (sección 4) y vuelve a desplegar.
- **No suben archivos en producción** → estás guardándolos en disco del proyecto; pásalos a la base o al almacenamiento de objetos (4.bis-G).
- **Login falla / sesión no persiste** → revisa `AUTH_SECRET` y cookies seguras.
- **Si te falta una versión, comando o nombre de API**, revisa la documentación oficial (Next.js en `node_modules/next/dist/docs/`, Prisma y Anthropic en sus docs) **antes** de inventar nada.

Cada vez que arregles algo, deja una nota corta en `NOTAS-DEL-PROYECTO.md` en español.

---

## 8. CÓMO QUIERO QUE TRABAJES (y la revisión final OBLIGATORIA)

1. **Primero un plan corto** y enséñamelo (qué vas a construir y en qué orden). No empieces a programar hasta tenerlo.
2. **Constrúyelo por partes** y ve avisándome qué terminas. Después de cada parte grande, **corre `npm run build`**.
3. **NO ME ENTREGUES NADA HASTA HABER CORRIDO LAS 5 AUDITORÍAS INTERNAS.** Antes del resultado final es **obligatorio** revisar tu propio trabajo con estas **5 auditorías**, **en este orden, una por una**. Para cada una: dime **qué encontraste**, **aplica las mejoras tú mismo**, y vuelve a verificar. **No declares el trabajo terminado si alguna auditoría dejó algo sin arreglar.** No la saltes ni la resumas.

   - 🛠️ **Auditoría 1 — Ingeniero senior + protección de datos:** que compile (`npm run build` limpio) y no truene. Verifica y arregla cada uno: (1) **contraseñas hasheadas** con bcrypt/argon2 + salt (nunca texto plano ni reversible; el hash nunca sale al navegador, logs ni exportaciones); (2) **autorización validada en el SERVIDOR** en cada ruta (un vendedor no ve datos de otro ni entra al panel admin, ni por URL directa); (3) existe **Respaldar todo / Restaurar** y exportación CSV/JSON sin contraseñas; (4) **bitácora de auditoría** (quién, qué, cuándo) visible para admin y no borrable; (5) borrar es a **Papelera** (soft delete) con Restaurar; existen **Archivados/Completados/Perdidos** y el embudo muestra solo activos; (6) producción en **Postgres en la nube**, ningún SQLite-archivo, migraciones con `migrate deploy` (sin reset/force), el seed no pisa datos reales, operaciones multi-tabla en **transacción**; (7) **subida de archivos** a almacenamiento que sobrevive a Vercel (no carpeta del proyecto), con validación de tipo/tamaño y acceso por rol; (8) **buscador global indexado**, listas **paginadas**, sin consultas que carguen todo en memoria; (9) validación de entrada en servidor (**Zod**), errores amables sin detalles técnicos, sin pantallas en blanco; ningún secreto en el código ni en GitHub; cookies seguras, `AUTH_SECRET` configurado y **login con límite de intentos**.

   - 🤖 **Auditoría 2 — Experto en IA:** que las 5 funciones del asistente (redacta mensaje, clasifica temperatura, sugiere próxima acción, resume expediente, maneja objeción) sirvan de verdad y **degraden con elegancia a plantillas locales** si no hay llave o la API falla. Que el nombre del modelo y la llave estén bien configurados y **nunca expuestos**.

   - 🎨 **Auditoría 3 — Experto en UX/UI (revisa contra TODA la sección 3):** (1) se ve y se siente 2026 (liquid glass sobrio, espaciado generoso, bento grid); (2) cada sección tiene **identidad propia** sin perder consistencia; (3) **iconografía limpia tipo Claude**, solo Lucide, mismo trazo, **ícono + texto**, sin emojis en la navegación; (4) **todos los estados de interacción** existen (reposo, hover, activo, foco visible, cargando con skeletons, deshabilitado, vacío cálido, éxito con toast, error humano); (5) **intuitivo sin manual** para alguien de 35–60; (6) **accesible** (AA, ≥16px, toque ≥44px, teclado, reduce-motion); (7) **responsivo perfecto**; (8) un solo **sistema de diseño** con tokens; **además**: (9) el **selector de tema tiene los TRES modos** (claro/oscuro/automático) y **recuerda la preferencia por usuario** sin parpadeo; (10) el **tour de onboarding se lanza por cada usuario nuevo**, es por rol, se puede saltar y se marca completado, y el **botón "Ayuda" siempre visible lo relanza**; (11) hay **íconos "i" con tooltip y consejo** en campos y secciones clave; (12) el **buscador global** encuentra clientes/teléfonos/correos/notas/citas/pagos/etiquetas y **lleva directo al resultado**; (13) el **nombre del cliente abre su expediente desde TODA vista** (no hay nombres muertos); (14) al **marcar Ganado** hay **animación de celebración** y el cliente se va a **"Completados"**; existen **"Perdidos"** y **"Archivados"** con **archivar/restaurar**, y el embudo **solo muestra activos**; (15) **todas las listas** tienen **filtros, orden y paginación**; (16) existen **Perfil** y **Configuración** (tres modos de tema + datos del negocio + moneda + huso horario); (17) **atajos de teclado** y navegación completa por teclado; (18) **micro-UX** (título de pestaña + favicon, transiciones, "Deshacer", confirmación de borrado, 404/500 amables, responsivo real, PWA). Para cada punto, di qué encontraste y **arréglalo**.

   - 💼 **Auditoría 4 — Experto comercial (el que cierra ventas):** *¿este sistema me hace vender más, cobrar más rápido y no dejar caer a nadie?* Verifica: (1) **ningún cliente activo queda sin próxima acción**; (2) **"Hoy te toca"** y **alertas de seguimiento vencido** funcionan; (3) cada cliente tiene **temperatura y objeción** visibles y editables; (4) los botones de WhatsApp/correo abren el mensaje **ya armado y orientado a cerrar**, y existe la **biblioteca de plantillas** (incluidas las de cierre) + **"Mis plantillas"** editables; (5) el **embudo suma dinero por etapa** y resalta lo vencido/estancado; (6) los **pagos vencidos** se ven; (7) el dashboard muestra **meta del mes vs. real, tasa de cierre, pronóstico de cierre y avance por vendedor**; **además**: (8) al marcar **Ganado** dispara **celebración** y sale del embudo a **"Completados"**; (9) **Perdido** pide **motivo** y va a su sección con opción de **reactivar**; (10) existe **"Archivados"** con archivar/restaurar y el embudo solo muestra activos; (11) **clic en el nombre abre el expediente** desde cualquier lista; (12) cada vendedor tiene **su liga de agendamiento** y su **meta individual**; (13) el **buscador global** encuentra y lleva al resultado; (14) los **datos de un vendedor están aislados** de los demás (probado en servidor); (15) existe **ranking del equipo**; (16) el **expediente** tiene **fechas en cada contacto**, bloque **"Empresa"**, **archivos con fecha** y **pagos con fecha y monto**. Para cada punto, di qué encontraste y **arréglalo**.

   - 📈 **Auditoría 5 — Experto en marketing:** la **landing CAPTURA** (propuesta de valor clara, una sola CTA, calendario visible, formulario corto, prueba de confianza, **anti-pérdida de leads**, confirmación cálida con botón de WhatsApp, buena previsualización Open Graph); **cada lead cae al embudo con su origen/canal marcado y su próxima acción**; el panel **"Comparte y crece"** entrega ligas copiables de un clic, **QR descargable (PNG)**, botones de compartir y **UTM por canal que viaja hasta el dashboard**; existen las **páginas de agenda por vendedor**; el **tablero muestra crecimiento mes a mes** (6 meses + comparación con flecha y %, gráficas que nunca se ven vacías) y el avance hacia la meta. Para cada punto, di qué encontraste y **arréglalo**.

   **Cierre de la revisión:** termina con un **checklist visible de las 5 auditorías** marcadas como ✅, y una línea por cada una diciendo qué corregiste. Solo entonces pasa a la entrega final.

4. **Al final entrégame:**
   - Cómo **correrlo en mi compu** (comandos exactos: `npm install`, `npx prisma migrate dev`, `npx prisma db seed`, `npm run dev`).
   - Mi **usuario y contraseña admin** para entrar.
   - Cómo **publicarlo en Vercel** (los pasos de la sección 6).
   - Un **resumen en lenguaje sencillo** de qué construiste y, sobre todo, **cómo lo uso cada mañana para vender más**: abro "Hoy te toca", contacto a los calientes con un clic, registro qué pasó y dejo la próxima acción. Ese es el ritual diario.

**Empecemos. Hazme primero el plan y luego manos a la obra. Recuerda: no me entregas nada sin haber pasado las 5 auditorías.**
