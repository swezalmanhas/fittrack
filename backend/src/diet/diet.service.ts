import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindOptionsWhere, LessThanOrEqual, Repository } from 'typeorm';
import { Meal, DietPlan, UserMetrics } from '../entities';
import { computeEnergy } from '../fitness/energy';
import { buildDietPlan, MealPoolItem } from '../fitness/diet';
import { DietPlanResult } from './dto/diet-plan-result.type';
import { MealFilterInput } from './dto/meal-filter.input';

@Injectable()
export class DietService {
  constructor(
    @InjectRepository(Meal) private readonly meals: Repository<Meal>,
    @InjectRepository(DietPlan) private readonly plans: Repository<DietPlan>,
    @InjectRepository(UserMetrics) private readonly metricsRepo: Repository<UserMetrics>,
  ) {}

  /**
   * Recomputes BMR -> TDEE -> target calories -> macros -> meal slots
   * from the user's CURRENT metrics, then persists a fresh 7-day plan.
   */
  async generateDietPlan(userId: number): Promise<DietPlanResult> {
    const metrics = await this.metricsRepo.findOne({ where: { userId } });
    if (!metrics) throw new NotFoundException('Set your profile metrics before generating a diet plan');

    const { targetCalories } = computeEnergy(
      Number(metrics.weight),
      Number(metrics.height),
      metrics.age,
      metrics.gender,
      metrics.activityLevel,
      metrics.goal,
    );

    const pool: MealPoolItem[] = (await this.meals.find()).map((m) => ({
      id: m.id,
      name: m.name,
      calories: m.calories,
      protein: m.protein,
      carbs: m.carbs,
      fats: m.fats,
      mealType: m.mealType,
      isVegetarian: m.isVegetarian,
    }));

    const { macros, slots } = buildDietPlan(
      targetCalories,
      metrics.goal,
      Number(metrics.weight),
      pool,
      metrics.dietPreference,
    );

    await this.plans.delete({ userId });
    const rows = slots.map((s) =>
      this.plans.create({ userId, mealId: s.mealId, quantity: s.quantity, day: s.day }),
    );
    await this.plans.save(rows);
    // save() only returns what was passed in (mealId, not the loaded
    // `meal` relation), but DietPlan.meal is non-nullable in the GraphQL
    // schema — re-fetch with the relation populated.
    const meals = await this.getDietPlan(userId);

    return { macros, meals };
  }

  async getDietPlan(userId: number): Promise<DietPlan[]> {
    return this.plans.find({ where: { userId }, relations: ['meal'], order: { day: 'ASC' } });
  }

  async getMeals(filter?: MealFilterInput): Promise<Meal[]> {
    const where: FindOptionsWhere<Meal> = {};
    if (filter?.mealType) where.mealType = filter.mealType;
    if (filter?.isVegetarian !== undefined && filter?.isVegetarian !== null) {
      where.isVegetarian = filter.isVegetarian;
    }
    if (filter?.maxCalories !== undefined && filter?.maxCalories !== null) {
      where.calories = LessThanOrEqual(filter.maxCalories);
    }
    return this.meals.find({ where, order: { mealType: 'ASC', calories: 'ASC' } });
  }
}
