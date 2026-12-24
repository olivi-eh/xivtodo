import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import type { Nitro, NitroConfig } from "nitropack/types";

// Nuxt 4.4.5's @nuxt/schema resolves nitro config/instance via NitroTypes,
// while @nuxt/nitro-server@4.4.5 still augments ConfigSchema directly.
declare module "@nuxt/schema" {
  interface NitroTypes {
    config: NitroConfig;
    instance: Nitro;
  }
}

export default defineNuxtConfig({
  compatibilityDate: "2026-12-24",
  telemetry: false,
  devtools: { enabled: true },

  modules: ["@nuxt/ui", "nuxt-security"],

  css: ["~/assets/css/main.css"],

  typescript: {
    strict: true,
  },

  icon: {
    // Bundle icons locally so strict CSP never needs external Iconify API calls
    provider: "none",
    serverBundle: "local",
    clientBundle: {
      scan: true,
    },
  },

  nitro: {
    preset: "cloudflare_module",
    cloudflare: {
      deployConfig: false,
      nodeCompat: true,
    },
  },

  security: {
    nonce: true,
    ssg: {
      meta: true,
      hashScripts: true,
      hashStyles: false,
    },
    headers: {
      contentSecurityPolicy: {
        "default-src": ["'self'"],
        "base-uri": ["'none'"],
        "font-src": ["'self'", "data:"],
        "form-action": ["'self'"],
        "frame-ancestors": ["'none'"],
        "img-src": ["'self'", "data:"],
        "object-src": ["'none'"],
        "connect-src": ["'self'"],
        "style-src": ["'self'", "'unsafe-inline'"],
        "script-src": [
          "'self'",
          "https:",
          "'unsafe-inline'",
          "'strict-dynamic'",
          "'nonce-{{nonce}}'",
        ],
      },
    },
  },

  hooks: {
    // Cloudflare applies every matching _headers rule, stacking Nitro's overlapping
    // /_nuxt/ Cache-Control headers. Rewrite generated _headers so most specific wins.
    "nitro:init"(nitro) {
      nitro.hooks.hook("compiled", async () => {
        const base = nitro.options.baseURL.replace(/\/$/, "");
        const rules = Object.entries(nitro.options.routeRules)
          .filter(([, rule]) => rule.headers)
          .sort(([a], [b]) => a.split("/").length - b.split("/").length)
          .map(([path, rule]) =>
            [
              base + path.replace("/**", "/*"),
              ...Object.entries(rule.headers!).flatMap(([name, value]) => [
                `  ! ${name}`,
                `  ${name}: ${value}`,
              ]),
            ].join("\n"),
          );

        let customHeaders = "";
        try {
          customHeaders = (
            await readFile(join(nitro.options.srcDir, "public/_headers"), "utf8")
          ).trim();
        } catch {
          // No custom public/_headers file
        }

        const output = [customHeaders, ...rules].filter(Boolean).join("\n\n") + "\n";
        await writeFile(join(nitro.options.output.publicDir, "_headers"), output);
      });
    },
  },
});
