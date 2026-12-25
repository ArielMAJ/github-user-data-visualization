import tailwindcss from "@tailwindcss/vite";
import vue from "@vitejs/plugin-vue";
import { defineConfig, loadEnv } from "vite";

const envPrefix = ["VITE_", "VUE_APP_"];

/**
 * GitHub Pages has no headers of its own, so the page says what it can load: its own files, the API and the avatars.
 * Vite needs more than that while developing, so it is only in the build.
 */
const contentSecurityPolicy = (apiUrl) => ({
  name: "content-security-policy",
  apply: "build",
  transformIndexHtml: () => [
    {
      tag: "meta",
      injectTo: "head-prepend",
      attrs: {
        "http-equiv": "Content-Security-Policy",
        content: [
          "default-src 'none'",
          "script-src 'self'",
          "style-src 'self'",
          "font-src 'self'",
          "img-src 'self' https://avatars.githubusercontent.com",
          `connect-src ${new URL(apiUrl).origin}`,
          "base-uri 'none'",
          "form-action 'self'",
        ].join("; "),
      },
    },
  ],
});

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), envPrefix);
  return {
    plugins: [
      vue(),
      tailwindcss(),
      contentSecurityPolicy(env.VUE_APP_BACKEND_ROOT_ENDPOINT),
    ],
    // Keeps the name of the variable that the deploy already uses
    envPrefix,
    resolve: { alias: { "@": "/src" } },
    server: { port: 8080 },
    test: {
      environment: "jsdom",
      coverage: {
        include: ["src/**/*.{ts,vue}"],
        reporter: ["text", "json-summary"],
      },
    },
  };
});
