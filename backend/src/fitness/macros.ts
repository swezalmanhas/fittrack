/**
 * Macro breakdown calculator — Agent 2 (Business Logic).
 *
 * Protein is set first from a per-kg-bodyweight target (standard sports-
 * nutrition guidance, e.g. ISSN position stand ranges of 1.6-2.2 g/kg):
 *   lose_weight   2.2 g/kg  (preserve lean mass in a deficit)
 *   maintain      1.8 g/kg
 *   gain_muscle   2.0 g/kg
 * Fats are set as a percentage of total target calories (standard
 * 20-30% range):
 *   lose_weight   25%
 *   maintain      25%
 *   gain_muscle   25%
 * Carbs fill the remaining calories after protein (4 kcal/g) and
 * fat (9 kcal/g) are subtracted from targetCalories.
 */

import { Goal } from '../entities/enums';

const PROTEIN_G_PER_KG: Record<Goal, number> = {
  [Goal.LOSE_WEIGHT]: 2.2,
  [Goal.MAINTAIN]: 1.8,
  [Goal.GAIN_MUSCLE]: 2.0,
};

const FAT_PERCENT_OF_CALORIES: Record<Goal, number> = {
  [Goal.LOSE_WEIGHT]: 0.25,
  [Goal.MAINTAIN]: 0.25,
  [Goal.GAIN_MUSCLE]: 0.25,
};

const KCAL_PER_G_PROTEIN = 4;
const KCAL_PER_G_CARB = 4;
const KCAL_PER_G_FAT = 9;

export interface MacroResult {
  proteinG: number;
  carbsG: number;
  fatsG: number;
}

export function calcMacros(targetCalories: number, goal: Goal, weightKg: number): MacroResult {
  const proteinG = Math.round(weightKg * PROTEIN_G_PER_KG[goal]);
  const fatCalories = targetCalories * FAT_PERCENT_OF_CALORIES[goal];
  const fatsG = Math.round(fatCalories / KCAL_PER_G_FAT);

  const proteinCalories = proteinG * KCAL_PER_G_PROTEIN;
  const remainingCalories = Math.max(0, targetCalories - proteinCalories - fatCalories);
  const carbsG = Math.round(remainingCalories / KCAL_PER_G_CARB);

  return { proteinG, carbsG, fatsG };
}
