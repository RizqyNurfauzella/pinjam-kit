import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const proxy = {
    "/api": {
      target: "http://127.0.0.1:" + (env.PORT || 3000),
      changeOrigin: false,
    },
  };
  return {
    root: "frontend",
    plugins: [react(), tailwind()],
    server: { proxy },
    preview: { proxy },
    build: {
      outDir: "../dist",
      emptyOutDir: true,
    },
  };
});
