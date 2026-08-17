import { calcBmr, calcTdee, calcTargetCalories, computeEnergy } from './energy';
import { Gender, ActivityLevel, Goal } from '../entities/enums';

describe('calcBmr (Mifflin-St Jeor)', () => {
  it('computes male BMR', () => {
    // 10*70 + 6.25*175 - 5*25 + 5 = 700 + 1093.75 - 125 + 5 = 1673.75 -> 1674
    expect(calcBmr(70, 175, 25, Gender.MALE)).toBe(1674);
  });

  it('computes female BMR', () => {
    // 10*60 + 6.25*165 - 5*30 - 161 = 600 + 1031.25 - 150 - 161 = 1320.25 -> 1320
    expect(calcBmr(60, 165, 30, Gender.FEMALE)).toBe(1320);
  });

  it('differs by gender for identical inputs', () => {
    const male = calcBmr(70, 170, 30, Gender.MALE);
    const female = calcBmr(70, 170, 30, Gender.FEMALE);
    expect(male).not.toBe(female);
    expect(male - female).toBe(166); // +5 vs -161
  });

  it('handles extreme edge ages', () => {
    expect(() => calcBmr(50, 150, 13, Gender.FEMALE)).not.toThrow();
    expect(() => calcBmr(90, 190, 100, Gender.MALE)).not.toThrow();
  });
});

describe('calcTdee', () => {
  it('scales BMR by every activity multiplier', () => {
    const bmr = 1600;
    expect(calcTdee(bmr, ActivityLevel.SEDENTARY)).toBe(Math.round(bmr * 1.2));
    expect(calcTdee(bmr, ActivityLevel.LIGHT)).toBe(Math.round(bmr * 1.375));
    expect(calcTdee(bmr, ActivityLevel.MODERATE)).toBe(Math.round(bmr * 1.55));
    expect(calcTdee(bmr, ActivityLevel.ACTIVE)).toBe(Math.round(bmr * 1.725));
    expect(calcTdee(bmr, ActivityLevel.VERY_ACTIVE)).toBe(Math.round(bmr * 1.9));
  });
});

describe('calcTargetCalories', () => {
  const tdee = 2500;
  it('applies a deficit for weight loss', () => {
    expect(calcTargetCalories(tdee, Goal.LOSE_WEIGHT)).toBeLessThan(tdee);
  });
  it('keeps maintenance equal to TDEE', () => {
    expect(calcTargetCalories(tdee, Goal.MAINTAIN)).toBe(tdee);
  });
  it('applies a surplus for muscle gain', () => {
    expect(calcTargetCalories(tdee, Goal.GAIN_MUSCLE)).toBeGreaterThan(tdee);
  });
});

describe('computeEnergy (full chain)', () => {
  it('is fully re-derived when weight changes', () => {
    const lighter = computeEnergy(60, 170, 28, Gender.FEMALE, ActivityLevel.MODERATE, Goal.MAINTAIN);
    const heavier = computeEnergy(90, 170, 28, Gender.FEMALE, ActivityLevel.MODERATE, Goal.MAINTAIN);
    expect(heavier.bmr).toBeGreaterThan(lighter.bmr);
    expect(heavier.tdee).toBeGreaterThan(lighter.tdee);
    expect(heavier.targetCalories).toBeGreaterThan(lighter.targetCalories);
  });
});
