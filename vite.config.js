import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // absolute asset paths: required for clean URLs like /resources/...
  base: "/",
  server: {
    port: 3000,
    open: false,
  },
  build: {
    // keep the same output folder as Create React App used
    outDir: "build",
    emptyOutDir: true,
    chunkSizeWarningLimit: 1500,
  },
});
