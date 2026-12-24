import type { AccountScrapeJob } from "./useAccount";

export interface ScrapeJobPollResponse {
  job: AccountScrapeJob;
  character: {
    lodestoneId: number;
    name: string;
    world: string;
    dc: string;
    avatar: string;
    lastScrapedAt: number | null;
    isInvalid: boolean;
  } | null;
}

const DEFAULT_INTERVAL_MS = 2500;
const DEFAULT_MAX_ATTEMPTS = 60; // ~2.5 minutes upper bound

export function useScrapePoller() {
  const job = ref<AccountScrapeJob | null>(null);
  const polling = ref(false);
  const error = ref<string | null>(null);

  let timer: ReturnType<typeof setTimeout> | null = null;
  let cancelled = false;

  function stop() {
    cancelled = true;
    polling.value = false;
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
  }

  async function poll(
    jobId: string,
    options?: {
      intervalMs?: number;
      maxAttempts?: number;
      onComplete?: (response: ScrapeJobPollResponse) => void;
    },
  ): Promise<void> {
    stop();
    cancelled = false;
    polling.value = true;
    error.value = null;

    const intervalMs = options?.intervalMs ?? DEFAULT_INTERVAL_MS;
    const maxAttempts = options?.maxAttempts ?? DEFAULT_MAX_ATTEMPTS;
    let attempts = 0;

    const step = async () => {
      if (cancelled) return;
      attempts += 1;

      try {
        const res = await $fetch<ScrapeJobPollResponse>(`/api/scrape-jobs/${encodeURIComponent(jobId)}`);
        if (cancelled) return;

        job.value = res.job;
        if (res.job.status === "done" || res.job.status === "failed") {
          polling.value = false;
          if (res.job.status === "failed") {
            error.value = res.job.errorMessage ?? res.job.errorCode ?? "Scrape failed";
          }
          options?.onComplete?.(res);
          return;
        }
      } catch (err) {
        if (cancelled) return;
        polling.value = false;
        error.value = err instanceof Error ? err.message : "Failed to check scrape status";
        return;
      }

      if (attempts >= maxAttempts) {
        polling.value = false;
        error.value = "Scrape timed out while polling";
        return;
      }

      timer = setTimeout(step, intervalMs);
    };

    await step();
  }

  onScopeDispose(stop);

  return {
    job: readonly(job),
    polling: readonly(polling),
    error: readonly(error),
    poll,
    stop,
  };
}
