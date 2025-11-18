import { getDeckWithCards } from "@/db/queries/decks";
import { Button } from "@/components/ui/button";
import { EditDeckDialog } from "@/components/edit-deck-dialog";
import { DeleteDeckDialog } from "@/components/delete-deck-dialog";
import { AddCardDialog } from "@/components/add-card-dialog";
import { EditCardDialog } from "@/components/edit-card-dialog";
import { DeleteCardDialog } from "@/components/delete-card-dialog";
import { SortCardsSelect } from "@/components/sort-cards-select";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface DeckPageProps {
  params: Promise<{
    deckId: string;
  }>;
  searchParams: Promise<{
    sort?: string;
  }>;
}

export default async function DeckPage({ params, searchParams }: DeckPageProps) {
  const { deckId } = await params;
  const { sort = "oldest" } = await searchParams;
  const deckIdNum = parseInt(deckId, 10);

  // Validate deck ID
  if (isNaN(deckIdNum)) {
    notFound();
  }

  // Fetch deck with cards
  let deckData;
  try {
    deckData = await getDeckWithCards(deckIdNum);
  } catch (error) {
    notFound();
  }

  const { deck, cards: unsortedCards } = deckData;

  // Sort cards based on the sort parameter (using updatedAt)
  const cards = [...unsortedCards].sort((a, b) => {
    const dateA = new Date(a.updatedAt).getTime();
    const dateB = new Date(b.updatedAt).getTime();
    
    if (sort === "newest") {
      return dateB - dateA; // Latest to oldest (most recently updated first)
    }
    return dateA - dateB; // Oldest to latest (least recently updated first)
  });

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      {/* Back button */}
      <Link href="/dashboard">
        <Button variant="ghost" className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Button>
      </Link>

      {/* Deck header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">{deck.name}</h1>
        {deck.description && (
          <p className="text-muted-foreground text-lg">{deck.description}</p>
        )}
        <div className="flex items-center gap-4 mt-4">
          <span className="text-sm text-muted-foreground">
            {cards.length} {cards.length === 1 ? "card" : "cards"}
          </span>
          <span className="text-sm text-muted-foreground">
            Created {new Date(deck.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 mb-8">
        <Link href={`/decks/${deck.id}/study`}>
          <Button disabled={cards.length === 0}>Study Now</Button>
        </Link>
        <AddCardDialog deckId={deck.id}>
          <Button variant="outline">Add Card</Button>
        </AddCardDialog>
        <EditDeckDialog
          deckId={deck.id}
          currentName={deck.name}
          currentDescription={deck.description}
        >
          <Button variant="outline">Edit Deck</Button>
        </EditDeckDialog>
        <DeleteDeckDialog
          deckId={deck.id}
          deckName={deck.name}
          cardCount={cards.length}
        >
          <Button variant="outline">Delete Deck</Button>
        </DeleteDeckDialog>
      </div>

      {/* Cards list */}
      <div className="space-y-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">Cards</h2>
          {cards.length > 0 && <SortCardsSelect />}
        </div>

        {cards.length === 0 ? (
          <div className="border border-dashed rounded-lg p-12 text-center">
            <p className="text-muted-foreground mb-4">No cards in this deck yet</p>
            <AddCardDialog deckId={deck.id}>
              <Button>Add Your First Card</Button>
            </AddCardDialog>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((card) => (
              <div
                key={card.id}
                className="border rounded-lg p-6 hover:shadow-md transition-shadow flex flex-col"
              >
                <div className="space-y-4 flex-1">
                  <div>
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">
                      FRONT
                    </h3>
                    <p className="text-base">{card.front}</p>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-muted-foreground mb-2">
                      BACK
                    </h3>
                    <p className="text-base">{card.back}</p>
                  </div>
                </div>
                <div className="flex gap-2 mt-4 pt-4 border-t">
                  <EditCardDialog
                    cardId={card.id}
                    currentFront={card.front}
                    currentBack={card.back}
                  >
                    <Button variant="ghost" size="sm">
                      Edit
                    </Button>
                  </EditCardDialog>
                  <DeleteCardDialog cardId={card.id} deckId={deck.id}>
                    <Button variant="ghost" size="sm">
                      Delete
                    </Button>
                  </DeleteCardDialog>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

