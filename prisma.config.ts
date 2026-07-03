import "dotenv/config";
import { defineConfig, env } from "prisma/config";

// Configuración de Prisma 7. El script de datos de ejemplo se explica en la
// sección 5 del PROMPT-ORIGINAL.md: crea clientes, citas y pagos ficticios
// para que el CRM se vea funcionando desde el primer minuto.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: env("DATABASE_URL"),
  },
});
