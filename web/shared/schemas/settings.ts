import { z } from "zod";

export const UserSettingsSchema = z.object({
  spoilersOption: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  patchNumsOption: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  themeOption: z.union([z.literal(0), z.literal(1)]),
  latestNewsSeen: z.number().int().min(0).max(1_000_000),
  latestCountdownSeen: z.number().int().min(0).max(1_000_000),
});

export const PatchSettingsSchema = UserSettingsSchema.partial().strict();

export type PatchSettingsInput = z.infer<typeof PatchSettingsSchema>;
