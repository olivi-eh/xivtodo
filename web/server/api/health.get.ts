export default defineEventHandler((event) => {
  const cfEnv = event.context.cloudflare?.env;
  const environment: string = cfEnv?.APP_ENV ?? "local";
  return {
    ok: true,
    service: "xivtodo-web",
    environment,
    timestamp: new Date().toISOString(),
  };
});
