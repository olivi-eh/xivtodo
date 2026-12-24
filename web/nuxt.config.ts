import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

export default defineNuxtConfig({
  compatibilityDate: "2026-12-24",
  telemetry: false,
  devtools: { enabled: true },

  modules: ["@nuxt/ui", "@nuxtjs/i18n", "@nuxt/eslint", "nuxt-security", "nuxt-auth-utils"],

  css: ["~/assets/css/main.css"],

  app: {
    head: {
      meta: [
        { name: "color-scheme", content: "dark light" },
        { property: "og:site_name", content: "XIV ToDo" },
        { property: "og:image", content: "/og-cover.png" },
      ],
      link: [
        { rel: "icon", type: "image/x-icon", href: "/favicon.ico" },
        { rel: "apple-touch-icon", href: "/icons/logo-512x512.png" },
      ],
    },
  },

  colorMode: {
    preference: "dark",
    fallback: "dark",
  },

  typescript: {
    strict: true,
  },

  experimental: {
    // Automatically reload cleanly if an open tab hits a chunk removed by a newer deploy
    emitRouteChunkError: "automatic-immediate",
  },

  i18n: {
    strategy: "no_prefix",
    defaultLocale: "en",
    langDir: "locales",
    locales: [
      { code: "en", language: "en-US", name: "English", file: "en.json" },
      { code: "fr", language: "fr-FR", name: "Français", file: "fr.json" },
      { code: "de", language: "de-DE", name: "Deutsch", file: "de.json" },
      { code: "ja", language: "ja-JP", name: "日本語", file: "ja.json" },
    ],
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: "xivtodo_locale",
      fallbackLocale: "en",
    },
  },

  runtimeConfig: {
    public: {
      appVersion: "v2",
      buildDate: "",
    },
    session: {
      password: "",
      maxAge: 60 * 60 * 24 * 90, // 90-day rolling session window
      cookie: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
      },
    },
    oauth: {
      discord: {
        clientId: "",
        clientSecret: "",
      },
    },
  },

  routeRules: {
    "/api/**": { headers: { "Cache-Control": "no-store" } },
    "/auth/**": { headers: { "Cache-Control": "no-store" } },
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
    // Same-origin full-stack app: disable default wildcard Access-Control-Allow-Origin header
    corsHandler: false,
    // Rate limiting is enforced via Cloudflare Workers Rate Limiting bindings, not per-isolate LRU
    rateLimiter: false,
    // Keep structured JSON server logs intact for Cloudflare Workers Logs
    removeLoggers: false,
    // Input validation is handled via strict Zod schemas and Vue escaping (avoids false positives on FFXIV text)
    xssValidator: false,
    requestSizeLimiter: {
      maxRequestSizeInBytes: 262144, // 256 KiB
      maxUploadFileRequestInBytes: 262144,
      throwError: true,
    },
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
        "img-src": ["'self'", "data:", "https://img2.finalfantasyxiv.com", "https://v2.xivapi.com"],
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
