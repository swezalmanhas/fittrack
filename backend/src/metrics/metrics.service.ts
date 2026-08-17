import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserMetrics, BmiRecord } from '../entities';
import { UpdateUserMetricsInput } from './dto/update-metrics.input';
import { computeBmi } from '../fitness/bmi';

@Injectable()
export class MetricsService {
  constructor(
    @InjectRepository(UserMetrics) private readonly metricsRepo: Repository<UserMetrics>,
    @InjectRepository(BmiRecord) private readonly bmiRepo: Repository<BmiRecord>,
  ) {}

  async getMetrics(userId: number): Promise<UserMetrics | null> {
    return this.metricsRepo.findOne({ where: { userId } });
  }

  /**
   * Upserts the user's profile and immediately appends a fresh BMI
   * history row — every metrics update recomputes BMI live, it is
   * never left stale.
   */
  async updateMetrics(userId: number, input: UpdateUserMetricsInput): Promise<UserMetrics> {
    let metrics = await this.metricsRepo.findOne({ where: { userId } });
    if (!metrics) {
      metrics = this.metricsRepo.create({ userId, ...input });
    } else {
      Object.assign(metrics, input);
    }
    metrics = await this.metricsRepo.save(metrics);

    const { bmi, category } = computeBmi(Number(metrics.weight), Number(metrics.height));
    await this.bmiRepo.save(this.bmiRepo.create({ userId, bmiValue: bmi, category }));

    return metrics;
  }

  async getBmiHistory(userId: number): Promise<BmiRecord[]> {
    return this.bmiRepo.find({ where: { userId }, order: { recordedAt: 'ASC' } });
  }
}
