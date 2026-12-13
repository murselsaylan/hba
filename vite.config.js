import { defineConfig } from "vite";
export default defineConfig({
  base: "./",
  build: { target: "es2020", outDir: "dist-pages", emptyOutDir: true },
  server: { port: 5173, strictPort: true },
});
