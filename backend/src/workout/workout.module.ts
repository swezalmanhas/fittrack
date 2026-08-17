import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Exercise, WorkoutPlan, UserMetrics } from '../entities';
import { WorkoutService } from './workout.service';
import { WorkoutResolver } from './workout.resolver';

@Module({
  imports: [TypeOrmModule.forFeature([Exercise, WorkoutPlan, UserMetrics])],
  providers: [WorkoutService, WorkoutResolver],
  exports: [WorkoutService],
})
export class WorkoutModule {}
