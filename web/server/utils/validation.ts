import { createError, getRouterParam, readBody, type H3Event } from "h3";
import type { z } from "zod";
import { LodestoneIdSchema } from "../../shared/schemas/characters";

export function apiError(
  statusCode: number,
  code: string,
  message: string,
  extra?: Record<string, unknown>,
) {
  return createError({
    statusCode,
    statusMessage: message,
    data: {
      code,
      message,
      ...extra,
    },
  });
}

export async function readValidatedJsonBody<T extends z.ZodType>(
  event: H3Event,
  schema: T,
): Promise<z.infer<T>> {
  let raw: unknown;
  try {
    raw = await readBody(event);
  } catch {
    throw apiError(400, "INVALID_JSON", "Request body must be valid JSON");
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw apiError(400, "VALIDATION_ERROR", "Invalid request payload", {
      issues: parsed.error.issues.map((issue) => ({
        path: issue.path.join("."),
        message: issue.message,
      })),
    });
  }

  return parsed.data;
}

export function parseLodestoneIdParam(event: H3Event, paramName = "id"): number {
  const raw = getRouterParam(event, paramName) ?? "";
  if (!/^\d+$/.test(raw)) {
    throw apiError(400, "INVALID_LODESTONE_ID", "Character ID must be a positive integer");
  }
  const parsed = LodestoneIdSchema.safeParse(Number.parseInt(raw, 10));
  if (!parsed.success) {
    throw apiError(400, "INVALID_LODESTONE_ID", "Character ID must be a positive integer");
  }
  return parsed.data;
}
