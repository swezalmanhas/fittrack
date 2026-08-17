import { buildDietPlan, MealPoolItem } from './diet';
import { Goal, MealType, DietPreference } from '../entities/enums';

const pool: MealPoolItem[] = [
  { id: 1, name: 'Oatmeal', calories: 380, protein: 30, carbs: 50, fats: 8, mealType: MealType.BREAKFAST, isVegetarian: true },
  { id: 2, name: 'Chicken Bowl', calories: 550, protein: 45, carbs: 60, fats: 12, mealType: MealType.LUNCH, isVegetarian: false },
  { id: 3, name: 'Salmon Plate', calories: 520, protein: 42, carbs: 15, fats: 28, mealType: MealType.DINNER, isVegetarian: false },
  { id: 4, name: 'Protein Shake', calories: 180, protein: 25, carbs: 8, fats: 3, mealType: MealType.SNACK, isVegetarian: true },
];

describe('buildDietPlan', () => {
  it('produces one slot per meal type per day, for 7 days by default', () => {
    const { slots } = buildDietPlan(2400, Goal.MAINTAIN, 75, pool);
    expect(slots.length).toBe(7 * 4);
  });

  it('respects a custom number of days', () => {
    const { slots } = buildDietPlan(2400, Goal.MAINTAIN, 75, pool, DietPreference.NON_VEG, 3);
    expect(slots.length).toBe(3 * 4);
  });

  it('scales meal quantity/calories when target calories change', () => {
    const low = buildDietPlan(1800, Goal.LOSE_WEIGHT, 65, pool, DietPreference.NON_VEG, 1);
    const high = buildDietPlan(3200, Goal.GAIN_MUSCLE, 85, pool, DietPreference.NON_VEG, 1);
    const lowLunch = low.slots.find((s) => s.mealType === MealType.LUNCH)!;
    const highLunch = high.slots.find((s) => s.mealType === MealType.LUNCH)!;
    expect(lowLunch).toBeDefined();
    expect(highLunch).toBeDefined();
    expect(highLunch.calories).toBeGreaterThan(lowLunch.calories);
  });

  it('clamps quantity within [0.5, 2.5] servings', () => {
    const { slots } = buildDietPlan(6000, Goal.GAIN_MUSCLE, 100, pool, DietPreference.NON_VEG, 1);
    expect(slots.every((s) => s.quantity <= 2.5 && s.quantity >= 0.5)).toBe(true);
  });

  it('skips a meal type entirely if the pool has no candidates for it', () => {
    const noSnackPool = pool.filter((m) => m.mealType !== MealType.SNACK);
    const { slots } = buildDietPlan(2400, Goal.MAINTAIN, 75, noSnackPool, DietPreference.NON_VEG, 1);
    expect(slots.find((s) => s.mealType === MealType.SNACK)).toBeUndefined();
    expect(slots.length).toBe(3);
  });

  it('returns macro targets alongside the slots', () => {
    const { macros } = buildDietPlan(2400, Goal.MAINTAIN, 75, pool, DietPreference.NON_VEG, 1);
    expect(macros.proteinG).toBeGreaterThan(0);
    expect(macros.carbsG).toBeGreaterThan(0);
    expect(macros.fatsG).toBeGreaterThan(0);
  });

  it('VEG preference only selects vegetarian meals from a mixed pool', () => {
    const { slots } = buildDietPlan(2400, Goal.MAINTAIN, 75, pool, DietPreference.VEG, 2);
    // Lunch/dinner have no vegetarian candidate in this pool, so those slots are skipped.
    expect(slots.every((s) => s.mealType === MealType.BREAKFAST || s.mealType === MealType.SNACK)).toBe(true);
  });

  it('NON_VEG preference is unrestricted and can still serve vegetarian meals', () => {
    const { slots } = buildDietPlan(2400, Goal.MAINTAIN, 75, pool, DietPreference.NON_VEG, 1);
    const breakfast = slots.find((s) => s.mealType === MealType.BREAKFAST);
    expect(breakfast?.mealId).toBe(1); // the only (vegetarian) breakfast candidate
  });
});
