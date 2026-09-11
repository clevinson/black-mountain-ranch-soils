import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: { host: "127.0.0.1", port: 8765 },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          map: ["maplibre-gl", "polylabel"],
          ui: ["@radix-ui/react-checkbox", "@radix-ui/react-slider", "lucide-react"],
        },
      },
    },
  },
});
