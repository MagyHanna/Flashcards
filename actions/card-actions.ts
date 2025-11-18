"use server";

import { revalidatePath } from "next/cache";
import {
  addCardSchema,
  updateCardSchema,
  deleteCardSchema,
  type AddCardInput,
  type UpdateCardInput,
  type DeleteCardInput,
} from "@/lib/schemas/card-schemas";
import {
  addCardToDb,
  updateCardInDb,
  deleteCardInDb,
} from "@/db/queries/cards";

export async function addCard(input: AddCardInput) {
  const result = addCardSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      error: "Validation failed",
      issues: result.error.issues,
    };
  }

  try {
    const card = await addCardToDb(
      result.data.deckId,
      result.data.front,
      result.data.back
    );

    revalidatePath(`/decks/${result.data.deckId}`);

    return { success: true, card };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to add card",
    };
  }
}

export async function updateCard(input: UpdateCardInput) {
  const result = updateCardSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      error: "Validation failed",
      issues: result.error.issues,
    };
  }

  try {
    const updated = await updateCardInDb(
      result.data.cardId,
      result.data.front,
      result.data.back
    );

    revalidatePath(`/decks/${updated.deckId}`);

    return { success: true, card: updated };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to update card",
    };
  }
}

export async function deleteCard(input: DeleteCardInput) {
  const result = deleteCardSchema.safeParse(input);

  if (!result.success) {
    return {
      success: false,
      error: "Validation failed",
      issues: result.error.issues,
    };
  }

  try {
    const { deckId } = await deleteCardInDb(result.data.cardId);

    revalidatePath(`/decks/${deckId}`);

    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to delete card",
    };
  }
}

