import { ObjectType, Field, Int } from '@nestjs/graphql';
import { DietPlan } from '../../entities';

@ObjectType()
export class MacroBreakdown {
  @Field(() => Int)
  proteinG: number;

  @Field(() => Int)
  carbsG: number;

  @Field(() => Int)
  fatsG: number;
}

@ObjectType()
export class DietPlanResult {
  @Field(() => MacroBreakdown)
  macros: MacroBreakdown;

  @Field(() => [DietPlan])
  meals: DietPlan[];
}
