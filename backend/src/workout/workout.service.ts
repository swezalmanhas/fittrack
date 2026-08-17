import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, Repository } from 'typeorm';
import { Exercise, WorkoutPlan, UserMetrics, MuscleGroup, Equipment, Difficulty } from '../entities';
import { buildWorkoutSplit, ExercisePoolItem } from '../fitness/workout-split';
import { ExerciseFilterInput } from './dto/exercise-filter.input';

@Injectable()
export class WorkoutService {
  constructor(
    @InjectRepository(Exercise) private readonly exercises: Repository<Exercise>,
    @InjectRepository(WorkoutPlan) private readonly plans: Repository<WorkoutPlan>,
    @InjectRepository(UserMetrics) private readonly metricsRepo: Repository<UserMetrics>,
  ) {}

  /**
   * Regenerates the full weekly split for a user from their CURRENT
   * metrics — always recomputed, never reused from a prior generation.
   */
  async generateWorkoutPlan(userId: number): Promise<WorkoutPlan[]> {
    const metrics = await this.metricsRepo.findOne({ where: { userId } });
    if (!metrics) throw new NotFoundException('Set your profile metrics before generating a workout plan');

    const pool: ExercisePoolItem[] = (await this.exercises.find()).map((e) => ({
      id: e.id,
      name: e.name,
      muscleGroup: e.muscleGroup,
      difficulty: e.difficulty,
      equipment: e.equipment,
    }));

    const slots = buildWorkoutSplit(metrics.experienceLevel, metrics.goal, pool);

    await this.plans.delete({ userId });
    const rows = slots.map((s) =>
      this.plans.create({
        userId,
        day: s.day,
        muscleGroup: s.muscleGroup,
        exerciseId: s.exerciseId,
        sets: s.sets,
        reps: s.reps,
      }),
    );
    await this.plans.save(rows);
    // save() only returns what was passed in (exerciseId, not the loaded
    // `exercise` relation), but WorkoutPlan.exercise is non-nullable in the
    // GraphQL schema — re-fetch with the relation populated.
    return this.getWorkoutPlan(userId);
  }

  async getWorkoutPlan(userId: number): Promise<WorkoutPlan[]> {
    return this.plans.find({ where: { userId }, relations: ['exercise'], order: { day: 'ASC' } });
  }

  async getExercises(filter?: ExerciseFilterInput): Promise<Exercise[]> {
    const where: FindOptionsWhere<Exercise> = {};
    if (filter?.muscleGroup) where.muscleGroup = filter.muscleGroup as MuscleGroup;
    if (filter?.equipment) where.equipment = filter.equipment as Equipment;
    if (filter?.difficulty) where.difficulty = filter.difficulty as Difficulty;
    return this.exercises.find({ where, order: { muscleGroup: 'ASC', name: 'ASC' } });
  }
}
