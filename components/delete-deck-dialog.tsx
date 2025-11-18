"use client";

import { useState } from "react";
import { deleteDeck } from "@/actions/deck-actions";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

interface DeleteDeckDialogProps {
  deckId: number;
  deckName: string;
  cardCount: number;
  children: React.ReactNode;
}

export function DeleteDeckDialog({
  deckId,
  deckName,
  cardCount,
  children,
}: DeleteDeckDialogProps) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      const result = await deleteDeck({ deckId });

      if (result.success) {
        setOpen(false);
        router.refresh();
      } else {
        console.error("Failed to delete deck:", result.error);
        alert(result.error || "Failed to delete deck");
        setIsDeleting(false);
      }
    } catch (error) {
      console.error("Error deleting deck:", error);
      alert("An unexpected error occurred");
      setIsDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the deck{" "}
            <span className="font-semibold">"{deckName}"</span>
            {cardCount > 0 && (
              <>
                {" "}
                and all <span className="font-semibold">{cardCount}</span>{" "}
                {cardCount === 1 ? "card" : "cards"} in it
              </>
            )}
            .
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <Button
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

