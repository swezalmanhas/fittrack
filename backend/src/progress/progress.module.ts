import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProgressLog, UserMetrics, BmiRecord } from '../entities';
import { ProgressService } from './progress.service';
import { ProgressResolver } from './progress.resolver';

@Module({
  imports: [TypeOrmModule.forFeature([ProgressLog, UserMetrics, BmiRecord])],
  providers: [ProgressService, ProgressResolver],
  exports: [ProgressService],
})
export class ProgressModule {}
