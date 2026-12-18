/** food_id values used for log entries that came from an AI estimate instead of the catalog. */
export const AI_FOOD_IDS = { text: "ai:text", image: "ai:image" } as const;

export function isAiEntry(foodId: string): boolean {
  return foodId.startsWith("ai:");
}
