import { Resolver, Query } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardResult } from './dto/dashboard-result.type';
import { GqlAuthGuard } from '../common/gql-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';
import { User } from '../entities';

@Resolver()
@UseGuards(GqlAuthGuard)
export class DashboardResolver {
  constructor(private readonly dashboardService: DashboardService) {}

  @Query(() => DashboardResult)
  getUserDashboard(@CurrentUser() user: User): Promise<DashboardResult> {
    return this.dashboardService.getUserDashboard(user.id);
  }
}
