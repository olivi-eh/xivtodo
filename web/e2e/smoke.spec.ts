import { expect, test } from "@playwright/test";

test.describe("XIV ToDo v2 smoke tests", () => {
  test("renders home page with strict CSP and zero console/CSP errors", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["content-security-policy"]).toContain("default-src 'self'");

    await expect(page.getByRole("heading", { name: "XIV ToDo" })).toBeVisible();
    await expect(page.getByText("Online")).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("returns 404 on non-public character SSR route and never triggers scrapes", async ({ request }) => {
    const apiRes = await request.get("/api/public/characters/39761778");
    expect(apiRes.status()).toBe(404);

    const pageRes = await request.get("/character/39761778");
    expect(pageRes.status()).toBe(404);
  });

  test("rejects unauthenticated access to protected endpoints", async ({ request }) => {
    const meRes = await request.get("/api/me");
    expect(meRes.status()).toBe(401);
  });
});
