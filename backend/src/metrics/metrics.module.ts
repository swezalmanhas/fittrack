import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserMetrics, BmiRecord } from '../entities';
import { MetricsService } from './metrics.service';
import { MetricsResolver } from './metrics.resolver';

@Module({
  imports: [TypeOrmModule.forFeature([UserMetrics, BmiRecord])],
  providers: [MetricsService, MetricsResolver],
  exports: [MetricsService],
})
export class MetricsModule {}
