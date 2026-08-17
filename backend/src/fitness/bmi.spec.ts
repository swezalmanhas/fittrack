import { calcBmi, categorizeBmi, computeBmi } from './bmi';
import { BmiCategory } from '../entities/enums';

describe('calcBmi', () => {
  it('computes textbook BMI correctly', () => {
    // 70kg / (1.75m)^2 = 22.86
    expect(calcBmi(70, 175)).toBeCloseTo(22.86, 2);
  });

  it('throws on non-positive inputs', () => {
    expect(() => calcBmi(0, 175)).toThrow();
    expect(() => calcBmi(70, 0)).toThrow();
    expect(() => calcBmi(-5, 175)).toThrow();
  });

  it('handles extreme height (very short)', () => {
    expect(calcBmi(40, 100)).toBeCloseTo(40, 2);
  });

  it('handles extreme height (very tall)', () => {
    expect(calcBmi(120, 220)).toBeCloseTo(24.79, 2);
  });
});

describe('categorizeBmi', () => {
  it('classifies underweight', () => {
    expect(categorizeBmi(17)).toBe(BmiCategory.UNDERWEIGHT);
  });
  it('classifies normal', () => {
    expect(categorizeBmi(22)).toBe(BmiCategory.NORMAL);
  });
  it('classifies overweight', () => {
    expect(categorizeBmi(27)).toBe(BmiCategory.OVERWEIGHT);
  });
  it('classifies obese', () => {
    expect(categorizeBmi(32)).toBe(BmiCategory.OBESE);
  });
  it('handles boundary values exactly', () => {
    expect(categorizeBmi(18.5)).toBe(BmiCategory.NORMAL);
    expect(categorizeBmi(24.9)).toBe(BmiCategory.NORMAL);
    expect(categorizeBmi(25)).toBe(BmiCategory.OVERWEIGHT);
    expect(categorizeBmi(29.9)).toBe(BmiCategory.OVERWEIGHT);
    expect(categorizeBmi(30)).toBe(BmiCategory.OBESE);
  });
});

describe('computeBmi', () => {
  it('bundles value + category and reacts to weight change', () => {
    const a = computeBmi(70, 175);
    const b = computeBmi(90, 175);
    expect(a.bmi).not.toBe(b.bmi);
    expect(a.category).toBe(BmiCategory.NORMAL);
    expect(b.category).toBe(BmiCategory.OVERWEIGHT);
  });
});
