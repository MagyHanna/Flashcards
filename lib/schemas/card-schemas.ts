import { z } from "zod";

export const addCardSchema = z.object({
  deckId: z.number().int().positive(),
  front: z
    .string()
    .min(1, "Front text is required")
    .max(5000, "Front text is too long"),
  back: z
    .string()
    .min(1, "Back text is required")
    .max(5000, "Back text is too long"),
});

export const updateCardSchema = z.object({
  cardId: z.number().int().positive(),
  front: z
    .string()
    .min(1, "Front text is required")
    .max(5000, "Front text is too long"),
  back: z
    .string()
    .min(1, "Back text is required")
    .max(5000, "Back text is too long"),
});

export const deleteCardSchema = z.object({
  cardId: z.number().int().positive(),
});

export type AddCardInput = z.infer<typeof addCardSchema>;
export type UpdateCardInput = z.infer<typeof updateCardSchema>;
export type DeleteCardInput = z.infer<typeof deleteCardSchema>;

