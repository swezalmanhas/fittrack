import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserMetrics, BmiRecord, WorkoutPlan, DietPlan, ProgressLog } from '../entities';
import { computeEnergy } from '../fitness/energy';
import { calcMacros } from '../fitness/macros';
import { DashboardResult } from './dto/dashboard-result.type';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(UserMetrics) private readonly metricsRepo: Repository<UserMetrics>,
    @InjectRepository(BmiRecord) private readonly bmiRepo: Repository<BmiRecord>,
    @InjectRepository(WorkoutPlan) private readonly workoutRepo: Repository<WorkoutPlan>,
    @InjectRepository(DietPlan) private readonly dietRepo: Repository<DietPlan>,
    @InjectRepository(ProgressLog) private readonly progressRepo: Repository<ProgressLog>,
  ) {}

  /**
   * Assembles the whole dashboard in one round trip. Every calorie/macro
   * figure here is recomputed from `metrics` on the fly — it is never
   * read back from a stale cached value.
   */
  async getUserDashboard(userId: number): Promise<DashboardResult> {
    const [metrics, latestBmi, workoutPlan, dietPlan, progress] = await Promise.all([
      this.metricsRepo.findOne({ where: { userId } }),
      this.bmiRepo.findOne({ where: { userId }, order: { recordedAt: 'DESC' } }),
      this.workoutRepo.find({ where: { userId }, relations: ['exercise'], order: { day: 'ASC' } }),
      this.dietRepo.find({ where: { userId }, relations: ['meal'], order: { day: 'ASC' } }),
      this.progressRepo.find({ where: { userId }, order: { date: 'ASC' } }),
    ]);

    if (!metrics) {
      return {
        metrics: null,
        latestBmi: latestBmi ?? null,
        bmr: null,
        tdee: null,
        targetCalories: null,
        macros: null,
        workoutPlan,
        dietPlan,
        progress,
      };
    }

    const { bmr, tdee, targetCalories } = computeEnergy(
      Number(metrics.weight),
      Number(metrics.height),
      metrics.age,
      metrics.gender,
      metrics.activityLevel,
      metrics.goal,
    );
    const macros = calcMacros(targetCalories, metrics.goal, Number(metrics.weight));

    return {
      metrics,
      latestBmi: latestBmi ?? null,
      bmr,
      tdee,
      targetCalories,
      macros,
      workoutPlan,
      dietPlan,
      progress,
    };
  }
}
