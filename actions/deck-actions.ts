"use server";

import { revalidatePath } from "next/cache";
import {
  createDeckSchema,
  updateDeckSchema,
  deleteDeckSchema,
  type CreateDeckInput,
  type UpdateDeckInput,
  type DeleteDeckInput,
} from "@/lib/schemas/deck-schemas";
import { createDeckInDb, updateDeckInDb, deleteDeckInDb } from "@/db/queries/decks";

export async function createDeck(input: CreateDeckInput) {
  const result = createDeckSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      error: "Validation failed",
      issues: result.error.issues,
    };
  }

  try {
    // Call mutation function from db/queries
    const deck = await createDeckInDb(
      result.data.name,
      result.data.description || null
    );

    revalidatePath("/dashboard");

    return { success: true, deck };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to create deck",
    };
  }
}

export async function updateDeck(input: UpdateDeckInput) {
  const result = updateDeckSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      error: "Validation failed",
      issues: result.error.issues,
    };
  }

  try {
    // Call mutation function from db/queries
    const updated = await updateDeckInDb(
      result.data.deckId,
      result.data.name,
      result.data.description || null
    );

    revalidatePath("/dashboard");
    revalidatePath(`/decks/${result.data.deckId}`);

    return { success: true, deck: updated };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update deck",
    };
  }
}

export async function deleteDeck(input: DeleteDeckInput) {
  const result = deleteDeckSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      error: "Validation failed",
      issues: result.error.issues,
    };
  }

  try {
    // Call mutation function from db/queries
    // This will also delete all associated cards due to cascade delete in schema
    await deleteDeckInDb(result.data.deckId);

    revalidatePath("/dashboard");

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete deck",
    };
  }
}

