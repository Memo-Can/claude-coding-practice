import type { Food } from "./types";

/**
 * Built-in food catalog. Values are approximate, per serving, rounded from
 * common USDA FoodData Central figures. Macros are in grams.
 */
export const FOODS: Food[] = [
  { id: "chicken-breast", name: "Chicken breast, grilled", servingSize: "100 g", calories: 165, protein: 31, carbs: 0, fat: 3.6 },
  { id: "white-rice", name: "White rice, cooked", servingSize: "1 cup (158 g)", calories: 205, protein: 4.3, carbs: 45, fat: 0.4 },
  { id: "brown-rice", name: "Brown rice, cooked", servingSize: "1 cup (195 g)", calories: 216, protein: 5, carbs: 45, fat: 1.8 },
  { id: "egg", name: "Egg, whole", servingSize: "1 large (50 g)", calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8 },
  { id: "banana", name: "Banana", servingSize: "1 medium (118 g)", calories: 105, protein: 1.3, carbs: 27, fat: 0.4 },
  { id: "apple", name: "Apple", servingSize: "1 medium (182 g)", calories: 95, protein: 0.5, carbs: 25, fat: 0.3 },
  { id: "oats", name: "Oats, rolled (dry)", servingSize: "1/2 cup (40 g)", calories: 150, protein: 5, carbs: 27, fat: 2.5 },
  { id: "milk", name: "Milk, 2%", servingSize: "1 cup (244 ml)", calories: 122, protein: 8, carbs: 12, fat: 4.8 },
  { id: "greek-yogurt", name: "Greek yogurt, plain nonfat", servingSize: "170 g", calories: 100, protein: 17, carbs: 6, fat: 0.7 },
  { id: "salmon", name: "Salmon, baked", servingSize: "100 g", calories: 206, protein: 22, carbs: 0, fat: 12 },
  { id: "tuna", name: "Tuna, canned in water", servingSize: "1 can (165 g)", calories: 191, protein: 42, carbs: 0, fat: 1.4 },
  { id: "ground-beef", name: "Ground beef 90/10, cooked", servingSize: "100 g", calories: 217, protein: 26, carbs: 0, fat: 12 },
  { id: "broccoli", name: "Broccoli, steamed", servingSize: "1 cup (156 g)", calories: 55, protein: 3.7, carbs: 11, fat: 0.6 },
  { id: "sweet-potato", name: "Sweet potato, baked", servingSize: "1 medium (114 g)", calories: 103, protein: 2.3, carbs: 24, fat: 0.2 },
  { id: "potato", name: "Potato, baked", servingSize: "1 medium (173 g)", calories: 161, protein: 4.3, carbs: 37, fat: 0.2 },
  { id: "avocado", name: "Avocado", servingSize: "1/2 fruit (100 g)", calories: 160, protein: 2, carbs: 8.5, fat: 15 },
  { id: "almonds", name: "Almonds", servingSize: "1 oz (28 g)", calories: 164, protein: 6, carbs: 6, fat: 14 },
  { id: "peanut-butter", name: "Peanut butter", servingSize: "2 tbsp (32 g)", calories: 190, protein: 7, carbs: 7, fat: 16 },
  { id: "whole-wheat-bread", name: "Whole wheat bread", servingSize: "1 slice (32 g)", calories: 80, protein: 4, carbs: 14, fat: 1 },
  { id: "pasta", name: "Pasta, cooked", servingSize: "1 cup (140 g)", calories: 221, protein: 8, carbs: 43, fat: 1.3 },
  { id: "cheddar", name: "Cheddar cheese", servingSize: "1 oz (28 g)", calories: 114, protein: 7, carbs: 0.4, fat: 9.4 },
  { id: "olive-oil", name: "Olive oil", servingSize: "1 tbsp (14 g)", calories: 119, protein: 0, carbs: 0, fat: 13.5 },
  { id: "orange", name: "Orange", servingSize: "1 medium (131 g)", calories: 62, protein: 1.2, carbs: 15, fat: 0.2 },
  { id: "strawberries", name: "Strawberries", servingSize: "1 cup (152 g)", calories: 49, protein: 1, carbs: 12, fat: 0.5 },
  { id: "spinach", name: "Spinach, raw", servingSize: "2 cups (60 g)", calories: 14, protein: 1.7, carbs: 2.2, fat: 0.2 },
  { id: "tofu", name: "Tofu, firm", servingSize: "100 g", calories: 144, protein: 17, carbs: 3, fat: 9 },
  { id: "black-beans", name: "Black beans, cooked", servingSize: "1/2 cup (86 g)", calories: 114, protein: 7.6, carbs: 20, fat: 0.5 },
  { id: "lentils", name: "Lentils, cooked", servingSize: "1/2 cup (99 g)", calories: 115, protein: 9, carbs: 20, fat: 0.4 },
  { id: "protein-shake", name: "Whey protein shake", servingSize: "1 scoop (30 g)", calories: 120, protein: 24, carbs: 3, fat: 1.5 },
  { id: "coffee-latte", name: "Latte, 2% milk", servingSize: "12 fl oz", calories: 150, protein: 10, carbs: 15, fat: 6 },
];

export const FOODS_BY_ID: ReadonlyMap<string, Food> = new Map(FOODS.map((f) => [f.id, f]));

export function searchFoods(query: string): Food[] {
  const q = query.trim().toLowerCase();
  if (!q) return FOODS;
  return FOODS.filter((f) => f.name.toLowerCase().includes(q));
}
