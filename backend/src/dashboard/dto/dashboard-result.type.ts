import { ObjectType, Field, Int } from '@nestjs/graphql';
import { UserMetrics, BmiRecord, WorkoutPlan, DietPlan, ProgressLog } from '../../entities';
import { MacroBreakdown } from '../../diet/dto/diet-plan-result.type';

@ObjectType()
export class DashboardResult {
  @Field(() => UserMetrics, { nullable: true })
  metrics: UserMetrics | null;

  @Field(() => BmiRecord, { nullable: true })
  latestBmi: BmiRecord | null;

  @Field(() => Int, { nullable: true })
  bmr: number | null;

  @Field(() => Int, { nullable: true })
  tdee: number | null;

  @Field(() => Int, { nullable: true })
  targetCalories: number | null;

  @Field(() => MacroBreakdown, { nullable: true })
  macros: MacroBreakdown | null;

  @Field(() => [WorkoutPlan])
  workoutPlan: WorkoutPlan[];

  @Field(() => [DietPlan])
  dietPlan: DietPlan[];

  @Field(() => [ProgressLog])
  progress: ProgressLog[];
}
