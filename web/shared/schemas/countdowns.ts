import { z } from "zod";

/** Strict UTC ISO-8601 timestamp string (e.g. "2026-12-17T08:00:00Z"). */
export const IsoUtcStringSchema = z.iso.datetime({ offset: false });

export const HttpsUrlSchema = z
  .string()
  .url()
  .refine((val) => val.startsWith("https://"), {
    message: "URL must use https://",
  });

export const CountdownTypeSchema = z.enum(["event", "keynote", "patch"]);

export const MaintenanceWindowJsonSchema = z
  .object({
    updated: z.boolean(),
    start: IsoUtcStringSchema,
    end: IsoUtcStringSchema,
  })
  .strict()
  .refine((m) => Date.parse(m.end) > Date.parse(m.start), {
    message: "maintenance.end must be strictly after maintenance.start",
  });

export const CountdownItemJsonSchema = z
  .object({
    id: z
      .string()
      .min(1)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "id must be a lowercase kebab-case slug"),
    title: z.string().trim().min(1),
    type: CountdownTypeSchema,
    url: HttpsUrlSchema.optional(),
    start: IsoUtcStringSchema.optional(),
    end: IsoUtcStringSchema.optional(),
  })
  .strict()
  .refine(
    (item) => {
      if (item.start !== undefined && item.end !== undefined) {
        return Date.parse(item.end) > Date.parse(item.start);
      }
      return true;
    },
    {
      message: "countdown.end must be strictly after countdown.start",
    },
  );

export const PendingReviewItemSchema = z
  .object({
    title: z.string().trim().min(1),
    url: HttpsUrlSchema,
    publishedAt: IsoUtcStringSchema,
    suggestedType: CountdownTypeSchema,
    reason: z.string().trim().min(1),
    snippet: z.string().trim().min(1).optional(),
  })
  .strict();

export const CountdownsFileSchema = z
  .object({
    maintenance: MaintenanceWindowJsonSchema,
    latestCountdownID: z.number().int().positive(),
    countdowns: z.array(CountdownItemJsonSchema),
    pendingReview: z.array(PendingReviewItemSchema).default([]),
    ignoredUrls: z.array(HttpsUrlSchema).default([]),
  })
  .strict()
  .superRefine((data, ctx) => {
    const seenIds = new Set<string>();
    for (let i = 0; i < data.countdowns.length; i++) {
      const id = data.countdowns[i]!.id;
      if (seenIds.has(id)) {
        ctx.addIssue({
          code: "custom",
          path: ["countdowns", i, "id"],
          message: `Duplicate countdown id: "${id}"`,
        });
      }
      seenIds.add(id);
    }

    const seenIgnored = new Set<string>();
    for (let i = 0; i < data.ignoredUrls.length; i++) {
      const url = data.ignoredUrls[i]!;
      if (seenIgnored.has(url)) {
        ctx.addIssue({
          code: "custom",
          path: ["ignoredUrls", i],
          message: `Duplicate ignored URL: "${url}"`,
        });
      }
      seenIgnored.add(url);
    }
  });

export type CountdownItemJson = z.infer<typeof CountdownItemJsonSchema>;
export type MaintenanceWindowJson = z.infer<typeof MaintenanceWindowJsonSchema>;
export type PendingReviewItem = z.infer<typeof PendingReviewItemSchema>;
export type CountdownsFile = z.infer<typeof CountdownsFileSchema>;

export function parseIsoToUnixSeconds(iso: string): number {
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) {
    throw new Error(`Invalid ISO-8601 timestamp: "${iso}"`);
  }
  return Math.floor(ms / 1000);
}
