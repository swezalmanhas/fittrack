/**
 * BMI calculator — Agent 2 (Business Logic).
 * Pure functions only: no NestJS, no TypeORM, no I/O.
 *
 * Formula: BMI = weight(kg) / height(m)^2
 * Categories (WHO standard adult classification):
 *   <18.5        underweight
 *   18.5 – 24.9  normal
 *   25.0 – 29.9  overweight
 *   >=30.0       obese
 */

import { BmiCategory } from '../entities/enums';

export function calcBmi(weightKg: number, heightCm: number): number {
  if (weightKg <= 0 || heightCm <= 0) {
    throw new Error('weightKg and heightCm must be positive numbers');
  }
  const heightM = heightCm / 100;
  const bmi = weightKg / (heightM * heightM);
  return Math.round(bmi * 100) / 100;
}

export function categorizeBmi(bmi: number): BmiCategory {
  if (bmi < 18.5) return BmiCategory.UNDERWEIGHT;
  if (bmi < 25) return BmiCategory.NORMAL;
  if (bmi < 30) return BmiCategory.OVERWEIGHT;
  return BmiCategory.OBESE;
}

export interface BmiResult {
  bmi: number;
  category: BmiCategory;
}

export function computeBmi(weightKg: number, heightCm: number): BmiResult {
  const bmi = calcBmi(weightKg, heightCm);
  return { bmi, category: categorizeBmi(bmi) };
}
