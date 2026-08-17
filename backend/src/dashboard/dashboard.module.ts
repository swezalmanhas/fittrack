import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserMetrics, BmiRecord, WorkoutPlan, DietPlan, ProgressLog } from '../entities';
import { DashboardService } from './dashboard.service';
import { DashboardResolver } from './dashboard.resolver';

@Module({
  imports: [TypeOrmModule.forFeature([UserMetrics, BmiRecord, WorkoutPlan, DietPlan, ProgressLog])],
  providers: [DashboardService, DashboardResolver],
})
export class DashboardModule {}
