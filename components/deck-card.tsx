"use client";

import Link from "next/link";

interface DeckCardProps {
  deck: {
    id: number;
    name: string;
    description: string | null;
    cardCount: number;
  };
}

export function DeckCard({ deck }: DeckCardProps) {
  return (
    <Link
      href={`/decks/${deck.id}`}
      className="block border rounded-lg p-6 hover:shadow-lg transition-shadow hover:border-primary"
    >
      <h3 className="text-xl font-semibold mb-2">{deck.name}</h3>
      {deck.description && (
        <p className="text-muted-foreground text-sm mb-4">
          {deck.description}
        </p>
      )}
      <div className="text-sm">
        <span className="text-muted-foreground">
          {deck.cardCount} {deck.cardCount === 1 ? "card" : "cards"}
        </span>
      </div>
    </Link>
  );
}

