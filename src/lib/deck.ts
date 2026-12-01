import type { Priority } from "@/lib/match";

export type DeckLabels = {
  yes: string;
  no: string;
  undo: string;
  progress: string;
  hint: string;
  cards: Record<Priority, string>;
};

export function deckLabels(v2: {
  sw_yes: string;
  sw_no: string;
  sw_progress: string;
  deckHint: string;
  deck_recognition: string;
  deck_brand: string;
  deck_cost: string;
  deck_housing: string;
  deck_scholarship: string;
  deck_career: string;
  deck_flex: string;
  deck_federal: string;
}, undo: string): DeckLabels {
  return {
    yes: v2.sw_yes,
    no: v2.sw_no,
    undo,
    progress: v2.sw_progress,
    hint: v2.deckHint,
    cards: {
      recognition: v2.deck_recognition,
      brand: v2.deck_brand,
      cost: v2.deck_cost,
      housing: v2.deck_housing,
      scholarship: v2.deck_scholarship,
      career: v2.deck_career,
      flex: v2.deck_flex,
      federal: v2.deck_federal,
    },
  };
}
