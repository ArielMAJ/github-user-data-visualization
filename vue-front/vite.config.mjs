import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import vuetify from "vite-plugin-vuetify";

export default defineConfig({
  plugins: [vue(), vuetify()],
  // Keeps the name of the variable that the deploy already uses
  envPrefix: ["VITE_", "VUE_APP_"],
  resolve: { alias: { "@": "/src" } },
  server: { port: 8080 },
});
