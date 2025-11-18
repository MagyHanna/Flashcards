import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { decksTable, cardsTable } from "@/db/schema";
import { eq, and } from "drizzle-orm";

/**
 * Query Functions - Read Operations
 */

// Get all cards for a deck
export async function getCards(deckId: number) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Verify deck ownership via JOIN
  const result = await db
    .select({
      card: cardsTable,
    })
    .from(cardsTable)
    .innerJoin(decksTable, eq(cardsTable.deckId, decksTable.id))
    .where(and(eq(cardsTable.deckId, deckId), eq(decksTable.userId, userId)));

  return result.map((row) => row.card);
}

// Get a single card by ID
export async function getCard(cardId: number) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Verify deck ownership via JOIN
  const [result] = await db
    .select({
      card: cardsTable,
    })
    .from(cardsTable)
    .innerJoin(decksTable, eq(cardsTable.deckId, decksTable.id))
    .where(and(eq(cardsTable.id, cardId), eq(decksTable.userId, userId)))
    .limit(1);

  if (!result) {
    throw new Error("Card not found or access denied");
  }

  return result.card;
}

/**
 * Mutation Functions - Write Operations
 */

// Add a card to a deck
export async function addCardToDb(
  deckId: number,
  front: string,
  back: string
) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Step 1: Verify user owns the deck
  const [deck] = await db
    .select()
    .from(decksTable)
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)))
    .limit(1);

  if (!deck) {
    throw new Error("Deck not found or access denied");
  }

  // Step 2: Create the card
  const [card] = await db
    .insert(cardsTable)
    .values({
      deckId,
      front,
      back,
    })
    .returning();

  return card;
}

// Update a card
export async function updateCardInDb(
  cardId: number,
  front: string,
  back: string
) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Step 1: Verify user owns the deck via JOIN
  const [result] = await db
    .select({
      cardId: cardsTable.id,
      deckId: decksTable.id,
    })
    .from(cardsTable)
    .innerJoin(decksTable, eq(cardsTable.deckId, decksTable.id))
    .where(and(eq(cardsTable.id, cardId), eq(decksTable.userId, userId)))
    .limit(1);

  if (!result) {
    throw new Error("Card not found or access denied");
  }

  // Step 2: Update the card
  const [updated] = await db
    .update(cardsTable)
    .set({
      front,
      back,
      updatedAt: new Date(),
    })
    .where(eq(cardsTable.id, cardId))
    .returning();

  return updated;
}

// Delete a card
export async function deleteCardInDb(cardId: number) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  // Step 1: Verify user owns the deck via JOIN and get deckId
  const [result] = await db
    .select({ 
      cardId: cardsTable.id,
      deckId: cardsTable.deckId 
    })
    .from(cardsTable)
    .innerJoin(decksTable, eq(cardsTable.deckId, decksTable.id))
    .where(and(eq(cardsTable.id, cardId), eq(decksTable.userId, userId)))
    .limit(1);

  if (!result) {
    throw new Error("Card not found or access denied");
  }

  // Step 2: Delete the card
  await db.delete(cardsTable).where(eq(cardsTable.id, cardId));
  
  // Return deckId for revalidation
  return { deckId: result.deckId };
}

