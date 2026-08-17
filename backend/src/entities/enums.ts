/**
 * Shared enum vocabulary — the E1 payload handed from Agent 1 (Schema)
 * to Agent 2 (Business Logic) and Agent 3 (Backend/API).
 * Mirrors the ENUM columns in database/schema.sql exactly.
 */

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
}

export enum ActivityLevel {
  SEDENTARY = 'sedentary',
  LIGHT = 'light',
  MODERATE = 'moderate',
  ACTIVE = 'active',
  VERY_ACTIVE = 'very_active',
}

export enum Goal {
  LOSE_WEIGHT = 'lose_weight',
  MAINTAIN = 'maintain',
  GAIN_MUSCLE = 'gain_muscle',
}

export enum ExperienceLevel {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  EXPERT = 'expert',
}

export enum BmiCategory {
  UNDERWEIGHT = 'underweight',
  NORMAL = 'normal',
  OVERWEIGHT = 'overweight',
  OBESE = 'obese',
}

export enum MuscleGroup {
  CHEST = 'chest',
  BACK = 'back',
  LEGS = 'legs',
  SHOULDERS = 'shoulders',
  ARMS = 'arms',
  CORE = 'core',
  FULL_BODY = 'full_body',
}

export enum Difficulty {
  BEGINNER = 'beginner',
  INTERMEDIATE = 'intermediate',
  EXPERT = 'expert',
}

export enum Equipment {
  BODYWEIGHT = 'bodyweight',
  DUMBBELL = 'dumbbell',
  BARBELL = 'barbell',
  MACHINE = 'machine',
  CABLE = 'cable',
  KETTLEBELL = 'kettlebell',
}

export enum MealType {
  BREAKFAST = 'breakfast',
  LUNCH = 'lunch',
  DINNER = 'dinner',
  SNACK = 'snack',
}

export enum DietPreference {
  VEG = 'veg',
  NON_VEG = 'non_veg',
}
