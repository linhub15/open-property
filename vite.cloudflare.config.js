import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite-plus";

export default defineConfig({
  publicDir: "dist",
  plugins: [cloudflare({ types: { generate: false } })],
});
