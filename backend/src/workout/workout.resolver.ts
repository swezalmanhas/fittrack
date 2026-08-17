import { Resolver, Mutation, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { WorkoutService } from './workout.service';
import { WorkoutPlan, User } from '../entities';
import { GqlAuthGuard } from '../common/gql-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@Resolver()
@UseGuards(GqlAuthGuard)
export class WorkoutResolver {
  constructor(private readonly workoutService: WorkoutService) {}

  @Mutation(() => [WorkoutPlan])
  generateWorkoutPlan(@CurrentUser() user: User): Promise<WorkoutPlan[]> {
    return this.workoutService.generateWorkoutPlan(user.id);
  }

  @Query(() => [WorkoutPlan])
  getWorkoutPlan(@CurrentUser() user: User): Promise<WorkoutPlan[]> {
    return this.workoutService.getWorkoutPlan(user.id);
  }
}
