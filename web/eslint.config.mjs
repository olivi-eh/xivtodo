import withNuxt from "./.nuxt/eslint.config.mjs";

export default withNuxt({
  ignores: [
    ".nuxt/**",
    ".output/**",
    ".wrangler/**",
    "worker-configuration.d.ts",
    "playwright-report/**",
    "test-results/**",
  ],
});
