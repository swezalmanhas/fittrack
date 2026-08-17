/**
 * Workout split generator — Agent 2 (Business Logic).
 *
 * Split structure by experience level (standard progressive-overload
 * program design):
 *   beginner      3-day full body      (novices recover fast enough to
 *                                       train every muscle group each
 *                                       session — classic "starting
 *                                       strength" style full-body split)
 *   intermediate  4-day upper/lower    (upper/lower split lets each
 *                                       muscle group be trained ~2x/week)
 *   expert        6-day Push/Pull/Legs x2 (PPL run twice per week is the
 *                                       standard high-frequency advanced
 *                                       split)
 *
 * Rep ranges by goal (standard strength & conditioning guidance):
 *   lose_weight   12-15 reps (higher volume / metabolic stress)
 *   maintain      8-12 reps  (general hypertrophy range)
 *   gain_muscle   6-10 reps  (hypertrophy leaning toward strength)
 *
 * Sets scale with experience: beginner=3, intermediate=4, expert=4-5.
 *
 * This function only SELECTS from the exercise pool handed to it and
 * computes sets/reps — it never invents an exercise that isn't present
 * in `exercisePool` (which comes from the `exercises` table via Agent 3).
 */

import { ExperienceLevel, Goal, MuscleGroup } from '../entities/enums';

export interface ExercisePoolItem {
  id: number;
  name: string;
  muscleGroup: MuscleGroup;
  difficulty: string;
  equipment: string;
}

export interface WorkoutSlot {
  day: number;
  muscleGroup: MuscleGroup;
  exerciseId: number;
  exerciseName: string;
  sets: number;
  reps: string;
}

const REP_RANGES: Record<Goal, string> = {
  [Goal.LOSE_WEIGHT]: '12-15',
  [Goal.MAINTAIN]: '8-12',
  [Goal.GAIN_MUSCLE]: '6-10',
};

const SETS_BY_EXPERIENCE: Record<ExperienceLevel, number> = {
  [ExperienceLevel.BEGINNER]: 3,
  [ExperienceLevel.INTERMEDIATE]: 4,
  [ExperienceLevel.EXPERT]: 5,
};

const FULL_BODY_GROUPS: MuscleGroup[] = [
  MuscleGroup.CHEST,
  MuscleGroup.BACK,
  MuscleGroup.LEGS,
  MuscleGroup.SHOULDERS,
  MuscleGroup.CORE,
];

const UPPER_GROUPS: MuscleGroup[] = [MuscleGroup.CHEST, MuscleGroup.BACK, MuscleGroup.SHOULDERS, MuscleGroup.ARMS];
const LOWER_GROUPS: MuscleGroup[] = [MuscleGroup.LEGS, MuscleGroup.CORE];

const PUSH_GROUPS: MuscleGroup[] = [MuscleGroup.CHEST, MuscleGroup.SHOULDERS, MuscleGroup.ARMS];
const PULL_GROUPS: MuscleGroup[] = [MuscleGroup.BACK, MuscleGroup.ARMS];
const LEG_GROUPS: MuscleGroup[] = [MuscleGroup.LEGS, MuscleGroup.CORE];

/** Deterministically pick one exercise per requested muscle group from the pool. */
function pickOnePerGroup(pool: ExercisePoolItem[], groups: MuscleGroup[]): ExercisePoolItem[] {
  const picks: ExercisePoolItem[] = [];
  for (const group of groups) {
    const candidates = pool.filter((e) => e.muscleGroup === group);
    if (candidates.length === 0) continue;
    // Rotate deterministically by how many picks already made for variety across days,
    // while staying reproducible (no Math.random — testable output).
    const idx = picks.length % candidates.length;
    picks.push(candidates[idx]);
  }
  return picks;
}

function buildDay(
  day: number,
  groups: MuscleGroup[],
  pool: ExercisePoolItem[],
  sets: number,
  reps: string,
): WorkoutSlot[] {
  return pickOnePerGroup(pool, groups).map((ex) => ({
    day,
    muscleGroup: ex.muscleGroup,
    exerciseId: ex.id,
    exerciseName: ex.name,
    sets,
    reps,
  }));
}

export function buildWorkoutSplit(
  experienceLevel: ExperienceLevel,
  goal: Goal,
  exercisePool: ExercisePoolItem[],
): WorkoutSlot[] {
  const sets = SETS_BY_EXPERIENCE[experienceLevel];
  const reps = REP_RANGES[goal];
  const slots: WorkoutSlot[] = [];

  if (experienceLevel === ExperienceLevel.BEGINNER) {
    // 3-day full body
    for (let day = 1; day <= 3; day++) {
      slots.push(...buildDay(day, FULL_BODY_GROUPS, exercisePool, sets, reps));
    }
  } else if (experienceLevel === ExperienceLevel.INTERMEDIATE) {
    // 4-day upper/lower/upper/lower
    const pattern: MuscleGroup[][] = [UPPER_GROUPS, LOWER_GROUPS, UPPER_GROUPS, LOWER_GROUPS];
    pattern.forEach((groups, i) => slots.push(...buildDay(i + 1, groups, exercisePool, sets, reps)));
  } else {
    // 6-day Push/Pull/Legs x2
    const pattern: MuscleGroup[][] = [
      PUSH_GROUPS,
      PULL_GROUPS,
      LEG_GROUPS,
      PUSH_GROUPS,
      PULL_GROUPS,
      LEG_GROUPS,
    ];
    pattern.forEach((groups, i) => slots.push(...buildDay(i + 1, groups, exercisePool, sets, reps)));
  }

  return slots;
}
