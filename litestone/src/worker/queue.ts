import { z } from "zod";
import type { ScrapeWorkflowParams } from "./workflow.js";

export const ScrapeQueueMessageSchema = z.object({
  jobId: z.string().min(1).max(128),
  characterId: z.number().int().positive(),
  mode: z.enum(["full", "basic"]).default("full"),
});

export type ScrapeQueueMessage = z.infer<typeof ScrapeQueueMessageSchema>;

export async function handleScrapeQueue(batch: MessageBatch<unknown>, env: Env): Promise<void> {
  if (!env.SCRAPE_WORKFLOW) {
    console.error(JSON.stringify({ event: "queue_missing_workflow_binding", queue: batch.queue }));
    throw new Error("SCRAPE_WORKFLOW binding is not configured");
  }

  for (const message of batch.messages) {
    const parsed = ScrapeQueueMessageSchema.safeParse(message.body);
    if (!parsed.success) {
      console.error(
        JSON.stringify({
          event: "queue_invalid_message",
          messageId: message.id,
          issues: parsed.error.issues,
        }),
      );
      // Do not retry permanently malformed payloads
      message.ack();
      continue;
    }

    const params: ScrapeWorkflowParams = parsed.data;
    try {
      const instance = await env.SCRAPE_WORKFLOW.create({
        id: params.jobId,
        params,
      });
      console.log(
        JSON.stringify({
          event: "queue_workflow_started",
          jobId: params.jobId,
          characterId: params.characterId,
          mode: params.mode,
          workflowInstanceId: instance.id,
        }),
      );
      message.ack();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      // Idempotent handling: if at-least-once delivery duplicates a jobId, ack cleanly
      if (/already exists/i.test(msg)) {
        console.log(
          JSON.stringify({
            event: "queue_workflow_duplicate_acked",
            jobId: params.jobId,
            characterId: params.characterId,
          }),
        );
        message.ack();
        continue;
      }

      console.error(
        JSON.stringify({
          event: "queue_workflow_create_failed",
          jobId: params.jobId,
          characterId: params.characterId,
          error: msg,
        }),
      );
      message.retry({ delaySeconds: 10 });
    }
  }
}
