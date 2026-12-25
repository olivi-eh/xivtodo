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
    expect(response?.headers()["content-security-policy"]).toContain("https://v2.xivapi.com");
    expect(response?.headers()["cache-control"]).toBe("private, no-cache");

    await expect(page.getByRole("heading", { name: "XIV ToDo", exact: true })).toBeAttached();
    await expect(page.getByRole("heading", { name: "Features" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "About XIV ToDo" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Sign in with Discord" }).first()).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("renders real encounters, questlines, challenges, checklist, and profile pages with zero console errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        consoleErrors.push(msg.text());
      }
    });

    await page.goto("/encounters");
    await expect(page.locator("main h1")).toHaveText("Encounters");
    await expect(page.getByRole("heading", { name: "A Realm Reborn" })).toBeVisible();
    await expect(page.getByText("Sastasha", { exact: true })).toBeVisible();

    // Toggle Mounts filter to verify lazy per-locale collection chunk loads cleanly
    await page.getByRole("button", { name: "Mounts" }).click();
    await expect(page.getByRole("button", { name: "Mounts" })).toHaveAttribute("aria-pressed", "true");

    await page.goto("/questlines");
    await expect(page.locator("main h1")).toHaveText("Questlines");
    await expect(page.getByRole("heading", { name: "Main Scenario Quests" })).toBeVisible();

    await page.goto("/challenges");
    await expect(page.locator("main h1")).toHaveText("Challenges");
    await expect(page.getByRole("heading", { name: "Palace of the Dead", exact: true })).toBeVisible();

    await page.goto("/checklist");
    await expect(page.locator("main h1")).toHaveText("Checklist");
    await expect(page.getByRole("heading", { name: "Weeklies" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Dailies" })).toBeVisible();
    await expect(page.getByText("Duty roulettes")).toBeVisible();

    await page.goto("/profile");
    await expect(page.locator("main h1")).toHaveText("Profile");
    await expect(page.getByText("Sign in to view your profile")).toBeVisible();

    await page.goto("/help");
    await expect(page.locator("main h1")).toHaveText("Help");

    await page.goto("/pricing");
    await expect(page.locator("main h1")).toHaveText("Pricing");
    await expect(page.getByText("$30", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Monthly" }).click();
    await expect(page.getByText("$3", { exact: true })).toBeVisible();

    await page.goto("/mounts");
    await expect(page.locator("main h1")).toHaveText("Mounts");
    await expect(page.getByPlaceholder("Search mounts by name, source, or patch...")).toBeVisible();
    await expect(page.getByText("Company Chocobo", { exact: true })).toBeVisible();

    await page.goto("/minions");
    await expect(page.locator("main h1")).toHaveText("Minions");
    await expect(page.getByPlaceholder("Search minions by name, source, or patch...")).toBeVisible();

    await page.goto("/privacy");
    await expect(page.locator("main h1")).toHaveText("Privacy policy");

    await page.goto("/settings");
    await expect(page.getByText("Sign in to access settings")).toBeVisible();
    expect(consoleErrors).toEqual([]);
  });

  test("opens unified timers and updates popover and switches language on tracker pages", async ({ page }) => {
    await page.goto("/checklist");

    await page.getByRole("button", { name: "Timers & updates" }).click();
    const updatesDialog = page.getByRole("dialog", { name: "Timers & updates" });
    await expect(updatesDialog).toBeVisible();
    await expect(updatesDialog.getByText("Daily reset")).toBeVisible();
    await expect(updatesDialog.getByText("Weekly reset")).toBeVisible();

    await updatesDialog.getByRole("tab", { name: "News" }).click();
    await expect(updatesDialog.getByText("Latest")).toBeVisible();
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Language" }).click();
    await page.getByRole("menuitemcheckbox", { name: "Français" }).click();
    await expect(page.getByText("Missions aléatoires")).toBeVisible();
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

  test("sets private no-cache on SSR pages while keeping _nuxt assets immutable", async ({
    page,
    request,
  }) => {
    const encountersRes = await page.goto("/encounters");
    expect(encountersRes?.status()).toBe(200);
    expect(encountersRes?.headers()["cache-control"]).toBe("private, no-cache");

    const scriptSrc = await page.locator('script[type="module"][src^="/_nuxt/"]').first().getAttribute("src");
    expect(scriptSrc).toBeTruthy();

    const assetRes = await request.get(scriptSrc!);
    expect(assetRes.status()).toBe(200);
    expect(assetRes.headers()["cache-control"]).toBe("public, max-age=31536000, immutable");
  });
});
