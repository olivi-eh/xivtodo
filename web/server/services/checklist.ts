import { checklistItems, type Database } from "@xivtodo/db";
import type { BatchItem } from "drizzle-orm/batch";
import { and, asc, eq } from "drizzle-orm";
import {
  MAX_CHECKLIST_ITEMS_PER_KIND,
  type CreateChecklistItemInput,
  type PatchChecklistItemInput,
  type PutChecklistInput,
} from "../../shared/schemas/checklist";
import { isChecklistItemCompleted } from "../../shared/utils/resets";
import { apiError } from "../utils/validation";
import { assertUserTracksCharacter } from "./characters";

export async function createChecklistItem(
  db: Database,
  userId: string,
  lodestoneId: number,
  input: CreateChecklistItemInput,
  nowSec: number = Math.floor(Date.now() / 1000),
) {
  await assertUserTracksCharacter(db, userId, lodestoneId);

  const existingOfKind = await db
    .select({ id: checklistItems.id, position: checklistItems.position })
    .from(checklistItems)
    .where(
      and(
        eq(checklistItems.userId, userId),
        eq(checklistItems.lodestoneId, lodestoneId),
        eq(checklistItems.kind, input.kind),
      ),
    );

  if (existingOfKind.length >= MAX_CHECKLIST_ITEMS_PER_KIND) {
    throw apiError(
      400,
      "MAX_CHECKLIST_ITEMS_REACHED",
      `At most ${MAX_CHECKLIST_ITEMS_PER_KIND} items allowed in ${input.kind} checklist`,
    );
  }

  const nextPos =
    input.position ?? existingOfKind.reduce((max, row) => Math.max(max, row.position), -1) + 1;
  const id = crypto.randomUUID();
  const lastCompletedAt = input.completed ? nowSec : null;

  const newRow = {
    id,
    userId,
    lodestoneId,
    kind: input.kind,
    itemKey: input.itemKey ?? null,
    customLabel: input.customLabel ?? null,
    position: nextPos,
    hidden: input.hidden ?? false,
    lastCompletedAt,
  };

  await db.insert(checklistItems).values(newRow);

  return {
    ...newRow,
    completed: isChecklistItemCompleted(newRow.kind, newRow.lastCompletedAt, nowSec),
  };
}

export async function patchChecklistItem(
  db: Database,
  userId: string,
  lodestoneId: number,
  itemId: string,
  input: PatchChecklistItemInput,
  nowSec: number = Math.floor(Date.now() / 1000),
) {
  const [existing] = await db
    .select()
    .from(checklistItems)
    .where(
      and(
        eq(checklistItems.id, itemId),
        eq(checklistItems.userId, userId),
        eq(checklistItems.lodestoneId, lodestoneId),
      ),
    )
    .limit(1);

  if (!existing) {
    throw apiError(404, "CHECKLIST_ITEM_NOT_FOUND", "Checklist item not found");
  }

  let nextLastCompletedAt = existing.lastCompletedAt;
  if (input.completed !== undefined) {
    nextLastCompletedAt = input.completed ? nowSec : null;
  } else if (input.lastCompletedAt !== undefined) {
    nextLastCompletedAt = input.lastCompletedAt;
  }

  const updates = {
    customLabel: input.customLabel !== undefined ? input.customLabel : existing.customLabel,
    position: input.position !== undefined ? input.position : existing.position,
    hidden: input.hidden !== undefined ? input.hidden : existing.hidden,
    lastCompletedAt: nextLastCompletedAt,
  };

  await db
    .update(checklistItems)
    .set(updates)
    .where(
      and(
        eq(checklistItems.id, itemId),
        eq(checklistItems.userId, userId),
        eq(checklistItems.lodestoneId, lodestoneId),
      ),
    );

  const merged = { ...existing, ...updates };
  return {
    ...merged,
    completed: isChecklistItemCompleted(merged.kind, merged.lastCompletedAt, nowSec),
  };
}

export async function deleteChecklistItem(
  db: Database,
  userId: string,
  lodestoneId: number,
  itemId: string,
): Promise<void> {
  const deleted = await db
    .delete(checklistItems)
    .where(
      and(
        eq(checklistItems.id, itemId),
        eq(checklistItems.userId, userId),
        eq(checklistItems.lodestoneId, lodestoneId),
      ),
    )
    .returning({ id: checklistItems.id });

  if (deleted.length === 0) {
    throw apiError(404, "CHECKLIST_ITEM_NOT_FOUND", "Checklist item not found");
  }
}

export async function replaceChecklist(
  db: Database,
  userId: string,
  lodestoneId: number,
  input: PutChecklistInput,
  nowSec: number = Math.floor(Date.now() / 1000),
) {
  await assertUserTracksCharacter(db, userId, lodestoneId);

  const rowsToInsert = input.items.map((item) => ({
    id: item.id ?? crypto.randomUUID(),
    userId,
    lodestoneId,
    kind: item.kind,
    itemKey: item.itemKey ?? null,
    customLabel: item.customLabel ?? null,
    position: item.position,
    hidden: item.hidden,
    lastCompletedAt: item.lastCompletedAt ?? null,
  }));

  const clearExisting = db
    .delete(checklistItems)
    .where(and(eq(checklistItems.userId, userId), eq(checklistItems.lodestoneId, lodestoneId)));

  if (rowsToInsert.length === 0) {
    await clearExisting;
    return [];
  }

  // Chunk inserts to stay safely under D1's bound-parameter limit (100 params/statement; 9 cols * 10 rows = 90)
  const chunkSize = 10;
  const statements: BatchItem<"sqlite">[] = [clearExisting];
  for (let i = 0; i < rowsToInsert.length; i += chunkSize) {
    statements.push(db.insert(checklistItems).values(rowsToInsert.slice(i, i + chunkSize)));
  }

  const [first, ...rest] = statements;
  await db.batch([first!, ...rest]);

  const saved = await db
    .select()
    .from(checklistItems)
    .where(and(eq(checklistItems.userId, userId), eq(checklistItems.lodestoneId, lodestoneId)))
    .orderBy(asc(checklistItems.kind), asc(checklistItems.position));

  return saved.map((item) => ({
    ...item,
    completed: isChecklistItemCompleted(item.kind, item.lastCompletedAt, nowSec),
  }));
}
