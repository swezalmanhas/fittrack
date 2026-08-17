import { Resolver, Mutation, Query, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { MetricsService } from './metrics.service';
import { UpdateUserMetricsInput } from './dto/update-metrics.input';
import { UserMetrics, BmiRecord } from '../entities';
import { GqlAuthGuard } from '../common/gql-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { User } from '../entities';

@Resolver()
@UseGuards(GqlAuthGuard)
export class MetricsResolver {
  constructor(private readonly metricsService: MetricsService) {}

  @Mutation(() => UserMetrics)
  updateUserMetrics(
    @CurrentUser() user: User,
    @Args('input') input: UpdateUserMetricsInput,
  ): Promise<UserMetrics> {
    return this.metricsService.updateMetrics(user.id, input);
  }

  @Query(() => [BmiRecord])
  getBmiHistory(@CurrentUser() user: User): Promise<BmiRecord[]> {
    return this.metricsService.getBmiHistory(user.id);
  }
}
