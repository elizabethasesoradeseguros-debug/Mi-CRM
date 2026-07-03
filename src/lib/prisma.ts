import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

// Cliente único de Prisma para toda la app (patrón recomendado en Next.js
// para no abrir una conexión nueva en cada recarga durante el desarrollo).
//
// El adaptador se elige solo según el DATABASE_URL: si empieza con "file:"
// usamos SQLite (desarrollo local); si es "postgres://" o "postgresql://"
// usamos Postgres (producción, ver sección 6 del PROMPT-ORIGINAL.md). Así no
// hay que tocar código al publicar, solo la variable de entorno y la línea
// "provider" de prisma/schema.prisma.
function crearAdaptador(databaseUrl: string) {
  if (databaseUrl.startsWith("file:")) {
    return new PrismaBetterSqlite3({ url: databaseUrl });
  }
  return new PrismaPg({ connectionString: databaseUrl });
}

declare global {
  // eslint-disable-next-line no-var
  var prismaGlobal: PrismaClient | undefined;
}

function crearCliente(): PrismaClient {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error(
      "Falta la variable de entorno DATABASE_URL. Revisa tu archivo .env (ver .env.example)."
    );
  }

  return new PrismaClient({ adapter: crearAdaptador(databaseUrl) });
}

export const prisma: PrismaClient = globalThis.prismaGlobal ?? crearCliente();

if (process.env.NODE_ENV !== "production") {
  globalThis.prismaGlobal = prisma;
}
