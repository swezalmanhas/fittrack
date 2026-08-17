/**
 * Calorie calculator — Agent 2 (Business Logic).
 *
 * BMR: Mifflin-St Jeor equation (1990), the most widely validated
 * resting-metabolism formula for healthy adults:
 *   Men:   BMR = 10*weight(kg) + 6.25*height(cm) - 5*age + 5
 *   Women: BMR = 10*weight(kg) + 6.25*height(cm) - 5*age - 161
 *
 * TDEE: BMR × activity multiplier (Harris-Benedict activity scale,
 * as commonly tabulated alongside Mifflin-St Jeor):
 *   sedentary    1.2
 *   light        1.375
 *   moderate     1.55
 *   active       1.725
 *   very_active  1.9
 *
 * Target calories: TDEE adjusted by goal using a standard, sustainable
 * ~20% deficit/surplus (a widely used moderate rate-of-change guideline):
 *   lose_weight  TDEE * 0.8
 *   maintain     TDEE * 1.0
 *   gain_muscle  TDEE * 1.15
 */

import { Gender, ActivityLevel, Goal } from '../entities/enums';

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  [ActivityLevel.SEDENTARY]: 1.2,
  [ActivityLevel.LIGHT]: 1.375,
  [ActivityLevel.MODERATE]: 1.55,
  [ActivityLevel.ACTIVE]: 1.725,
  [ActivityLevel.VERY_ACTIVE]: 1.9,
};

const GOAL_MULTIPLIERS: Record<Goal, number> = {
  [Goal.LOSE_WEIGHT]: 0.8,
  [Goal.MAINTAIN]: 1.0,
  [Goal.GAIN_MUSCLE]: 1.15,
};

export function calcBmr(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender,
): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  const bmr = gender === Gender.MALE ? base + 5 : base - 161;
  return Math.round(bmr);
}

export function calcTdee(bmr: number, activityLevel: ActivityLevel): number {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel];
  if (!multiplier) throw new Error(`Unknown activity level: ${activityLevel}`);
  return Math.round(bmr * multiplier);
}

export function calcTargetCalories(tdee: number, goal: Goal): number {
  const multiplier = GOAL_MULTIPLIERS[goal];
  if (!multiplier) throw new Error(`Unknown goal: ${goal}`);
  return Math.round(tdee * multiplier);
}

export interface EnergyResult {
  bmr: number;
  tdee: number;
  targetCalories: number;
}

export function computeEnergy(
  weightKg: number,
  heightCm: number,
  age: number,
  gender: Gender,
  activityLevel: ActivityLevel,
  goal: Goal,
): EnergyResult {
  const bmr = calcBmr(weightKg, heightCm, age, gender);
  const tdee = calcTdee(bmr, activityLevel);
  const targetCalories = calcTargetCalories(tdee, goal);
  return { bmr, tdee, targetCalories };
}
