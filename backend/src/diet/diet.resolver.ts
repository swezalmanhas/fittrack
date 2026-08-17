import { Resolver, Mutation, Query, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { DietService } from './diet.service';
import { DietPlanResult } from './dto/diet-plan-result.type';
import { MealFilterInput } from './dto/meal-filter.input';
import { DietPlan, Meal, User } from '../entities';
import { GqlAuthGuard } from '../common/gql-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@Resolver()
@UseGuards(GqlAuthGuard)
export class DietResolver {
  constructor(private readonly dietService: DietService) {}

  @Mutation(() => DietPlanResult)
  generateDietPlan(@CurrentUser() user: User): Promise<DietPlanResult> {
    return this.dietService.generateDietPlan(user.id);
  }

  @Query(() => [DietPlan])
  getDietPlan(@CurrentUser() user: User): Promise<DietPlan[]> {
    return this.dietService.getDietPlan(user.id);
  }

  @Query(() => [Meal])
  getMeals(@Args('filter', { nullable: true }) filter?: MealFilterInput): Promise<Meal[]> {
    return this.dietService.getMeals(filter);
  }
}
