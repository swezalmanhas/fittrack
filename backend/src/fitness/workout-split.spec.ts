import { buildWorkoutSplit, ExercisePoolItem } from './workout-split';
import { ExperienceLevel, Goal, MuscleGroup } from '../entities/enums';

const pool: ExercisePoolItem[] = [
  { id: 1, name: 'Push-Up', muscleGroup: MuscleGroup.CHEST, difficulty: 'beginner', equipment: 'bodyweight' },
  { id: 2, name: 'Bench Press', muscleGroup: MuscleGroup.CHEST, difficulty: 'expert', equipment: 'barbell' },
  { id: 3, name: 'Row', muscleGroup: MuscleGroup.BACK, difficulty: 'beginner', equipment: 'bodyweight' },
  { id: 4, name: 'Squat', muscleGroup: MuscleGroup.LEGS, difficulty: 'beginner', equipment: 'bodyweight' },
  { id: 5, name: 'Shoulder Press', muscleGroup: MuscleGroup.SHOULDERS, difficulty: 'beginner', equipment: 'dumbbell' },
  { id: 6, name: 'Curl', muscleGroup: MuscleGroup.ARMS, difficulty: 'beginner', equipment: 'dumbbell' },
  { id: 7, name: 'Plank', muscleGroup: MuscleGroup.CORE, difficulty: 'beginner', equipment: 'bodyweight' },
];

describe('buildWorkoutSplit', () => {
  it('builds a 3-day full-body split for beginners', () => {
    const slots = buildWorkoutSplit(ExperienceLevel.BEGINNER, Goal.MAINTAIN, pool);
    const days = new Set(slots.map((s) => s.day));
    expect(days.size).toBe(3);
  });

  it('builds a 4-day upper/lower split for intermediates', () => {
    const slots = buildWorkoutSplit(ExperienceLevel.INTERMEDIATE, Goal.MAINTAIN, pool);
    const days = new Set(slots.map((s) => s.day));
    expect(days.size).toBe(4);
  });

  it('builds a 6-day PPL split for experts', () => {
    const slots = buildWorkoutSplit(ExperienceLevel.EXPERT, Goal.MAINTAIN, pool);
    const days = new Set(slots.map((s) => s.day));
    expect(days.size).toBe(6);
  });

  it('scales sets with experience level', () => {
    const beginner = buildWorkoutSplit(ExperienceLevel.BEGINNER, Goal.MAINTAIN, pool);
    const expert = buildWorkoutSplit(ExperienceLevel.EXPERT, Goal.MAINTAIN, pool);
    expect(expert[0].sets).toBeGreaterThan(beginner[0].sets);
  });

  it('changes rep range with goal', () => {
    const lose = buildWorkoutSplit(ExperienceLevel.BEGINNER, Goal.LOSE_WEIGHT, pool);
    const gain = buildWorkoutSplit(ExperienceLevel.BEGINNER, Goal.GAIN_MUSCLE, pool);
    expect(lose[0].reps).toBe('12-15');
    expect(gain[0].reps).toBe('6-10');
  });

  it('never selects an exercise absent from the pool', () => {
    const slots = buildWorkoutSplit(ExperienceLevel.EXPERT, Goal.MAINTAIN, pool);
    const poolIds = new Set(pool.map((p) => p.id));
    expect(slots.every((s) => poolIds.has(s.exerciseId))).toBe(true);
  });

  it('handles an empty pool gracefully (no exercises to schedule)', () => {
    const slots = buildWorkoutSplit(ExperienceLevel.BEGINNER, Goal.MAINTAIN, []);
    expect(slots).toEqual([]);
  });
});
