import { Resolver, Mutation, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { DietService } from './diet.service';
import { DietPlanResult } from './dto/diet-plan-result.type';
import { DietPlan, User } from '../entities';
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
}
