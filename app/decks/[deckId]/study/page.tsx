import { getDeckWithCards } from "@/db/queries/decks";
import { StudyFlashcards } from "@/components/study-flashcards";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

interface StudyPageProps {
  params: Promise<{
    deckId: string;
  }>;
}

export default async function StudyPage({ params }: StudyPageProps) {
  const { deckId } = await params;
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

  const { deck, cards } = deckData;

  // Can't study an empty deck
  if (cards.length === 0) {
    return (
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        <Link href={`/decks/${deckId}`}>
          <Button variant="ghost" className="mb-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Deck
          </Button>
        </Link>

        <div className="text-center py-12">
          <h1 className="text-3xl font-bold mb-4">No Cards to Study</h1>
          <p className="text-muted-foreground mb-6">
            This deck doesn't have any cards yet. Add some cards to start studying!
          </p>
          <Link href={`/decks/${deckId}`}>
            <Button>Go to Deck</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-4xl">
      <Link href={`/decks/${deckId}`}>
        <Button variant="ghost" className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Deck
        </Button>
      </Link>

      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Study: {deck.name}</h1>
        <p className="text-muted-foreground">
          {cards.length} {cards.length === 1 ? "card" : "cards"}
        </p>
      </div>

      <StudyFlashcards cards={cards} deckId={deckIdNum} />
    </div>
  );
}

