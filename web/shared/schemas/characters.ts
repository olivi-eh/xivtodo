import { z } from "zod";

export const MAX_CHARACTERS_PER_USER = 8;
export const MAX_ENCOUNTER_OVERRIDES = 2000;

export const LodestoneIdSchema = z.number().int().positive().max(2_147_483_647);

export const AddCharacterSchema = z.object({
  lodestoneId: LodestoneIdSchema,
});

export const ReorderCharactersSchema = z.object({
  lodestoneIds: z
    .array(LodestoneIdSchema)
    .min(1)
    .max(MAX_CHARACTERS_PER_USER)
    .refine((ids) => new Set(ids).size === ids.length, "Duplicate lodestone IDs are not allowed"),
});

export const UpdateVisibilitySchema = z.object({
  isPublic: z.boolean(),
});

export const UpdateEncountersSchema = z.object({
  encounterIds: z
    .array(z.number().int().nonnegative().max(1_000_000))
    .max(MAX_ENCOUNTER_OVERRIDES)
    .transform((ids) => [...new Set(ids)].sort((a, b) => a - b)),
});

export type AddCharacterInput = z.infer<typeof AddCharacterSchema>;
export type ReorderCharactersInput = z.infer<typeof ReorderCharactersSchema>;
export type UpdateVisibilityInput = z.infer<typeof UpdateVisibilitySchema>;
export type UpdateEncountersInput = z.infer<typeof UpdateEncountersSchema>;
