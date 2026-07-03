# Instrucciones para retomar este proyecto con Claude Code

Este proyecto ya tiene el arranque hecho (Next.js + TypeScript + Tailwind + las librerías
principales instaladas: Prisma, NextAuth, bcryptjs, Zod, Lucide, Framer Motion, dnd-kit,
Recharts, qrcode, papaparse). Falta construir TODO el CRM.

## Primer paso al abrir Claude Code en esta carpeta

Pega este mensaje completo a Claude Code como tu primer instrucción (o simplemente dile
"lee PROMPT-ORIGINAL.md y este archivo, y sigue el plan"):

> Lee el archivo PROMPT-ORIGINAL.md completo — es el brief completo de mi CRM a la medida,
> con TODAS las funciones obligatorias, reglas de diseño, seguridad y las 5 auditorías
> finales. Tienes internet completo aquí, así que:
> 1. Corre `npm install` para completar node_modules.
> 2. Corre `npx prisma init --datasource-provider postgresql` (para producción real en
>    Postgres/Neon; usa SQLite solo si prefiero probar 100% local primero).
> 3. Construye el esquema completo de Prisma con TODOS los modelos que pide el brief.
> 4. Sigue el plan de fases y NO te saltes ninguna de las 5 auditorías finales.
> 5. Corre `npm run build` después de cada parte grande y arregla cualquier error antes
>    de seguir — no me entregues nada que no compile.

## Notas importantes
- El archivo `PROMPT-ORIGINAL.md` es el pedido completo del dueño del negocio, tal cual
  me lo dio. Contiene los datos reales del negocio (Elizabeth Lopez Leon, seguros y
  asesoría financiera, Villahermosa Tabasco) — úsalos para el seed de datos de ejemplo.
- No subas `.env` a GitHub — solo `.env.example`.
- Sigue las "Reglas de oro" del inicio del prompt en todo momento.
