import { LitestoneScraper, scraperOptionsFromEnv } from "../core/scraper.js";
import { LitestoneError, type ScrapeMetrics } from "../core/types.js";

export interface CanaryReport {
  ok: boolean;
  characterId: number;
  cron?: string;
  warnings: string[];
  error?: { code: string; message: string };
  summary?: {
    name: string;
    jobs: number;
    exploratoryLevels: {
      eureka?: number;
      bozja?: number;
      occultCrescent?: number;
    };
    achievements: number;
    totalAchievements: number;
    mounts: number;
    minions: number;
    unmappedMounts: string[];
    unmappedMinions: string[];
  };
  metrics?: ScrapeMetrics;
}

async function sendCanaryAlert(webhookUrl: string, report: CanaryReport): Promise<void> {
  const isFailure = !report.ok;
  const title = isFailure
    ? `🚨 Litestone Canary FAILED (character ${report.characterId})`
    : `⚠️ Litestone Canary Warning: unmapped patch entities (character ${report.characterId})`;

  const lines: string[] = [];
  if (report.error) {
    lines.push(`**Error:** \`${report.error.code}\` — ${report.error.message}`);
  }
  if (report.warnings.length > 0) {
    lines.push(`**Warnings:**\n${report.warnings.map((w) => `• ${w}`).join("\n")}`);
  }
  if (report.summary) {
    lines.push(
      `**Parsed:** ${report.summary.name} · ${report.summary.jobs} jobs · ${report.summary.achievements}/${report.summary.totalAchievements} achievements · ${report.summary.mounts} mounts · ${report.summary.minions} minions`,
    );
  }
  if (report.metrics) {
    lines.push(
      `**Metrics:** ${report.metrics.totalDurationMs}ms · ${report.metrics.totalRequests} requests · ${(report.metrics.totalBytes / 1024).toFixed(0)} KB`,
    );
  }

  const payload = {
    content: title,
    embeds: [
      {
        title,
        description: lines.join("\n\n"),
        color: isFailure ? 0xdc2626 : 0xf59e0b,
        timestamp: new Date().toISOString(),
      },
    ],
  };

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      await res.body?.cancel();
      console.error(
        JSON.stringify({
          event: "canary_webhook_failed",
          status: res.status,
        }),
      );
    }
  } catch (err) {
    console.error(
      JSON.stringify({
        event: "canary_webhook_error",
        error: err instanceof Error ? err.message : String(err),
      }),
    );
  }
}

export async function runCanary(env: Env, cron?: string, fetchImpl?: typeof fetch): Promise<CanaryReport> {
  const characterId = Number.parseInt(env.CANARY_CHARACTER_ID, 10);
  if (!Number.isFinite(characterId) || characterId <= 0) {
    const report: CanaryReport = {
      ok: false,
      characterId: 0,
      cron,
      warnings: [],
      error: { code: "INVALID_CONFIG", message: `Invalid CANARY_CHARACTER_ID: "${env.CANARY_CHARACTER_ID}"` },
    };
    console.error(JSON.stringify({ event: "canary_failed", ...report }));
    return report;
  }

  const scraper = new LitestoneScraper({
    ...scraperOptionsFromEnv(env),
    fetchImpl,
  });

  try {
    const { result, metrics } = await scraper.scrapeCharacter(characterId, "full");
    const warnings: string[] = [];

    if (!result.profile.profilePublic) {
      throw new Error("Canary character profile is not public");
    }
    if (Object.keys(result.jobLevels).length === 0) {
      throw new Error("Canary character returned 0 job levels");
    }
    if (!result.achievements || result.achievements.private || result.achievements.totalAchievements === 0) {
      throw new Error("Canary character achievements are private or empty");
    }
    const scrapedAch = Object.keys(result.achievements.achievements).length;
    if (scrapedAch < result.achievements.totalAchievements) {
      throw new Error(`Canary achievements incomplete: ${scrapedAch}/${result.achievements.totalAchievements}`);
    }
    if (!result.mounts || result.mounts.ids.length === 0) {
      throw new Error("Canary character returned 0 mapped mounts");
    }
    if (!result.minions || result.minions.ids.length === 0) {
      throw new Error("Canary character returned 0 mapped minions");
    }

    if (result.mounts.unmappedNames.length > 0) {
      warnings.push(`Unmapped mounts (${result.mounts.unmappedNames.length}): ${result.mounts.unmappedNames.join(", ")}`);
    }
    if (result.minions.unmappedNames.length > 0) {
      warnings.push(
        `Unmapped minions (${result.minions.unmappedNames.length}): ${result.minions.unmappedNames.join(", ")}`,
      );
    }

    const report: CanaryReport = {
      ok: true,
      characterId,
      cron,
      warnings,
      summary: {
        name: result.profile.name,
        jobs: Object.keys(result.jobLevels).length,
        exploratoryLevels: result.exploratoryLevels ?? {},
        achievements: scrapedAch,
        totalAchievements: result.achievements.totalAchievements,
        mounts: result.mounts.ids.length,
        minions: result.minions.ids.length,
        unmappedMounts: result.mounts.unmappedNames,
        unmappedMinions: result.minions.unmappedNames,
      },
      metrics,
    };

    console.log(JSON.stringify({ event: "canary_passed", ...report }));

    if (warnings.length > 0 && env.CANARY_WEBHOOK_URL) {
      await sendCanaryAlert(env.CANARY_WEBHOOK_URL, report);
    }

    return report;
  } catch (err) {
    const code = err instanceof LitestoneError ? err.code : "CANARY_ERROR";
    const message = err instanceof Error ? err.message : String(err);
    const report: CanaryReport = {
      ok: false,
      characterId,
      cron,
      warnings: [],
      error: { code, message },
    };

    console.error(JSON.stringify({ event: "canary_failed", ...report }));

    if (env.CANARY_WEBHOOK_URL) {
      await sendCanaryAlert(env.CANARY_WEBHOOK_URL, report);
    }

    return report;
  }
}
