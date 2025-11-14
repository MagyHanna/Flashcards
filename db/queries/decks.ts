import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { decksTable, cardsTable } from "@/db/schema";
import { eq, and, desc, count } from "drizzle-orm";

/**
 * Query Functions - Read Operations
 */

// Get all user decks with card counts
export async function getUserDecksWithCardCounts() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  return await db
    .select({
      id: decksTable.id,
      name: decksTable.name,
      description: decksTable.description,
      createdAt: decksTable.createdAt,
      updatedAt: decksTable.updatedAt,
      cardCount: count(cardsTable.id),
    })
    .from(decksTable)
    .leftJoin(cardsTable, eq(cardsTable.deckId, decksTable.id))
    .where(eq(decksTable.userId, userId))
    .groupBy(decksTable.id)
    .orderBy(desc(decksTable.updatedAt));
}

// Get all user decks (without card counts)
export async function getUserDecks() {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  return await db
    .select()
    .from(decksTable)
    .where(eq(decksTable.userId, userId))
    .orderBy(desc(decksTable.updatedAt));
}

// Get a single deck by ID
export async function getDeck(deckId: number) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const [deck] = await db
    .select()
    .from(decksTable)
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)))
    .limit(1);

  if (!deck) {
    throw new Error("Deck not found or access denied");
  }

  return deck;
}

// Get a single deck with its cards
export async function getDeckWithCards(deckId: number) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const [deck] = await db
    .select()
    .from(decksTable)
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)))
    .limit(1);

  if (!deck) {
    throw new Error("Deck not found or access denied");
  }

  const cards = await db
    .select()
    .from(cardsTable)
    .where(eq(cardsTable.deckId, deckId));

  return { deck, cards };
}

/**
 * Mutation Functions - Write Operations
 */

// Create a new deck
export async function createDeckInDb(name: string, description: string | null) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const [deck] = await db
    .insert(decksTable)
    .values({
      userId,
      name,
      description,
    })
    .returning();

  return deck;
}

// Update a deck
export async function updateDeckInDb(
  deckId: number,
  name: string,
  description: string | null
) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  const [updated] = await db
    .update(decksTable)
    .set({
      name,
      description,
      updatedAt: new Date(),
    })
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)))
    .returning();

  if (!updated) {
    throw new Error("Deck not found or access denied");
  }

  return updated;
}

// Delete a deck
export async function deleteDeckInDb(deckId: number) {
  const { userId } = await auth();

  if (!userId) {
    throw new Error("Unauthorized");
  }

  await db
    .delete(decksTable)
    .where(and(eq(decksTable.id, deckId), eq(decksTable.userId, userId)));
}

