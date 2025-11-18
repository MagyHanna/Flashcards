"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, RotateCcw, Shuffle } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface Card {
  id: number;
  deckId: number;
  front: string;
  back: string;
  createdAt: Date;
  updatedAt: Date;
}

interface StudyFlashcardsProps {
  cards: Card[];
  deckId: number;
}

export function StudyFlashcards({ cards, deckId }: StudyFlashcardsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [studyCards, setStudyCards] = useState(cards);
  const [isComplete, setIsComplete] = useState(false);

  // Shuffle the cards
  const shuffleCards = () => {
    const shuffled = [...cards].sort(() => Math.random() - 0.5);
    setStudyCards(shuffled);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsComplete(false);
  };

  // Reset study session
  const resetSession = () => {
    setStudyCards(cards);
    setCurrentIndex(0);
    setIsFlipped(false);
    setIsComplete(false);
  };

  // Navigate to next card
  const nextCard = () => {
    if (currentIndex < studyCards.length - 1) {
      setCurrentIndex(currentIndex + 1);
      setIsFlipped(false);
    } else {
      setIsComplete(true);
    }
  };

  // Navigate to previous card
  const previousCard = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
      setIsFlipped(false);
    }
  };

  // Flip the card
  const flipCard = () => {
    setIsFlipped(!isFlipped);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (isComplete) return;

      switch (e.key) {
        case " ":
        case "Enter":
          e.preventDefault();
          flipCard();
          break;
        case "ArrowLeft":
          e.preventDefault();
          previousCard();
          break;
        case "ArrowRight":
          e.preventDefault();
          nextCard();
          break;
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [currentIndex, isFlipped, isComplete, studyCards.length]);

  const currentCard = studyCards[currentIndex];
  const progress = ((currentIndex + 1) / studyCards.length) * 100;

  // Completion screen
  if (isComplete) {
    return (
      <div className="text-center py-12">
        <div className="mb-6">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-3xl font-bold mb-2">Great Job!</h2>
          <p className="text-muted-foreground">
            You've completed all {studyCards.length} cards in this deck
          </p>
        </div>

        <div className="flex gap-3 justify-center">
          <Button onClick={resetSession}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Study Again
          </Button>
          <Button variant="outline" onClick={shuffleCards}>
            <Shuffle className="mr-2 h-4 w-4" />
            Shuffle & Study
          </Button>
          <Link href={`/decks/${deckId}`}>
            <Button variant="outline">Back to Deck</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>
            Card {currentIndex + 1} of {studyCards.length}
          </span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Flashcard */}
      <div className="perspective-1000">
        <div
          onClick={flipCard}
          className={cn(
            "relative w-full min-h-[400px] cursor-pointer transition-transform duration-500 transform-style-3d",
            isFlipped && "rotate-y-180"
          )}
          style={{
            transformStyle: "preserve-3d",
            transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* Front of card */}
          <div
            className={cn(
              "absolute inset-0 w-full h-full backface-hidden",
              "border-2 rounded-xl p-8 flex flex-col items-center justify-center",
              "bg-card text-card-foreground shadow-lg"
            )}
            style={{ backfaceVisibility: "hidden" }}
          >
            <div className="text-sm font-semibold text-muted-foreground mb-4">
              QUESTION
            </div>
            <div className="text-2xl text-center font-medium">
              {currentCard.front}
            </div>
            <div className="text-sm text-muted-foreground mt-8">
              Click or press Space to reveal answer
            </div>
          </div>

          {/* Back of card */}
          <div
            className={cn(
              "absolute inset-0 w-full h-full backface-hidden",
              "border-2 rounded-xl p-8 flex flex-col items-center justify-center",
              "bg-primary text-primary-foreground shadow-lg"
            )}
            style={{
              backfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
            }}
          >
            <div className="text-sm font-semibold opacity-90 mb-4">ANSWER</div>
            <div className="text-2xl text-center font-medium">
              {currentCard.back}
            </div>
            <div className="text-sm opacity-75 mt-8">
              Click or press Space to see question
            </div>
          </div>
        </div>
      </div>

      {/* Navigation controls */}
      <div className="flex items-center justify-between gap-4">
        <Button
          variant="outline"
          onClick={previousCard}
          disabled={currentIndex === 0}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>

        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={shuffleCards}>
            <Shuffle className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={resetSession}>
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>

        <Button variant="outline" onClick={nextCard}>
          {currentIndex === studyCards.length - 1 ? "Finish" : "Next"}
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </div>

      {/* Keyboard shortcuts hint */}
      <div className="text-center text-sm text-muted-foreground">
        <p>
          Use <kbd className="px-2 py-1 bg-secondary rounded">←</kbd>{" "}
          <kbd className="px-2 py-1 bg-secondary rounded">→</kbd> to navigate,{" "}
          <kbd className="px-2 py-1 bg-secondary rounded">Space</kbd> to flip
        </p>
      </div>
    </div>
  );
}

