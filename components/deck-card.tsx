"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { DeleteDeckDialog } from "@/components/delete-deck-dialog";
import { Trash2 } from "lucide-react";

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
    <div className="border rounded-lg p-6 hover:shadow-lg transition-shadow hover:border-primary">
      <Link href={`/decks/${deck.id}`} className="block">
        <h3 className="text-xl font-semibold mb-2">{deck.name}</h3>
        {deck.description && (
          <p className="text-muted-foreground text-sm mb-4">
            {deck.description}
          </p>
        )}
      </Link>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">
          {deck.cardCount} {deck.cardCount === 1 ? "card" : "cards"}
        </span>
        <div onClick={(e) => e.stopPropagation()}>
          <DeleteDeckDialog
            deckId={deck.id}
            deckName={deck.name}
            cardCount={deck.cardCount}
          >
            <Button
              variant="ghost"
              size="sm"
              className="text-white hover:text-white hover:bg-white/20 -mr-2"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </DeleteDeckDialog>
        </div>
      </div>
    </div>
  );
}

