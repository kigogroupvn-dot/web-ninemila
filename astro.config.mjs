import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://ninemila.vn",
  trailingSlash: "ignore",
  server: { port: 4330, host: true },
  build: { format: "directory" },
  devToolbar: { enabled: false },
});
