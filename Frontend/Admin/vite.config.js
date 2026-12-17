import { cwd } from "node:process";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, cwd(), "");
  const target = env.CAFENA_BACKEND_URL || "http://localhost:4000";
  const proxy = { "/api": { target, changeOrigin: true }, "/uploads": { target, changeOrigin: true } };
  return { plugins: [react()], server: { port: 5174, proxy }, preview: { proxy } };
});
