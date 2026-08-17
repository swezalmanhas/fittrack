import { Resolver, Mutation, Query, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { WorkoutService } from './workout.service';
import { WorkoutPlan, Exercise, User } from '../entities';
import { GqlAuthGuard } from '../common/gql-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { ExerciseFilterInput } from './dto/exercise-filter.input';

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

  @Query(() => [Exercise])
  getExercises(@Args('filter', { nullable: true }) filter?: ExerciseFilterInput): Promise<Exercise[]> {
    return this.workoutService.getExercises(filter);
  }
}
