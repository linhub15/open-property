import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "open-property",
    compatibilityDate: "2026-10-12",
    workersDev: true,
    domains: ["openproperty.ca"],
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
});
