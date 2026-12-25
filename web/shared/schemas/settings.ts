import { z } from "zod";

export const UserSettingsSchema = z.object({
  spoilersOption: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  patchNumsOption: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  themeOption: z.union([z.literal(0), z.literal(1), z.literal(2)]),
  latestNewsSeen: z.number().int().min(0).max(1_000_000),
  latestCountdownSeen: z.number().int().min(0).max(1_000_000),
});

export const PatchSettingsSchema = UserSettingsSchema.partial().strict();

export type PatchSettingsInput = z.infer<typeof PatchSettingsSchema>;

export const MAX_DISPLAY_NAME_LENGTH = 64;

export const UpdateProfileSchema = z
  .object({
    displayName: z.string().trim().min(1).max(MAX_DISPLAY_NAME_LENGTH),
  })
  .strict();

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
