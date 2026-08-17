import { calcMacros } from './macros';
import { Goal } from '../entities/enums';

describe('calcMacros', () => {
  it('produces macros whose calories are within rounding tolerance of target', () => {
    const target = 2400;
    const { proteinG, carbsG, fatsG } = calcMacros(target, Goal.MAINTAIN, 75);
    const reconstructed = proteinG * 4 + carbsG * 4 + fatsG * 9;
    expect(Math.abs(reconstructed - target)).toBeLessThan(20);
  });

  it('increases protein target with bodyweight', () => {
    const light = calcMacros(2400, Goal.MAINTAIN, 60);
    const heavy = calcMacros(2400, Goal.MAINTAIN, 100);
    expect(heavy.proteinG).toBeGreaterThan(light.proteinG);
  });

  it('gives lose_weight the highest protein-per-kg ratio', () => {
    const weightKg = 70;
    const lose = calcMacros(2000, Goal.LOSE_WEIGHT, weightKg);
    const gain = calcMacros(2000, Goal.GAIN_MUSCLE, weightKg);
    expect(lose.proteinG / weightKg).toBeGreaterThan(gain.proteinG / weightKg);
  });

  it('never returns negative carbs even at very low calorie targets', () => {
    const { carbsG } = calcMacros(800, Goal.LOSE_WEIGHT, 90);
    expect(carbsG).toBeGreaterThanOrEqual(0);
  });
});
