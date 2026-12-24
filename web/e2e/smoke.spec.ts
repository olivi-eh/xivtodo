import { expect, test } from "@playwright/test";

test.describe("XIV ToDo v2 frontend & security smoke tests", () => {
  test("renders landing home page with strict CSP and zero console errors", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    expect(response?.headers()["content-security-policy"]).toContain("default-src 'self'");

    await expect(page.getByRole("heading", { name: "XIV ToDo", exact: true })).toBeAttached();
    await expect(page.getByRole("heading", { name: "Features" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "About XIV ToDo" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in with Discord" }).first()).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("navigates across static and placeholder routes cleanly", async ({ page }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    for (const path of ["/help", "/privacy", "/encounters", "/questlines", "/challenges", "/checklist", "/profile"]) {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await expect(page.locator("main h1")).toBeVisible();
    }

    await page.goto("/settings");
    await expect(page.getByText("Sign in to access settings")).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("opens countdowns and news slideovers and switches language", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Countdowns" }).click();
    await expect(page.getByRole("dialog", { name: "Countdowns" })).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "News & updates" }).click();
    await expect(page.getByRole("dialog", { name: "News & updates" })).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Language" }).click();
    await page.getByRole("menuitem", { name: "Français" }).click();
    await expect(page.getByRole("heading", { name: "Fonctionnalités" })).toBeVisible();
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
