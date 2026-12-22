import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import langEn from "@/i18n/lang-en.json";
import langFr from "@/i18n/lang-fr.json";
import langDe from "@/i18n/lang-de.json";
import langJa from "@/i18n/lang-ja.json";

const flattenKeys = (obj, prefix = "") => {
  const entries = {};
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(entries, flattenKeys(value, fullKey));
    } else {
      entries[fullKey] = value;
    }
  }
  return entries;
};

const placeholders = (str) => {
  if (typeof str !== "string") return [];
  return [...str.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
};

describe("i18n parity", () => {
  const base = flattenKeys(langEn);
  const locales = [
    ["fr", langFr],
    ["de", langDe],
    ["ja", langJa],
  ];

  for (const [locale, messages] of locales) {
    it(`lang-${locale}.json has the same keys and placeholders as lang-en.json`, () => {
      const current = flattenKeys(messages);
      expect(Object.keys(current).sort()).toEqual(Object.keys(base).sort());

      for (const [key, enValue] of Object.entries(base)) {
        expect(placeholders(current[key]), `placeholder mismatch for ${locale}:${key}`).toEqual(placeholders(enValue));
      }
    });
  }
});

describe("staticRoutes parity", () => {
  it("lists every non-dynamic router path in vite.config.js staticRoutes", () => {
    const root = resolve(import.meta.dirname, "../..");
    const routerSrc = readFileSync(resolve(root, "src/router/index.js"), "utf-8");
    const viteSrc = readFileSync(resolve(root, "vite.config.js"), "utf-8");

    // Extract uncommented static route paths from router/index.js (excluding "/" and dynamic "/:..." routes)
    const activeRouterSrc = routerSrc
      .split("\n")
      .filter((line) => !line.trim().startsWith("//"))
      .join("\n");
    const routerPaths = [...activeRouterSrc.matchAll(/path:\s*"(\/[^":]*)"/g)]
      .map((m) => m[1])
      .filter((p) => p !== "/")
      .sort();

    const staticPaths = [...viteSrc.matchAll(/\{\s*path:\s*"(\/[^"]+)"/g)].map((m) => m[1]).sort();

    expect(staticPaths).toEqual(routerPaths);
  });
});
