import { auth } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { getUserDecksWithCardCounts } from "@/db/queries/decks";
import { redirect } from "next/navigation";
import { DeckCard } from "@/components/deck-card";
import { CreateDeckDialog } from "@/components/create-deck-dialog";

export default async function DashboardPage() {
  // Get authenticated user
  const { userId } = await auth();

  // Redirect to homepage if not authenticated
  if (!userId) {
    redirect("/");
  }

  // Fetch user's decks with card counts using query function
  const decks = await getUserDecksWithCardCounts();

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">My Decks</h1>
          <p className="text-muted-foreground">
            Manage your flashcard decks and start learning
          </p>
        </div>
        <div className="flex items-center gap-4">
          <CreateDeckDialog>
            <Button size="lg">Create Deck</Button>
          </CreateDeckDialog>
          <UserButton afterSignOutUrl="/" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {decks.length === 0 ? (
          <div className="text-center py-12 col-span-full">
            <p className="text-muted-foreground text-lg">
              No decks yet. Create your first deck to get started!
            </p>
          </div>
        ) : (
          decks.map((deck) => <DeckCard key={deck.id} deck={deck} />)
        )}
      </div>
    </div>
  );
}

