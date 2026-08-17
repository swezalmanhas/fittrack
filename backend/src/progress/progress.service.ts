import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProgressLog, UserMetrics, BmiRecord } from '../entities';
import { LogProgressInput } from './dto/log-progress.input';
import { computeBmi } from '../fitness/bmi';

@Injectable()
export class ProgressService {
  constructor(
    @InjectRepository(ProgressLog) private readonly logs: Repository<ProgressLog>,
    @InjectRepository(UserMetrics) private readonly metricsRepo: Repository<UserMetrics>,
    @InjectRepository(BmiRecord) private readonly bmiRepo: Repository<BmiRecord>,
  ) {}

  /**
   * Logs a new weight entry AND updates the metrics/BMI trail so the
   * dashboard's "current" numbers move with it immediately.
   */
  async logProgress(userId: number, input: LogProgressInput): Promise<ProgressLog> {
    const metrics = await this.metricsRepo.findOne({ where: { userId } });
    if (!metrics) throw new NotFoundException('Set your profile metrics before logging progress');

    const log = await this.logs.save(this.logs.create({ userId, weight: input.weight, date: input.date }));

    metrics.weight = input.weight;
    await this.metricsRepo.save(metrics);

    const { bmi, category } = computeBmi(input.weight, Number(metrics.height));
    await this.bmiRepo.save(this.bmiRepo.create({ userId, bmiValue: bmi, category }));

    return log;
  }

  async getProgress(userId: number): Promise<ProgressLog[]> {
    return this.logs.find({ where: { userId }, order: { date: 'ASC' } });
  }
}
