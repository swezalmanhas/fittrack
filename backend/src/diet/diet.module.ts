import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Meal, DietPlan, UserMetrics } from '../entities';
import { DietService } from './diet.service';
import { DietResolver } from './diet.resolver';

@Module({
  imports: [TypeOrmModule.forFeature([Meal, DietPlan, UserMetrics])],
  providers: [DietService, DietResolver],
  exports: [DietService],
})
export class DietModule {}
