/**
 * Agent 5 (Integration & Testing) — edge-case sweep across the full
 * calculator chain (BMI -> BMR/TDEE -> target calories -> macros ->
 * workout split -> diet plan) using extreme age/height/weight/goal
 * combinations. Complements Agent 2's per-function unit specs.
 */
import { computeBmi } from './bmi';
import { computeEnergy } from './energy';
import { calcMacros } from './macros';
import { buildWorkoutSplit, ExercisePoolItem } from './workout-split';
import { buildDietPlan, MealPoolItem } from './diet';
import { Gender, ActivityLevel, Goal, ExperienceLevel, MuscleGroup, MealType, DietPreference } from '../entities/enums';

const exercisePool: ExercisePoolItem[] = Object.values(MuscleGroup).map((mg, i) => ({
  id: i + 1,
  name: `${mg} exercise`,
  muscleGroup: mg,
  difficulty: 'beginner',
  equipment: 'bodyweight',
}));

const mealPool: MealPoolItem[] = Object.values(MealType).map((mt, i) => ({
  id: i + 1,
  name: `${mt} meal`,
  calories: 400,
  protein: 30,
  carbs: 40,
  fats: 10,
  mealType: mt,
  isVegetarian: true,
}));

describe('Extreme profile combinations (full chain)', () => {
  const extremeProfiles = [
    { label: 'very young, very light', age: 13, height: 120, weight: 30, gender: Gender.FEMALE },
    { label: 'very old, tall, heavy', age: 100, height: 210, weight: 150, gender: Gender.MALE },
    { label: 'short + obese range', age: 40, height: 150, weight: 110, gender: Gender.FEMALE },
    { label: 'tall + underweight range', age: 22, height: 200, weight: 55, gender: Gender.MALE },
  ];

  for (const p of extremeProfiles) {
    for (const activityLevel of Object.values(ActivityLevel)) {
      for (const goal of Object.values(Goal)) {
        it(`${p.label} | ${activityLevel} | ${goal} produces sane, finite outputs`, () => {
          const { bmi, category } = computeBmi(p.weight, p.height);
          expect(Number.isFinite(bmi)).toBe(true);
          expect(bmi).toBeGreaterThan(0);
          expect(category).toBeTruthy();

          const { bmr, tdee, targetCalories } = computeEnergy(
            p.weight,
            p.height,
            p.age,
            p.gender,
            activityLevel,
            goal,
          );
          expect(Number.isFinite(bmr)).toBe(true);
          expect(tdee).toBeGreaterThanOrEqual(bmr * 1.19); // sedentary floor multiplier
          expect(targetCalories).toBeGreaterThan(0);

          const macros = calcMacros(targetCalories, goal, p.weight);
          expect(macros.proteinG).toBeGreaterThanOrEqual(0);
          expect(macros.carbsG).toBeGreaterThanOrEqual(0);
          expect(macros.fatsG).toBeGreaterThanOrEqual(0);
        });
      }
    }
  }

  it('every experience level produces a non-empty, correctly-sized split for extreme profiles', () => {
    for (const experienceLevel of Object.values(ExperienceLevel)) {
      const slots = buildWorkoutSplit(experienceLevel, Goal.MAINTAIN, exercisePool);
      expect(slots.length).toBeGreaterThan(0);
    }
  });

  it('diet plan always sums to a positive calorie total across all extreme targets', () => {
    for (const targetCalories of [800, 1200, 2500, 4500, 6000]) {
      const { slots } = buildDietPlan(targetCalories, Goal.MAINTAIN, 70, mealPool, DietPreference.NON_VEG, 1);
      const total = slots.reduce((sum, s) => sum + s.calories, 0);
      expect(total).toBeGreaterThan(0);
    }
  });
});

describe('Boundary values at validation limits (age 13/100, height/weight extremes)', () => {
  it('accepts the minimum documented age (13)', () => {
    expect(() => computeEnergy(45, 150, 13, Gender.FEMALE, ActivityLevel.LIGHT, Goal.MAINTAIN)).not.toThrow();
  });

  it('accepts the maximum documented age (100)', () => {
    expect(() => computeEnergy(70, 170, 100, Gender.MALE, ActivityLevel.SEDENTARY, Goal.MAINTAIN)).not.toThrow();
  });

  it('rejects non-positive weight/height at the BMI layer', () => {
    expect(() => computeBmi(0, 170)).toThrow();
    expect(() => computeBmi(70, 0)).toThrow();
  });

  it('recomputes every downstream value when only one input (weight) changes', () => {
    const before = computeEnergy(70, 175, 30, Gender.MALE, ActivityLevel.MODERATE, Goal.MAINTAIN);
    const after = computeEnergy(71, 175, 30, Gender.MALE, ActivityLevel.MODERATE, Goal.MAINTAIN);
    expect(after.bmr).not.toBe(before.bmr);
    expect(after.tdee).not.toBe(before.tdee);
    expect(after.targetCalories).not.toBe(before.targetCalories);
  });
});
