/**
 * Diet plan generator — Agent 2 (Business Logic).
 *
 * Distributes target calories across meal slots using a standard
 * 4-meal daily structure (common clinical meal-timing guidance):
 *   breakfast  25%
 *   lunch      35%
 *   dinner     30%
 *   snack      10%
 *
 * For each slot, the closest-calorie meal in the pool for that
 * meal_type is chosen, then a `quantity` multiplier (serving size)
 * is computed so the slot's calories land on its allocated share.
 * Quantity is clamped to [0.5, 2.5] servings — a meal is scaled, never
 * replaced by an invented one outside `mealPool`.
 *
 * The plan repeats for `days` days (default 7) — same slot allocation,
 * every input still re-derived live from the user's current targets.
 *
 * Dietary preference: a VEG user's pool is filtered to `isVegetarian`
 * meals only; NON_VEG is unfiltered (a non-veg eater can still be served
 * a vegetarian dish) — this mirrors the veg/non-veg convention where
 * "non-veg" means "no restriction," not "meat every meal."
 */

import { Goal, MealType, DietPreference } from '../entities/enums';
import { calcMacros, MacroResult } from './macros';

export interface MealPoolItem {
  id: number;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  mealType: MealType;
  isVegetarian: boolean;
}

export interface DietSlot {
  day: number;
  mealType: MealType;
  mealId: number;
  mealName: string;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

const MEAL_CALORIE_SHARE: Record<MealType, number> = {
  [MealType.BREAKFAST]: 0.25,
  [MealType.LUNCH]: 0.35,
  [MealType.DINNER]: 0.3,
  [MealType.SNACK]: 0.1,
};

const MIN_QUANTITY = 0.5;
const MAX_QUANTITY = 2.5;

function closestMeal(pool: MealPoolItem[], mealType: MealType, targetCalories: number): MealPoolItem | null {
  const candidates = pool.filter((m) => m.mealType === mealType);
  if (candidates.length === 0) return null;
  return candidates.reduce((best, m) =>
    Math.abs(m.calories - targetCalories) < Math.abs(best.calories - targetCalories) ? m : best,
  );
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function buildDietPlan(
  targetCalories: number,
  goal: Goal,
  weightKg: number,
  mealPool: MealPoolItem[],
  dietPreference: DietPreference = DietPreference.NON_VEG,
  days = 7,
): { macros: MacroResult; slots: DietSlot[] } {
  const macros = calcMacros(targetCalories, goal, weightKg);
  const slots: DietSlot[] = [];

  const eligiblePool =
    dietPreference === DietPreference.VEG ? mealPool.filter((m) => m.isVegetarian) : mealPool;

  const mealTypes = [MealType.BREAKFAST, MealType.LUNCH, MealType.DINNER, MealType.SNACK];

  for (let day = 1; day <= days; day++) {
    for (const mealType of mealTypes) {
      const allocatedCalories = targetCalories * MEAL_CALORIE_SHARE[mealType];
      const meal = closestMeal(eligiblePool, mealType, allocatedCalories);
      if (!meal) continue;

      const rawQuantity = allocatedCalories / meal.calories;
      const quantity = round2(Math.min(MAX_QUANTITY, Math.max(MIN_QUANTITY, rawQuantity)));

      slots.push({
        day,
        mealType,
        mealId: meal.id,
        mealName: meal.name,
        quantity,
        calories: Math.round(meal.calories * quantity),
        protein: Math.round(meal.protein * quantity),
        carbs: Math.round(meal.carbs * quantity),
        fats: Math.round(meal.fats * quantity),
      });
    }
  }

  return { macros, slots };
}
