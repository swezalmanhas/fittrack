import { Resolver, Mutation, Query, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { LogProgressInput } from './dto/log-progress.input';
import { ProgressLog, User } from '../entities';
import { GqlAuthGuard } from '../common/gql-auth.guard';
import { CurrentUser } from '../common/current-user.decorator';

@Resolver()
@UseGuards(GqlAuthGuard)
export class ProgressResolver {
  constructor(private readonly progressService: ProgressService) {}

  @Mutation(() => ProgressLog)
  logProgress(@CurrentUser() user: User, @Args('input') input: LogProgressInput): Promise<ProgressLog> {
    return this.progressService.logProgress(user.id, input);
  }

  @Query(() => [ProgressLog])
  getProgress(@CurrentUser() user: User): Promise<ProgressLog[]> {
    return this.progressService.getProgress(user.id);
  }
}
