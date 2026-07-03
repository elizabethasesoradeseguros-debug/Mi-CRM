import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // better-sqlite3 es un módulo nativo (solo se usa en desarrollo local);
  // no debe empaquetarse, debe cargarse tal cual desde node_modules.
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
