import { z } from "zod";

export const MAX_CHECKLIST_ITEMS_PER_KIND = 100;
export const MAX_CHECKLIST_ITEMS_TOTAL = 300;

export const ChecklistKindSchema = z.enum(["daily", "weekly", "adhoc"]);

export const CreateChecklistItemSchema = z
  .object({
    kind: ChecklistKindSchema,
    itemKey: z.string().trim().min(1).max(80).nullable().optional(),
    customLabel: z.string().trim().min(1).max(120).nullable().optional(),
    position: z.number().int().min(0).max(1000).optional(),
    hidden: z.boolean().optional(),
    completed: z.boolean().optional(),
  })
  .refine((v) => Boolean(v.itemKey || v.customLabel), {
    message: "Either itemKey or customLabel is required",
  });

export const PatchChecklistItemSchema = z
  .object({
    customLabel: z.string().trim().min(1).max(120).nullable().optional(),
    position: z.number().int().min(0).max(1000).optional(),
    hidden: z.boolean().optional(),
    completed: z.boolean().optional(),
    lastCompletedAt: z.number().int().nonnegative().nullable().optional(),
  })
  .strict();

export const BulkChecklistItemSchema = z
  .object({
    id: z.string().min(1).max(64).optional(),
    kind: ChecklistKindSchema,
    itemKey: z.string().trim().min(1).max(80).nullable().default(null),
    customLabel: z.string().trim().min(1).max(120).nullable().default(null),
    position: z.number().int().min(0).max(1000),
    hidden: z.boolean().default(false),
    lastCompletedAt: z.number().int().nonnegative().nullable().default(null),
  })
  .refine((v) => Boolean(v.itemKey || v.customLabel), {
    message: "Either itemKey or customLabel is required",
  });

export const PutChecklistSchema = z
  .object({
    items: z.array(BulkChecklistItemSchema).max(MAX_CHECKLIST_ITEMS_TOTAL),
  })
  .refine(
    (payload) => {
      const counts = { daily: 0, weekly: 0, adhoc: 0 };
      for (const item of payload.items) {
        counts[item.kind] += 1;
        if (counts[item.kind] > MAX_CHECKLIST_ITEMS_PER_KIND) return false;
      }
      return true;
    },
    { message: `At most ${MAX_CHECKLIST_ITEMS_PER_KIND} items allowed per checklist kind` },
  );

export type CreateChecklistItemInput = z.infer<typeof CreateChecklistItemSchema>;
export type PatchChecklistItemInput = z.infer<typeof PatchChecklistItemSchema>;
export type PutChecklistInput = z.infer<typeof PutChecklistSchema>;
